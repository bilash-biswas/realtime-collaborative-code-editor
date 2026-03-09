'use client';
import { create } from 'zustand';
import { Room } from '@/models/room.model';

interface RoomState {
  rooms: Room[];
  currentRoom: Room | null;
  setRooms: (rooms: Room[]) => void;
  addRoom: (room: Room) => void;
  removeRoom: (id: string) => void;
  setCurrentRoom: (room: Room | null) => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  rooms: [],
  currentRoom: null,

  setRooms: (rooms) => set({ rooms }),

  addRoom: (room) =>
    set((s) => ({ rooms: [room, ...s.rooms] })),

  removeRoom: (id) =>
    set((s) => ({ rooms: s.rooms.filter((r) => r.id !== id) })),

  setCurrentRoom: (room) => set({ currentRoom: room }),
}));
