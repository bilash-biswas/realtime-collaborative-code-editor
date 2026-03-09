import { create } from 'zustand';
import { socketService } from '../services/socket.service';

interface EditorState {
  roomId: string | null;
  content: string;
  language: string;
  isExecuting: boolean;
  executionResult: any;
  isConnected: boolean;

  connectToRoom: (roomId: string) => Promise<void>;
  disconnectFromRoom: () => void;
  updateContent: (content: string) => void;
  updateLanguage: (language: string) => void;
}

export const useEditorViewModel = create<EditorState>((set, get) => ({
  roomId: null,
  content: '',
  language: 'javascript',
  isExecuting: false,
  executionResult: null,
  isConnected: false,

  connectToRoom: async (roomId) => {
    const socket = await socketService.connect();
    if (!socket) return;

    set({ roomId, isConnected: true });
    socketService.joinRoom(roomId);

    // Initial load payload
    socket.on('room_joined', (data: any) => {
      set({ content: data.content || '', language: data.language || 'javascript' });
    });

    // Code sync
    socket.on('code_update', (data: any) => {
      set({ content: data.content });
    });

    socket.on('language_updated', (data: any) => {
      set({ language: data.language });
    });

    // Execution broadcast
    socket.on('code_execution_started', () => {
      set({ isExecuting: true });
    });

    socket.on('execution_result', (data: any) => {
      set({ isExecuting: false, executionResult: data });
    });
  },

  disconnectFromRoom: () => {
    socketService.leaveRoom();
    const socket = socketService.instance;
    if (socket) {
      socket.off('room_joined');
      socket.off('code_update');
      socket.off('language_updated');
      socket.off('code_execution_started');
      socket.off('execution_result');
    }
    set({
      roomId: null,
      content: '',
      isExecuting: false,
      executionResult: null,
      isConnected: false,
    });
  },

  updateContent: (content) => {
    const { roomId } = get();
    set({ content });
    if (roomId) {
      socketService.sendCodeChange({ roomId, content });
    }
  },

  updateLanguage: (language) => {
    const { roomId } = get();
    set({ language });
    if (roomId) {
      socketService.sendLanguageChange({ roomId, language });
    }
  },
}));
