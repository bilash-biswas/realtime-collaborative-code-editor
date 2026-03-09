'use client';
import { create } from 'zustand';

interface EditorState {
  content: string;
  language: string;
  lineAuthors: string[];
  executionResult: { stdout: string; stderr: string; exitCode: number; executionTime: number } | null;
  remoteCursors: Record<string, { name: string; line: number; column: number; color: string }>;
  setContent: (content: string) => void;
  setLanguage: (language: string) => void;
  setLineAuthors: (authors: string[]) => void;
  setExecutionResult: (result: { stdout: string; stderr: string; exitCode: number; executionTime: number } | null) => void;
  setRemoteCursor: (userId: string, data: { name: string; line: number; column: number; color: string }) => void;
  removeRemoteCursor: (userId: string) => void;
  resetEditor: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  content: '',
  language: 'javascript',
  lineAuthors: [],
  executionResult: null,
  remoteCursors: {},

  setContent: (content) => set({ content }),

  setLanguage: (language) => set({ language }),

  setLineAuthors: (lineAuthors) => set({ lineAuthors }),

  setExecutionResult: (executionResult) => set({ executionResult }),

  setRemoteCursor: (userId, data) =>
    set((s) => ({
      remoteCursors: { ...s.remoteCursors, [userId]: data },
    })),

  removeRemoteCursor: (userId) =>
    set((s) => {
      const cursors = { ...s.remoteCursors };
      delete cursors[userId];
      return { remoteCursors: cursors };
    }),

  resetEditor: () =>
    set({
      content: '',
      language: 'javascript',
      lineAuthors: [],
      remoteCursors: {},
      executionResult: null,
    }),
}));
