'use client';
import { useUsersStore } from '@/stores/users.store';
import { useAuthStore } from '@/stores/auth.store';
import { Crown, Wifi } from 'lucide-react';

export default function UsersPanel({ ownerId }: { ownerId?: string }) {
  const { users } = useUsersStore();
  const { user } = useAuthStore();

  return (
    <div className="flex h-full flex-col border-r border-white/10 bg-gray-950/50">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <Wifi className="h-3.5 w-3.5 text-green-400 animate-pulse" />
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Online · {users.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {users.filter(u => u && u.userId).map((u) => (
          <div
            key={u.userId}
            className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition-all hover:bg-white/5"
          >
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-lg"
              style={{ backgroundColor: u.color || '#888', boxShadow: `0 0 12px ${(u.color || '#888')}40` }}
            >
              {(u.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-sm text-gray-200">
                  {u.name || 'Unknown'}
                  {u.userId === user?.id && (
                    <span className="ml-1 text-xs text-gray-500">(you)</span>
                  )}
                </span>
                {u.userId === ownerId && (
                  <Crown className="h-3 w-3 shrink-0 text-yellow-400" />
                )}
              </div>
            </div>
            <div
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: u.color || '#888' }}
            />
          </div>
        ))}

        {users.length === 0 && (
          <div className="px-2 py-4 text-center text-xs text-gray-600">
            No users online
          </div>
        )}
      </div>
    </div>
  );
}
