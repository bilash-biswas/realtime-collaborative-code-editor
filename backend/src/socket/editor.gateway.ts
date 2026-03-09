import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { RedisService, UserPresence } from '../redis/redis.service';
import { ChatService } from '../chat/chat.service';
import { DocumentsService } from '../documents/documents.service';
import { PrismaService } from '../prisma/prisma.service';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

const USER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#76D7C4',
];

function getRandomColor(index: number): string {
  return USER_COLORS[index % USER_COLORS.length];
}

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/',
})
export class EditorGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('EditorGateway');
  // Map socketId -> { userId, roomId, name }
  private socketUserMap = new Map<
    string,
    { userId: string; roomId: string; name: string }
  >();
  // Map roomId -> snapshot interval
  private snapshotTimers = new Map<string, NodeJS.Timeout>();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisService: RedisService,
    private chatService: ChatService,
    private documentsService: DocumentsService,
    private prisma: PrismaService,
    private rabbitMQService: RabbitMQService,
  ) { }

  // ─── Connection ────────────────────────────────────────────────────────────

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        client.emit('error', { message: 'Authentication token required' });
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      client.data.userId = payload.sub;
      client.data.email = payload.email;

      // Fetch user name from DB
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { name: true },
      });
      client.data.name = user?.name || 'Unknown';

      this.logger.log(`Client connected: ${client.id} (${client.data.name})`);
    } catch {
      client.emit('error', { message: 'Invalid token' });
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const meta = this.socketUserMap.get(client.id);
    if (meta) {
      const { userId, roomId, name } = meta;
      await this.redisService.removeUserFromRoom(roomId, userId);
      this.socketUserMap.delete(client.id);

      const roomUsers = await this.redisService.getRoomUsers(roomId);

      this.server.to(roomId).emit('user_left', { userId, name });
      this.server.to(roomId).emit('room_users', { users: roomUsers });

      // Stop snapshot timer if room is now empty
      if (roomUsers.length === 0) {
        const timer = this.snapshotTimers.get(roomId);
        if (timer) {
          clearInterval(timer);
          this.snapshotTimers.delete(roomId);
        }
      }

      this.logger.log(`Client disconnected: ${client.id} (${name}) from room ${roomId}`);
    }
  }

  // ─── Events ────────────────────────────────────────────────────────────────

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const { userId, name } = client.data;

    // Verify membership
    const member = await this.prisma.roomMember.findUnique({
      where: { roomId_userId: { roomId, userId } },
    });
    if (!member) {
      client.emit('error', { message: 'Not a member of this room' });
      return;
    }

    // Join socket room
    await client.join(roomId);

    // Track user in map
    const existingUsers = await this.redisService.getRoomUsers(roomId);
    const colorIndex = existingUsers.length;
    const userPresence: UserPresence = {
      userId,
      name,
      color: getRandomColor(colorIndex),
      socketId: client.id,
    };
    await this.redisService.addUserToRoom(roomId, userPresence);
    this.socketUserMap.set(client.id, { userId, roomId, name });

    // Load document content: try Redis cache first, fall back to Postgres
    let content = await this.redisService.getDocContent(roomId);
    if (content === null) {
      const doc = await this.prisma.document.findUnique({
        where: { roomId },
        select: { content: true, language: true },
      });
      content = doc?.content || '';
      if (content) await this.redisService.setDocContent(roomId, content);
    }

    const doc = await this.prisma.document.findUnique({
      where: { roomId },
      select: { language: true },
    });

    // Load recent chat
    const messages = await this.chatService.getRecentMessages(roomId);

    // Load initial authorship
    const lineAuthors = await this.redisService.getLineAuthors(roomId);

    // Send initial state to joining user
    client.emit('room_joined', {
      content,
      language: doc?.language || 'javascript',
      messages,
      lineAuthors,
    });

    // Broadcast to existing users
    const roomUsers = await this.redisService.getRoomUsers(roomId);
    this.server.to(roomId).emit('user_joined', { userId, name, color: userPresence.color });
    this.server.to(roomId).emit('room_users', { users: roomUsers });

    // Start snapshot timer if not already running
    if (!this.snapshotTimers.has(roomId)) {
      const timer = setInterval(() => this.takeSnapshot(roomId), 30000);
      this.snapshotTimers.set(roomId, timer);
    }

    this.logger.log(`${name} joined room ${roomId}`);
  }

  // Edit permissions removed


  @SubscribeMessage('leave_room')
  async handleLeaveRoom(@ConnectedSocket() client: Socket) {
    await this.handleDisconnect(client);
  }

  @SubscribeMessage('code_change')
  async handleCodeChange(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; content: string },
  ) {
    const { roomId, content } = data;
    const { userId } = client.data;

    // Get old content and authors for authorship tracking
    const oldContent = await this.redisService.getDocContent(roomId);
    const oldAuthors = await this.redisService.getLineAuthors(roomId);

    // Update Redis cache
    await this.redisService.setDocContent(roomId, content);

    // Calculate new authorship
    const newLines = content.split('\n');
    const oldLines = oldContent ? oldContent.split('\n') : [];
    const newAuthors: string[] = [];

    // Simple heuristic-based authorship tracking
    // For better results, a full Myers diff or Similar could be used
    let oldIdx = 0;
    for (let i = 0; i < newLines.length; i++) {
      const newLine = newLines[i];
      let assignedAuthor = userId;

      // Look for a matching line in the old content to preserve authorship
      // Use a small window for performance (tracking shifted lines)
      const lookAhead = 5;
      let foundMatch = false;
      for (let j = Math.max(0, oldIdx - lookAhead); j < Math.min(oldLines.length, oldIdx + lookAhead); j++) {
        if (newLines[i] === oldLines[j] && oldAuthors[j]) {
          assignedAuthor = oldAuthors[j];
          oldIdx = j + 1;
          foundMatch = true;
          break;
        }
      }

      if (!foundMatch) {
        // If no exact match found in window, check if it's a small modification of current line
        if (oldLines[oldIdx] && this.isSimilar(newLines[i], oldLines[oldIdx])) {
          assignedAuthor = oldAuthors[oldIdx] || userId;
          oldIdx++;
        }
      }

      newAuthors.push(assignedAuthor);
    }

    await this.redisService.setLineAuthors(roomId, newAuthors);

    // Broadcast to ALL other clients in the room
    client.to(roomId).emit('code_update', {
      content,
      updatedBy: userId,
      lineAuthors: newAuthors,
    });
  }

  private isSimilar(s1: string, s2: string): boolean {
    if (Math.abs(s1.length - s2.length) > 5) return false;
    // Very simple similarity check
    return s1.trim() === s2.trim();
  }

  @SubscribeMessage('cursor_move')
  async handleCursorMove(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; cursor: { line: number; column: number } },
  ) {
    const { roomId, cursor } = data;
    const { userId, name } = client.data;

    await this.redisService.updateUserCursor(roomId, userId, cursor);

    client.to(roomId).emit('cursor_update', { userId, name, cursor });
  }

  @SubscribeMessage('selection_change')
  handleSelectionChange(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      roomId: string;
      selection: { start: { line: number; column: number }; end: { line: number; column: number } };
    },
  ) {
    const { roomId, selection } = data;
    const { userId, name } = client.data;
    client.to(roomId).emit('selection_update', { userId, name, selection });
  }

  @SubscribeMessage('chat_message')
  async handleChatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; message: string },
  ) {
    const { roomId, message } = data;
    const { userId, name } = client.data;

    if (!message?.trim()) return;

    const saved = await this.chatService.saveMessage(roomId, userId, name, message.trim());

    this.server.to(roomId).emit('new_message', {
      id: saved.id,
      userId,
      userName: name,
      message: message.trim(),
      createdAt: saved.createdAt,
    });
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; isTyping: boolean },
  ) {
    const { roomId, isTyping } = data;
    const { userId, name } = client.data;
    client.to(roomId).emit('user_typing', { userId, name, isTyping });
  }

  @SubscribeMessage('language_change')
  async handleLanguageChange(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; language: string },
  ) {
    const { roomId, language } = data;

    await this.prisma.document.update({
      where: { roomId },
      data: { language },
    });

    this.server.to(roomId).emit('language_updated', { language });
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private async takeSnapshot(roomId: string) {
    const content = await this.redisService.getDocContent(roomId);
    if (content !== null) {
      // Publish to RabbitMQ; worker persists to Postgres
      await this.rabbitMQService.publishVersionSave({ roomId, content });
      this.logger.log(`Snapshot queued for room ${roomId}`);
    }
  }
}
