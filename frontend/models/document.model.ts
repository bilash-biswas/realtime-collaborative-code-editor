export interface Document {
  id: string;
  roomId: string;
  content: string;
  language: string;
  updatedAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  content: string;
  savedAt: string;
  savedBy?: string;
}
