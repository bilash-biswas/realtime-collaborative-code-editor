export interface RoomMember {
  id: string;
  roomId: string;
  userId: string;
  joinedAt: string;
  user?: {
    id: string;
    name: string;
  };
}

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
