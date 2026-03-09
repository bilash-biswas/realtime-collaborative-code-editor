'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, LogIn, Search, Sparkles } from 'lucide-react';
import AuthGuard from '@/components/layout/AuthGuard';
import RoomCard from '@/components/rooms/RoomCard';
import CreateRoomModal from '@/components/rooms/CreateRoomModal';
import JoinRoomModal from '@/components/rooms/JoinRoomModal';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { roomsService } from '@/services/rooms.service';
import { useRoomStore } from '@/stores/room.store';
import { useAuthStore } from '@/stores/auth.store';
import { Room } from '@/models/room.model';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { rooms, setRooms, removeRoom } = useRoomStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    roomsService
      .getMyRooms()
      .then(setRooms)
      .catch(() => toast.error('Failed to load rooms'))
      .finally(() => setLoading(false));
  }, [setRooms]);

  const handleDelete = async (id: string) => {
    try {
      await roomsService.deleteRoom(id);
      removeRoom(id);
      toast.success('Room deleted');
    } catch {
      toast.error('Failed to delete room');
    }
  };

  const filtered = rooms.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-950 pt-16">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Welcome back, <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">{user?.name}</span> 👋
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                {rooms.length === 0 ? 'Create or join a room to start collaborating.' : `You have ${rooms.length} room${rooms.length === 1 ? '' : 's'}.`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setJoinOpen(true)} size="sm">
                <LogIn className="h-4 w-4" />
                Join Room
              </Button>
              <Button onClick={() => setCreateOpen(true)} size="sm">
                <Plus className="h-4 w-4" />
                New Room
              </Button>
            </div>
          </div>

          {/* Search */}
          {rooms.length > 0 && (
            <div className="relative mb-6 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search rooms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>
          )}

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10">
                <Sparkles className="h-7 w-7 text-violet-400" />
              </div>
              <h3 className="mb-1 text-base font-semibold text-white">
                {search ? 'No rooms match your search' : 'No rooms yet'}
              </h3>
              <p className="mb-6 text-sm text-gray-500">
                {search ? 'Try a different search term.' : 'Create a new room or join one with an invite code.'}
              </p>
              {!search && (
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setJoinOpen(true)} size="sm">
                    <LogIn className="h-4 w-4" /> Join Room
                  </Button>
                  <Button onClick={() => setCreateOpen(true)} size="sm">
                    <Plus className="h-4 w-4" /> Create Room
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((room: Room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onOpen={(r) => router.push(`/editor/${r.id}`)}
                  onDelete={handleDelete}
                  isOwner={room.ownerId === user?.id}
                />
              ))}
            </div>
          )}
        </div>

        <CreateRoomModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
        <JoinRoomModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} />
      </div>
    </AuthGuard>
  );
}
