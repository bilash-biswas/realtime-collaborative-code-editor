'use client';
import { create } from 'zustand';
import { UserPresence } from '@/models/socket.model';

interface UsersState {
  users: UserPresence[];
  setUsers: (users: UserPresence[]) => void;
  addUser: (user: UserPresence) => void;
  removeUser: (userId: string) => void;
  clearUsers: () => void;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],

  setUsers: (users) => set({ users: Array.isArray(users) ? users : [] }),

  addUser: (user) =>
    set((s) => {
      if (!user || !user.userId) return s;
      const users = Array.isArray(s.users) ? s.users : [];
      const exists = users.find((u) => u.userId === user.userId);
      if (exists) return s;
      return { users: [...s.users, user] };
    }),

  removeUser: (userId) =>
    set((s) => ({ users: s.users.filter((u) => u.userId !== userId) })),

  clearUsers: () => set({ users: [] }),
}));
