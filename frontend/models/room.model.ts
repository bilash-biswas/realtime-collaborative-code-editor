export interface Room {
  id: string;
  name: string;
  inviteCode: string;
  ownerId: string;
  createdAt: string;
  activeCount?: number;
  _count?: {
    members: number;
  };
  members?: RoomMember[];
}

export interface RoomMember {
  id: string;
  userId: string;
  roomId: string;
  role: 'owner' | 'member';
  joinedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface CreateRoomDto {
  name: string;
  language?: string;
}

export interface JoinRoomDto {
  inviteCode: string;
}
