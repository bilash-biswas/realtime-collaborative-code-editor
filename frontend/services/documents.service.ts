import { api } from './api';
import { Document, DocumentVersion } from '@/models/document.model';

export const documentsService = {
  getDocument: (roomId: string) =>
    api.get<Document>(`/documents/${roomId}`).then((r) => r.data),

  updateLanguage: (roomId: string, language: string) =>
    api
      .patch<Document>(`/documents/${roomId}/language`, { language })
      .then((r) => r.data),

  getVersions: (roomId: string) =>
    api
      .get<DocumentVersion[]>(`/documents/${roomId}/versions`)
      .then((r) => r.data),

  restoreVersion: (roomId: string, versionId: string) =>
    api
      .post<Document>(`/documents/${roomId}/versions/${versionId}/restore`)
      .then((r) => r.data),

  async runCode(language: string, code: string, roomId: string) {
    const { data } = await api.post('/execution/run', { language, code, roomId });
    return data;
  },
};
