import { io, Socket } from 'socket.io-client';
import { storageService } from './storage.service';

const WS_URL = 'http://192.168.10.235:3000'; // Match the API_URL so physical devices connect correctly.

class SocketService {
  private socket: Socket | null = null;

  async connect(): Promise<Socket | null> {
    if (this.socket?.connected) return this.socket;

    const token = await storageService.getToken();
    if (!token) return null;

    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected');
    });

    this.socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
    });

    return this.socket;
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  get instance(): Socket | null {
    return this.socket;
  }

  joinRoom(roomId: string) {
    this.socket?.emit('join_room', { roomId });
  }

  leaveRoom() {
    this.socket?.emit('leave_room');
  }

  sendCodeChange(payload: { roomId: string; content: string }) {
    this.socket?.emit('code_change', payload);
  }

  sendLanguageChange(payload: { roomId: string; language: string }) {
    this.socket?.emit('language_change', payload);
  }

  sendChatMessage(payload: { roomId: string; message: string }) {
    this.socket?.emit('chat_message', payload);
  }

  sendTyping(payload: { roomId: string; isTyping: boolean }) {
    this.socket?.emit('typing', payload);
  }
}

export const socketService = new SocketService();
