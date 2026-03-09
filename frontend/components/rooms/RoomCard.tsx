'use client';
import { useState } from 'react';
import { Trash2, Users, Code2, Copy, Check } from 'lucide-react';
import { Room } from '@/models/room.model';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface Props {
  room: Room;
  onOpen: (room: Room) => void;
  onDelete?: (id: string) => void;
  isOwner?: boolean;
}

const LANG_COLORS: Record<string, string> = {
  javascript: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/20 text-yellow-400',
  typescript: 'from-blue-500/20 to-cyan-500/20 border-blue-500/20 text-blue-400',
  python: 'from-green-500/20 to-emerald-500/20 border-green-500/20 text-green-400',
  rust: 'from-orange-500/20 to-red-500/20 border-orange-500/20 text-orange-400',
  go: 'from-cyan-500/20 to-teal-500/20 border-cyan-500/20 text-cyan-400',
  default: 'from-violet-500/20 to-purple-500/20 border-violet-500/20 text-violet-400',
};

export default function RoomCard({ room, onOpen, onDelete, isOwner }: Props) {
  const [copied, setCopied] = useState(false);

  const copyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(room.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lang = room.inviteCode ? 'default' : 'default';
  const colorClass = LANG_COLORS[lang] || LANG_COLORS.default;

  return (
    <div
      onClick={() => onOpen(room)}
      className={cn(
        'group relative cursor-pointer rounded-2xl border border-white/8 bg-gradient-to-br from-gray-900 to-gray-800/50 p-5 transition-all duration-300',
        'hover:border-violet-500/30 hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1',
      )}
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10">
          <Code2 className="h-5 w-5 text-violet-400" />
        </div>
        {isOwner && onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(room.id); }}
            className="rounded-lg p-1.5 text-gray-600 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <h3 className="mb-1 truncate text-base font-semibold text-white">{room.name}</h3>

      <div className="flex items-center gap-3">
        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-green-500/10 border-green-500/20 text-green-400')}>
          <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
          {room.activeCount ?? 0} Online
        </span>
        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border-white/10 text-gray-400')}>
          <Users className="h-3 w-3" />
          {room._count?.members ?? 0} Total
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
        <span className="font-mono text-xs text-gray-500">{room.inviteCode}</span>
        <button
          onClick={copyCode}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-500 transition-all hover:bg-white/5 hover:text-gray-300"
        >
          {copied ? <Check className="h-3 w-3 text-green-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied!' : 'Copy code'}
        </button>
      </div>

      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/0 to-cyan-500/0 opacity-0 transition-all duration-300 group-hover:from-violet-500/5 group-hover:to-cyan-500/5 group-hover:opacity-100 pointer-events-none" />
    </div>
  );
}
