export interface UserPresence {
  userId: string;
  name: string;
  color: string;
  socketId: string;
  cursor?: CursorPosition;
}

export interface CursorPosition {
  line: number;
  column: number;
}

export interface Selection {
  start: CursorPosition;
  end: CursorPosition;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string;
}

// Socket emit payloads
export interface JoinRoomPayload {
  roomId: string;
}

export interface CodeChangePayload {
  roomId: string;
  content: string;
}

export interface CursorMovePayload {
  roomId: string;
  cursor: CursorPosition;
}

export interface SelectionChangePayload {
  roomId: string;
  selection: Selection;
}

export interface ChatMessagePayload {
  roomId: string;
  message: string;
}

export interface TypingPayload {
  roomId: string;
  isTyping: boolean;
}

export interface LanguageChangePayload {
  roomId: string;
  language: string;
}

// Socket receive payloads
export interface RoomJoinedPayload {
  content: string;
  language: string;
  messages: ChatMessage[];
  lineAuthors: string[];
}

export interface CodeUpdatePayload {
  content: string;
  updatedBy: string;
  lineAuthors: string[];
}

export interface CursorUpdatePayload {
  userId: string;
  name: string;
  cursor: CursorPosition;
}

export interface SelectionUpdatePayload {
  userId: string;
  name: string;
  selection: Selection;
}

export interface UserTypingPayload {
  userId: string;
  name: string;
  isTyping: boolean;
}

export interface UserJoinedPayload {
  userId: string;
  name: string;
  color: string;
}

export interface UserLeftPayload {
  userId: string;
  name: string;
}

export interface RoomUsersPayload {
  users: UserPresence[];
}

export interface LanguageUpdatedPayload {
  language: string;
}

export interface RequestEditPayload {
  roomId: string;
  lineIndex: number;
}

export interface ApproveEditPayload {
  roomId: string;
  requesterId: string;
  lineIndex: number;
}

export interface RejectEditPayload {
  roomId: string;
  requesterId: string;
  lineIndex: number;
}

export interface EditRequestReceivedPayload {
  requesterId: string;
  requesterName: string;
  lineIndex: number;
}

export interface EditPermissionGrantedPayload {
  lineIndex: number;
}

export interface EditPermissionRejectedPayload {
  lineIndex: number;
}
