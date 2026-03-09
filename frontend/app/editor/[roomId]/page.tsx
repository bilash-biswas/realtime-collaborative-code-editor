'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Share2, Users as UsersIcon, MessageSquare, History, Settings, LogOut, ChevronLeft, Play, ArrowLeft } from 'lucide-react';
import dynamic from 'next/dynamic';
import AuthGuard from '@/components/layout/AuthGuard';
import OutputPanel from '@/components/editor/OutputPanel';
import UsersPanel from '@/components/users/UsersPanel';
import ChatPanel from '@/components/chat/ChatPanel';
import LanguageSelector from '@/components/editor/LanguageSelector';
import VersionHistoryPanel from '@/components/versions/VersionHistoryPanel';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { socketService } from '@/services/socket.service';
import { roomsService } from '@/services/rooms.service';
import { documentsService } from '@/services/documents.service';
import { useEditorStore } from '@/stores/editor.store';
import { useChatStore } from '@/stores/chat.store';
import { useUsersStore } from '@/stores/users.store';
import { useRoomStore } from '@/stores/room.store';
import { Room } from '@/models/room.model';
import {
  RoomJoinedPayload,
  CodeUpdatePayload,
  CursorUpdatePayload,
  UserJoinedPayload,
  UserLeftPayload,
  RoomUsersPayload,
  ChatMessage,
  LanguageUpdatedPayload,
  UserTypingPayload,
} from '@/models/socket.model';
import toast from 'react-hot-toast';

// Dynamically import Monaco to avoid SSR issues
const CollaborativeEditor = dynamic(
  () => import('@/components/editor/CollaborativeEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-gray-950">
        <LoadingSpinner size="lg" />
      </div>
    ),
  },
);

type Params = Promise<{ roomId: string }>;

export default function EditorPage({ params }: { params: Params }) {
  const { roomId } = use(params);
  const router = useRouter();

  const {
    content,
    language,
    setContent,
    setLanguage,
    setRemoteCursor,
    removeRemoteCursor,
    resetEditor,
    setLineAuthors,
    setExecutionResult
  } = useEditorStore();
  const { setMessages, addMessage, setTyping, clearChat } = useChatStore();
  const { setUsers, addUser, removeUser, clearUsers } = useUsersStore();
  const { setCurrentRoom } = useRoomStore();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [rightPanel, setRightPanel] = useState<'chat' | 'none'>('chat');
  const [showUsers, setShowUsers] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    // Load room info
    roomsService.getRoom(roomId).then((r) => {
      setRoom(r);
      setCurrentRoom(r);
    }).catch(() => {
      toast.error('Room not found or access denied');
      router.push('/dashboard');
    });

    // Connect socket & join room
    const socket = socketService.connect();
    socketService.joinRoom(roomId);

    // ─── Socket event listeners ──────────────────────────────────────
    socket.on('room_joined', (data: RoomJoinedPayload) => {
      console.log('[Editor] room_joined:', data);
      setContent(data.content || '');
      setLanguage(data.language);
      setMessages(data.messages as ChatMessage[]);
      if (data.lineAuthors) {
        setLineAuthors(Array.isArray(data.lineAuthors) ? data.lineAuthors : []);
      }
      setLoading(false);
    });

    socket.on('code_update', (data: CodeUpdatePayload) => {
      console.log('[Editor] code_update:', data);
      setContent(data.content || '');
      if (data.lineAuthors) setLineAuthors(Array.isArray(data.lineAuthors) ? data.lineAuthors : []);
    });

    socket.on('cursor_update', (data: CursorUpdatePayload) => {
      if (!data || !data.userId || !data.cursor) return;
      const users = useUsersStore.getState().users;
      const u = users.find((u) => u.userId === data.userId);
      setRemoteCursor(data.userId, {
        name: data.name || u?.name || 'User',
        line: data.cursor.line || 1,
        column: data.cursor.column || 1,
        color: u?.color || '#888',
      });
    });

    socket.on('user_joined', (data: UserJoinedPayload) => {
      addUser({ userId: data.userId, name: data.name, color: data.color, socketId: '' });
      toast(`${data.name} joined the room`, { icon: '👋', duration: 2000 });
    });

    socket.on('user_left', (data: UserLeftPayload) => {
      removeUser(data.userId);
      removeRemoteCursor(data.userId);
      toast(`${data.name} left`, { icon: '👋', duration: 2000 });
    });

    socket.on('room_users', (data: RoomUsersPayload) => {
      if (data && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    });

    socket.on('new_message', (data: ChatMessage) => {
      addMessage(data);
    });

    socket.on('user_typing', (data: UserTypingPayload) => {
      setTyping(data.userId, data.name, data.isTyping);
    });

    socket.on('language_updated', (data: LanguageUpdatedPayload) => {
      setLanguage(data.language);
    });

    socket.on('code_execution_started', () => {
      setExecuting(true);
      setExecutionResult(null);
    });

    socket.on('execution_result', (data: any) => {
      setExecutionResult(data);
      setExecuting(false);
      if (data.exitCode === 0) {
        toast.success('Code executed successfully');
      } else {
        toast.error('Execution finished with errors');
      }
    });

    socket.on('error', (err: { message: string }) => {
      toast.error(err.message);
      if (err.message.includes('member')) router.push('/dashboard');
    });

    // Cleanup on unmount
    return () => {
      socketService.leaveRoom();
      socket.off('room_joined');
      socket.off('code_update');
      socket.off('cursor_update');
      socket.off('user_joined');
      socket.off('user_left');
      socket.off('room_users');
      socket.off('new_message');
      socket.off('user_typing');
      socket.off('language_updated');
      socket.off('code_execution_started');
      socket.off('execution_result');
      socket.off('error');
      resetEditor();
      clearChat();
      clearUsers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const handleRunCode = async () => {
    if (executing) return;
    try {
      await documentsService.runCode(language, content, roomId);
    } catch {
      toast.error('Failed to run code');
      setExecuting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="flex h-screen flex-col bg-gray-950 pt-16">
        {/* Toolbar */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-gray-900/50 px-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-gray-500 transition-all hover:bg-white/5 hover:text-gray-300"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            <div className="h-5 w-px bg-white/10" />

            <div className="flex items-center gap-3">
              <h1 className="max-w-[150px] truncate text-sm font-semibold text-white sm:max-w-xs">
                {room?.name || 'Loading...'}
              </h1>
              <LanguageSelector roomId={roomId} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunCode}
              disabled={executing}
              className="flex items-center gap-2 rounded-lg bg-green-500/10 px-3 py-1.5 text-xs font-bold text-green-500 transition-all hover:bg-green-500/20 disabled:opacity-50"
            >
              <Play className={`h-3.5 w-3.5 ${executing ? 'animate-pulse' : ''}`} />
              {executing ? 'Running...' : 'Run'}
            </button>

            <div className="h-5 w-px bg-white/10" />

            <button
              onClick={() => setShowUsers(!showUsers)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs transition-all ${showUsers ? 'bg-violet-500/20 text-violet-300' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'}`}
            >
              <UsersIcon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Users</span>
            </button>

            <button
              onClick={() => setRightPanel(rightPanel === 'chat' ? 'none' : 'chat')}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs transition-all ${rightPanel === 'chat' ? 'bg-violet-500/20 text-violet-300' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'}`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Chat</span>
            </button>

            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs transition-all ${showHistory ? 'bg-violet-500/20 text-violet-300' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'}`}
            >
              <History className="h-3.5 w-3.5" />
              <span className="hidden md:inline">History</span>
            </button>
          </div>
        </div>

        {/* Main layout */}
        <div className="relative flex flex-1 overflow-hidden">
          {loading ? (
            <div className="flex flex-1 items-center justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <>
              {showUsers && (
                <div className="w-60 border-r border-white/10 bg-gray-950/50">
                  <UsersPanel ownerId={room?.ownerId} />
                </div>
              )}

              <div className="relative flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 overflow-hidden">
                  <CollaborativeEditor roomId={roomId} />
                </div>
                <OutputPanel />
              </div>

              {rightPanel === 'chat' && (
                <div className="w-80 border-l border-white/10 bg-gray-950/50">
                  <ChatPanel roomId={roomId} />
                </div>
              )}
            </>
          )}

          {showHistory && (
            <VersionHistoryPanel
              roomId={roomId}
              isOpen={showHistory}
              onClose={() => setShowHistory(false)}
            />
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
