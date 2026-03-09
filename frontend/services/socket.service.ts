import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';
import {
  CodeChangePayload,
  CursorMovePayload,
  SelectionChangePayload,
  ChatMessagePayload,
  TypingPayload,
  LanguageChangePayload,
} from '@/models/socket.model';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (this.socket?.connected) return this.socket;

    const token = useAuthStore.getState().accessToken;
    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('error', (err: { message: string }) => {
      console.error('[Socket] Error:', err.message);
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

  // ─── Emitters ───────────────────────────────────────────────────────────────

  joinRoom(roomId: string) {
    this.socket?.emit('join_room', { roomId });
  }

  leaveRoom() {
    this.socket?.emit('leave_room');
  }

  sendCodeChange(payload: CodeChangePayload) {
    this.socket?.emit('code_change', payload);
  }

  sendCursorMove(payload: CursorMovePayload) {
    this.socket?.emit('cursor_move', payload);
  }

  sendSelectionChange(payload: SelectionChangePayload) {
    this.socket?.emit('selection_change', payload);
  }

  sendChatMessage(payload: ChatMessagePayload) {
    this.socket?.emit('chat_message', payload);
  }

  sendTyping(payload: TypingPayload) {
    this.socket?.emit('typing', payload);
  }

  sendLanguageChange(payload: LanguageChangePayload) {
    this.socket?.emit('language_change', payload);
  }
}

export const socketService = new SocketService();
