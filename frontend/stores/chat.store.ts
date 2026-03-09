'use client';
import { create } from 'zustand';
import { ChatMessage } from '@/models/socket.model';

interface ChatState {
  messages: ChatMessage[];
  typingUsers: Record<string, string>; // userId -> name
  addMessage: (msg: ChatMessage) => void;
  setMessages: (msgs: ChatMessage[]) => void;
  setTyping: (userId: string, name: string, isTyping: boolean) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  typingUsers: {},

  addMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, msg] })),

  setMessages: (msgs) => set({ messages: msgs }),

  setTyping: (userId, name, isTyping) =>
    set((s) => {
      const updated = { ...s.typingUsers };
      if (isTyping) updated[userId] = name;
      else delete updated[userId];
      return { typingUsers: updated };
    }),

  clearChat: () => set({ messages: [], typingUsers: {} }),
}));
