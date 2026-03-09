'use client';
import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { roomsService } from '@/services/rooms.service';
import { useRoomStore } from '@/stores/room.store';
import toast from 'react-hot-toast';

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'rust', 'go',
  'java', 'cpp', 'c', 'csharp', 'php', 'ruby', 'swift',
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateRoomModal({ isOpen, onClose }: Props) {
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const { addRoom } = useRoomStore();

  const handleCreate = async () => {
    if (!name.trim()) { toast.error('Room name is required'); return; }
    setLoading(true);
    try {
      const room = await roomsService.create({ name: name.trim(), language });
      addRoom(room);
      toast.success(`Room "${room.name}" created!`);
      setName('');
      setLanguage('javascript');
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a new room">
      <div className="flex flex-col gap-4">
        <Input
          label="Room name"
          placeholder="My awesome project..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          autoFocus
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-all focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l} className="bg-gray-900">
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleCreate} isLoading={loading}>Create Room</Button>
        </div>
      </div>
    </Modal>
  );
}
