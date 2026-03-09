import { Injectable, Logger } from '@nestjs/common';
import Docker from 'dockerode';
import { v4 as uuidv4 } from 'uuid';

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTime: number;
}

const LANGUAGE_CONFIG: Record<string, { image: string; command: (code: string) => string[] }> = {
  javascript: {
    image: 'node:20-alpine',
    command: (code) => ['node', '-e', code],
  },
  typescript: {
    image: 'node:20-alpine',
    command: (code) => ['node', '-e', `require('ts-node/register'); ${code}`], // Note: ts-node needs to be available or use a better approach
  },
  python: {
    image: 'python:3.12-alpine',
    command: (code) => ['python3', '-c', code],
  },
};

@Injectable()
export class ExecutionService {
  private readonly logger = new Logger(ExecutionService.name);
  private readonly docker = new Docker();
  private readonly TIMEOUT_MS = 10000; // 10 second timeout
  private readonly MEMORY_LIMIT = 128 * 1024 * 1024; // 128MB Memory Limit

  async executeCode(language: string, code: string): Promise<ExecutionResult> {
    const config = LANGUAGE_CONFIG[language];
    if (!config) {
      return {
        stdout: '',
        stderr: `Language '${language}' is not supported for execution.`,
        exitCode: 1,
        executionTime: 0,
      };
    }

    const containerName = `sandbox_${uuidv4()}`;
    let container: Docker.Container | null = null;

    try {
      // Ensure image is pulled (this might be slow first time)
      // For production, images should be pre-pulled
      await this.ensureImage(config.image);

      const sandboxContainer = await this.docker.createContainer({
        Image: config.image,
        Cmd: config.command(code),
        name: containerName,
        HostConfig: {
          Memory: this.MEMORY_LIMIT,
          CpuPeriod: 100000,
          CpuQuota: 50000, // 50% CPU limit
          NetworkMode: 'none', // No network access for safety
          AutoRemove: false,
        },
        WorkingDir: '/app',
      });
      container = sandboxContainer;

      const start = Date.now();
      await sandboxContainer.start();

      // Wait for the container to stop or timeout
      const waitPromise = sandboxContainer.wait();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Execution timed out')), this.TIMEOUT_MS),
      );

      try {
        await Promise.race([waitPromise, timeoutPromise]);
      } catch (err: any) {
        if (err.message === 'Execution timed out' && container) {
          await container.stop().catch(() => { });
          return {
            stdout: '',
            stderr: 'Execution timed out (10s limit exceeded)',
            exitCode: 124,
            executionTime: Date.now() - start,
          };
        }
        throw err;
      }

      const executionTime = Date.now() - start;
      const logs = await sandboxContainer.logs({ stdout: true, stderr: true }) as unknown as Buffer;

      // Docker logs format: 8-byte header (1 byte stream type, 3 bytes zero, 4 bytes length)
      const { stdout, stderr } = this.parseDockerLogs(logs);

      const status = await sandboxContainer.inspect();
      const exitCode = status.State?.ExitCode ?? 0;

      return {
        stdout: stdout.slice(0, 10000),
        stderr: stderr.slice(0, 10000),
        exitCode,
        executionTime,
      };
    } catch (err: any) {
      this.logger.error(`Execution failed: ${err.message}`, err.stack);
      return {
        stdout: '',
        stderr: err.message || 'Internal execution error',
        exitCode: 1,
        executionTime: 0,
      };
    } finally {
      if (container) {
        await container.remove({ force: true }).catch(() => { });
      }
    }
  }

  private async ensureImage(image: string) {
    const images = await this.docker.listImages({ filters: { reference: [image] } });
    if (images.length === 0) {
      this.logger.log(`Pulling image ${image}...`);
      const stream = await this.docker.pull(image);
      await new Promise((resolve, reject) => {
        this.docker.modem.followProgress(stream, (err: any, res: any) => (err ? reject(err) : resolve(res)));
      });
    }
  }

  private parseDockerLogs(logs: Buffer): { stdout: string; stderr: string } {
    let stdout = '';
    let stderr = '';
    let offset = 0;

    while (offset < logs.length) {
      const type = logs.readUInt8(offset);
      const length = logs.readUInt32BE(offset + 4);
      offset += 8;

      const chunk = logs.subarray(offset, offset + length).toString('utf8');
      if (type === 1) stdout += chunk;
      else if (type === 2) stderr += chunk;

      offset += length;
    }

    return { stdout, stderr };
  }
}
