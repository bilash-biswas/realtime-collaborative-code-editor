import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentsService } from '../documents/documents.service';
import * as amqp from 'amqplib';
import { VERSION_SAVE_QUEUE } from '../rabbitmq/rabbitmq.service';

@Injectable()
export class VersionWorkerService implements OnModuleInit {
  private readonly logger = new Logger(VersionWorkerService.name);

  constructor(
    private configService: ConfigService,
    private documentsService: DocumentsService,
  ) { }

  async onModuleInit() {
    // Delay startup slightly to give RabbitMQ time to connect
    setTimeout(() => this.startConsuming(), 3000);
  }

  private async startConsuming() {
    try {
      const url = this.configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672');
      const connection = await amqp.connect(url);
      const channel = await connection.createChannel();

      await channel.assertQueue(VERSION_SAVE_QUEUE, { durable: true });
      channel.prefetch(1);

      channel.consume(VERSION_SAVE_QUEUE, async (msg) => {
        if (!msg) return;
        try {
          const { roomId, content } = JSON.parse(msg.content.toString());
          await this.documentsService.saveVersion(roomId, content);
          channel.ack(msg);
          this.logger.log(`Version saved for room ${roomId}`);
        } catch (err) {
          this.logger.error('Failed to save version', err);
          channel.nack(msg, false, false);
        }
      });

      this.logger.log('Version worker consuming queue: ' + VERSION_SAVE_QUEUE);
    } catch (err) {
      this.logger.error('Version worker failed to connect to RabbitMQ', err);
    }
  }
}
