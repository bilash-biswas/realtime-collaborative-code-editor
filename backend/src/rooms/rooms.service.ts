import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) { }

  async create(userId: string, dto: CreateRoomDto) {
    const room = await this.prisma.room.create({
      data: {
        name: dto.name,
        ownerId: userId,
        members: { create: { userId } },
        document: { create: { content: '', language: dto.language || 'javascript' } },
      },
      include: {
        owner: { select: { id: true, name: true } },
        document: { select: { id: true, language: true } },
      },
    });
    return room;
  }

  async join(userId: string, dto: JoinRoomDto) {
    const room = await this.prisma.room.findUnique({
      where: { inviteCode: dto.inviteCode },
    });
    if (!room) throw new NotFoundException('Room not found');

    const existingMember = await this.prisma.roomMember.findUnique({
      where: { roomId_userId: { roomId: room.id, userId } },
    });

    if (existingMember) throw new ConflictException('Already a member');

    await this.prisma.roomMember.create({
      data: { roomId: room.id, userId },
    });

    return this.findById(userId, room.id);
  }

  async getUserRooms(userId: string) {
    const rooms = await this.prisma.room.findMany({
      where: { members: { some: { userId } } },
      include: {
        owner: { select: { id: true, name: true } },
        document: { select: { id: true, language: true, updatedAt: true } },
        _count: { select: { members: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Add active member count from Redis
    const enhancedRooms = await Promise.all(
      rooms.map(async (room) => {
        const activeUsers = await this.redisService.getRoomUsers(room.id);
        return {
          ...room,
          activeCount: activeUsers.length,
        };
      }),
    );

    return enhancedRooms;
  }

  async findById(userId: string, roomId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        owner: { select: { id: true, name: true } },
        document: { select: { id: true, language: true, updatedAt: true } },
        members: {
          include: { user: { select: { id: true, name: true } } },
        },
        _count: { select: { members: true } },
      },
    });

    if (!room) throw new NotFoundException('Room not found');

    const isMember = room.members.some((m) => m.userId === userId);
    if (!isMember) throw new ForbiddenException('Not a member of this room');

    const activeUsers = await this.redisService.getRoomUsers(roomId);

    return {
      ...room,
      activeCount: activeUsers.length,
    };
  }

  async deleteRoom(userId: string, roomId: string) {
    const room = await this.prisma.room.findUnique({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Room not found');
    if (room.ownerId !== userId)
      throw new ForbiddenException('Only the owner can delete this room');

    return this.prisma.room.delete({ where: { id: roomId } });
  }
}
