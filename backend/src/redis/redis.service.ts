import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export interface UserPresence {
  userId: string;
  name: string;
  color: string;
  socketId: string;
  cursor?: { line: number; column: number };
}

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;

  constructor(private configService: ConfigService) { }

  onModuleInit() {
    this.client = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    });
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  getClient(): Redis {
    return this.client;
  }

  // ---- Document content cache ----
  async setDocContent(roomId: string, content: string): Promise<void> {
    await this.client.set(`doc:${roomId}:content`, content, 'EX', 3600);
  }

  async getDocContent(roomId: string): Promise<string | null> {
    return this.client.get(`doc:${roomId}:content`);
  }

  // ---- Presence ----
  async addUserToRoom(roomId: string, user: UserPresence): Promise<void> {
    await this.client.hset(
      `room:${roomId}:users`,
      user.userId,
      JSON.stringify(user),
    );
    await this.client.expire(`room:${roomId}:users`, 86400);
  }

  async removeUserFromRoom(roomId: string, userId: string): Promise<void> {
    await this.client.hdel(`room:${roomId}:users`, userId);
  }

  async getRoomUsers(roomId: string): Promise<UserPresence[]> {
    const data = await this.client.hgetall(`room:${roomId}:users`);
    return Object.values(data || {}).map((v) => JSON.parse(v));
  }

  async updateUserCursor(
    roomId: string,
    userId: string,
    cursor: { line: number; column: number },
  ): Promise<void> {
    const data = await this.client.hget(`room:${roomId}:users`, userId);
    if (data) {
      const user: UserPresence = JSON.parse(data);
      user.cursor = cursor;
      await this.client.hset(
        `room:${roomId}:users`,
        userId,
        JSON.stringify(user),
      );
    }
  }

  // ---- Line Authorship ----
  async setLineAuthors(roomId: string, authors: string[]): Promise<void> {
    await this.client.set(`room:${roomId}:authors`, JSON.stringify(authors), 'EX', 86400);
  }

  async getLineAuthors(roomId: string): Promise<string[]> {
    const data = await this.client.get(`room:${roomId}:authors`);
    return data ? JSON.parse(data) : [];
  }

  // ---- Edit Permissions Removed ----
}
