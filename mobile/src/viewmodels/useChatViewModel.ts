import { create } from 'zustand';
import { socketService } from '../services/socket.service';
import { useAuthViewModel } from './useAuthViewModel';

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string;
}

interface ChatState {
  messages: ChatMessage[];
  typingUsers: { [userId: string]: string };
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  sendMessage: (roomId: string, message: string) => void;
  sendTyping: (roomId: string, isTyping: boolean) => void;
  initChatListeners: () => void;
  clearChat: () => void;
}

export const useChatViewModel = create<ChatState>((set, get) => ({
  messages: [],
  typingUsers: {},

  setMessages: (messages) => set({ messages }),

  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),

  sendMessage: (roomId, message) => {
    socketService.sendChatMessage({ roomId, message });
  },

  sendTyping: (roomId, isTyping) => {
    socketService.sendTyping({ roomId, isTyping });
  },

  initChatListeners: () => {
    const socket = socketService.instance;
    if (!socket) return;

    // The backend sends 'room_joined' with historical messages
    socket.on('room_joined', (data: any) => {
      if (data.messages) {
        set({ messages: data.messages });
      }
    });

    socket.on('new_message', (message: ChatMessage) => {
      get().addMessage(message);
    });

    socket.on('user_typing', (data: { userId: string; name: string; isTyping: boolean }) => {
      const currentAuthUser = useAuthViewModel.getState().user;
      if (currentAuthUser && currentAuthUser.id === data.userId) return; // ignore our own typing

      set((state) => {
        const newTypers = { ...state.typingUsers };
        if (data.isTyping) {
          newTypers[data.userId] = data.name;
        } else {
          delete newTypers[data.userId];
        }
        return { typingUsers: newTypers };
      });
    });
  },

  clearChat: () => {
    const socket = socketService.instance;
    if (socket) {
      socket.off('new_message');
      socket.off('user_typing');
    }
    set({ messages: [], typingUsers: {} });
  },
}));
