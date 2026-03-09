'use client';
import { useEffect, useRef, useCallback } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { useEditorStore } from '@/stores/editor.store';
import { useAuthStore } from '@/stores/auth.store';
import { useUsersStore } from '@/stores/users.store';
import { useRoomStore } from '@/stores/room.store';
import { socketService } from '@/services/socket.service';
import type * as monaco from 'monaco-editor';
import toast from 'react-hot-toast';

interface Props {
  roomId: string;
}

let decorationsCollection: monaco.editor.IEditorDecorationsCollection | null = null;

export default function CollaborativeEditor({ roomId }: Props) {
  const { content, language, remoteCursors, setContent, lineAuthors } = useEditorStore();
  const { user } = useAuthStore();
  const { users } = useUsersStore();
  const { currentRoom } = useRoomStore();
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const isRemoteUpdate = useRef(false);

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
    decorationsCollection = editor.createDecorationsCollection([]);

    // Removed editor.onKeyDown restriction for editing and deleting permissions
    editor.onDidChangeCursorPosition((e) => {
      socketService.sendCursorMove({
        roomId,
        cursor: { line: e.position.lineNumber, column: e.position.column },
      });
    });

    editor.onDidChangeCursorSelection((e) => {
      const selection = e.selection;
      if (!selection.isEmpty()) {
        socketService.sendSelectionChange({
          roomId,
          selection: {
            start: { line: selection.startLineNumber, column: selection.startColumn },
            end: { line: selection.endLineNumber, column: selection.endColumn },
          },
        });
      }
    });
  };

  const handleChange = useCallback(
    (value: string | undefined) => {
      if (isRemoteUpdate.current) return;
      const newContent = value ?? '';
      setContent(newContent);
      socketService.sendCodeChange({ roomId, content: newContent });
    },
    [roomId, setContent],
  );

  // Apply decorations (cursors + authorship)
  useEffect(() => {
    if (!editorRef.current || !decorationsCollection) return;

    const decorations: monaco.editor.IModelDeltaDecoration[] = [];

    // --- Remote Cursors ---
    Object.entries(remoteCursors).forEach(([userId, cursor]) => {
      if (!userId || !cursor || userId === user?.id) return;

      const userInfo = users.find((u) => u.userId === userId);
      const color = userInfo?.color || '#7c3aed';
      const name = cursor.name || userInfo?.name || 'User';

      decorations.push({
        range: {
          startLineNumber: cursor.line || 1,
          startColumn: cursor.column || 1,
          endLineNumber: cursor.line || 1,
          endColumn: (cursor.column || 1) + 1,
        },
        options: {
          className: `remote-cursor-${userId.toString().slice(0, 8)}`,
          beforeContentClassName: `remote-cursor-before`,
          stickiness: 1,
          zIndex: 10,
          after: {
            content: ` ${name} `,
            inlineClassName: 'remote-cursor-label',
          },
        },
      });

      // inject style dynamically
      const styleId = `cursor-style-${userId.toString().slice(0, 8)}`;
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
          .remote-cursor-${userId.toString().slice(0, 8)} { border-left: 2px solid ${color} !important; }
          .remote-cursor-label { background: ${color}; color: #fff; font-size: 10px; padding: 0 3px; border-radius: 2px; }
        `;
        document.head.appendChild(style);
      }
    });

    // --- Authorship Markers ---
    if (Array.isArray(lineAuthors)) {
      lineAuthors.forEach((authorId, index) => {
        if (!authorId || typeof authorId !== 'string') return;
        const userInfo = users.find((u) => u.userId === authorId);
        const color = user?.id === authorId ? '#4ade80' : (userInfo?.color || '#4b5563');

        decorations.push({
          range: {
            startLineNumber: index + 1,
            startColumn: 1,
            endLineNumber: index + 1,
            endColumn: 1,
          },
          options: {
            isWholeLine: false,
            linesDecorationsClassName: `line-author-${authorId.slice(0, 8)}`,
          },
        });

        const styleId = `author-style-${authorId.slice(0, 8)}`;
        if (!document.getElementById(styleId)) {
          const style = document.createElement('style');
          style.id = styleId;
          style.textContent = `
            .line-author-${authorId.slice(0, 8)} {
              border-left: 3px solid ${color};
              margin-left: 4px;
            }
          `;
          document.head.appendChild(style);
        }
      });
    }

    decorationsCollection.set(decorations);
  }, [remoteCursors, user?.id, users, lineAuthors]);

  return (
    <div className="h-full w-full overflow-hidden">
      <Editor
        height="100%"
        language={language}
        value={content}
        onChange={handleChange}
        onMount={handleMount}
        theme="vs-dark"
        options={{
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
          fontLigatures: true,
          minimap: { enabled: true, scale: 2 },
          scrollBeyondLastLine: false,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          wordWrap: 'on',
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          bracketPairColorization: { enabled: true },
          formatOnPaste: true,
          formatOnType: true,
          tabSize: 2,
          automaticLayout: true,
          padding: { top: 16, bottom: 16 },
        }}
      />
    </div>
  );
}
