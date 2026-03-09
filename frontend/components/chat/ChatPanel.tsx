'use client';
import { useRef, useEffect, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { useChatStore } from '@/stores/chat.store';
import { useAuthStore } from '@/stores/auth.store';
import { socketService } from '@/services/socket.service';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface Props {
  roomId: string;
}

export default function ChatPanel({ roomId }: Props) {
  const { messages, typingUsers } = useChatStore();
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!text.trim()) return;
    socketService.sendChatMessage({ roomId, message: text.trim() });
    setText('');
    socketService.sendTyping({ roomId, isTyping: false });
  };

  const handleTyping = (val: string) => {
    setText(val);
    socketService.sendTyping({ roomId, isTyping: !!val });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketService.sendTyping({ roomId, isTyping: false });
    }, 2000);
  };

  const typingList = Object.values(typingUsers).filter((n) => n !== user?.name);

  return (
    <div className="flex h-full flex-col border-l border-white/10 bg-gray-950/50">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <MessageSquare className="h-3.5 w-3.5 text-violet-400" />
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Chat
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <p className="text-center text-xs text-gray-600">
              No messages yet.<br />Say hello!
            </p>
          </div>
        )}
        {messages.map((msg) => {
          const isMe = msg.userId === user?.id;
          return (
            <div key={msg.id} className={cn('flex flex-col gap-1', isMe && 'items-end')}>
              {!isMe && (
                <span className="px-1 text-xs font-medium text-gray-500">{msg.userName}</span>
              )}
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed',
                  isMe
                    ? 'rounded-tr-sm bg-gradient-to-br from-violet-600 to-violet-700 text-white'
                    : 'rounded-tl-sm bg-white/8 text-gray-200 border border-white/5',
                )}
              >
                {msg.message}
              </div>
              <span className="px-1 text-[10px] text-gray-600">
                {format(new Date(msg.createdAt), 'HH:mm')}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Typing indicator */}
      {typingList.length > 0 && (
        <div className="px-4 pb-1 text-xs text-gray-500 italic">
          {typingList.join(', ')} {typingList.length === 1 ? 'is' : 'are'} typing…
        </div>
      )}

      {/* Input */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 focus-within:border-violet-500/50 transition-all">
          <input
            className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 outline-none"
            placeholder="Message..."
            value={text}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!text.trim()}
            className="rounded-lg p-1 text-violet-400 transition-all hover:bg-violet-500/10 disabled:text-gray-600"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
