import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) { }

  async saveMessage(
    roomId: string,
    userId: string,
    userName: string,
    message: string,
  ) {
    return this.prisma.chatMessage.create({
      data: { roomId, userId, userName, message },
    });
  }

  async getRecentMessages(roomId: string, limit = 50) {
    return this.prisma.chatMessage.findMany({
      where: { roomId },
      orderBy: { createdAt: 'asc' },
      take: limit,
      select: {
        id: true,
        userId: true,
        userName: true,
        message: true,
        createdAt: true,
      },
    });
  }
}
