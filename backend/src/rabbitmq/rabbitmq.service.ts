import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

export const VERSION_SAVE_QUEUE = 'version.save';
export const CODE_EXECUTE_QUEUE = 'code.execute';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private connection: amqp.ChannelModel;
  private channel: amqp.Channel;
  private readonly logger = new Logger(RabbitMQService.name);

  constructor(private configService: ConfigService) { }

  async onModuleInit() {
    try {
      const url = this.configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672');
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();

      await this.channel.assertQueue(VERSION_SAVE_QUEUE, { durable: true });
      await this.channel.assertQueue(CODE_EXECUTE_QUEUE, { durable: true });

      this.logger.log('RabbitMQ connected');
    } catch (err) {
      this.logger.error('Failed to connect to RabbitMQ', err);
    }
  }

  async onModuleDestroy() {
    try {
      await this.channel?.close();
      await this.connection?.close();
    } catch { }
  }

  async publishVersionSave(data: { roomId: string; content: string }) {
    if (!this.channel) return;
    this.channel.sendToQueue(
      VERSION_SAVE_QUEUE,
      Buffer.from(JSON.stringify(data)),
      { persistent: true },
    );
  }

  async publishCodeExecute(data: {
    correlationId: string;
    language: string;
    code: string;
  }) {
    if (!this.channel) return;
    this.channel.sendToQueue(
      CODE_EXECUTE_QUEUE,
      Buffer.from(JSON.stringify(data)),
      { persistent: true },
    );
  }
}
