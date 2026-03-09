import { create } from 'zustand';
import { roomsService } from '../services/rooms.service';
import { Room } from '../models/room.model';

interface RoomState {
  rooms: Room[];
  currentRoom: Room | null;
  isLoading: boolean;
  error: string | null;
  fetchRooms: () => Promise<void>;
  createRoom: (name: string, language?: string) => Promise<Room | null>;
  joinRoom: (inviteCode: string) => Promise<Room | null>;
  setCurrentRoom: (room: Room | null) => void;
  deleteRoom: (roomId: string) => Promise<void>;
}

export const useRoomViewModel = create<RoomState>((set, get) => ({
  rooms: [],
  currentRoom: null,
  isLoading: false,
  error: null,

  fetchRooms: async () => {
    set({ isLoading: true, error: null });
    try {
      const rooms = await roomsService.getUserRooms();
      set({ rooms, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch rooms', isLoading: false });
    }
  },

  createRoom: async (name, language = 'javascript') => {
    set({ isLoading: true, error: null });
    try {
      const newRoom = await roomsService.createRoom(name, language);
      set((state) => ({ rooms: [newRoom, ...state.rooms], isLoading: false }));
      return newRoom;
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to create room', isLoading: false });
      return null;
    }
  },

  joinRoom: async (inviteCode) => {
    set({ isLoading: true, error: null });
    try {
      const joinedRoom = await roomsService.joinRoom(inviteCode);
      set({ isLoading: false });
      return joinedRoom;
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to join room', isLoading: false });
      return null;
    }
  },

  setCurrentRoom: (room) => set({ currentRoom: room }),

  deleteRoom: async (roomId) => {
    set({ isLoading: true, error: null });
    try {
      await roomsService.deleteRoom(roomId);
      set((state) => ({
        rooms: state.rooms.filter((r) => r.id !== roomId),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to delete room', isLoading: false });
    }
  },
}));
