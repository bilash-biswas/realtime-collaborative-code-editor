import { api } from './api';
import { Room, CreateRoomDto, JoinRoomDto } from '@/models/room.model';

export const roomsService = {
  create: (dto: CreateRoomDto) =>
    api.post<Room>('/rooms', dto).then((r) => r.data),

  join: (dto: JoinRoomDto) =>
    api.post<Room>('/rooms/join', dto).then((r) => r.data),

  getMyRooms: () =>
    api.get<Room[]>('/rooms').then((r) => r.data),

  getRoom: (id: string) =>
    api.get<Room>(`/rooms/${id}`).then((r) => r.data),

  deleteRoom: (id: string) =>
    api.delete(`/rooms/${id}`).then((r) => r.data),
};
