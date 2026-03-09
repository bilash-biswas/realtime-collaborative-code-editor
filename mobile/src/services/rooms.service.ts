import { api } from './api.service';
import { Room } from '../models/room.model';

export const roomsService = {
  async getUserRooms(): Promise<Room[]> {
    const { data } = await api.get('/rooms');
    return data;
  },

  async createRoom(name: string, language: string = 'javascript'): Promise<Room> {
    const { data } = await api.post('/rooms', { name, language });
    return data;
  },

  async joinRoom(inviteCode: string): Promise<Room> {
    const { data } = await api.post('/rooms/join', { inviteCode });
    return data;
  },

  async getRoom(roomId: string): Promise<Room> {
    const { data } = await api.get(`/rooms/${roomId}`);
    return data;
  },

  async deleteRoom(roomId: string): Promise<void> {
    await api.delete(`/rooms/${roomId}`);
  },
};
