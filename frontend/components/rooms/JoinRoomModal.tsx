'use client';
import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { roomsService } from '@/services/rooms.service';
import { useRoomStore } from '@/stores/room.store';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function JoinRoomModal({ isOpen, onClose }: Props) {
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { addRoom } = useRoomStore();

  const handleJoin = async () => {
    if (!inviteCode.trim()) { toast.error('Please enter an invite code'); return; }
    setLoading(true);
    try {
      const room = await roomsService.join({ inviteCode: inviteCode.trim() });
      addRoom(room);
      toast.success(`Joined "${room.name}"!`);
      setInviteCode('');
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Invalid invite code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Join a room">
      <div className="flex flex-col gap-4">
        <Input
          label="Invite code"
          placeholder="Enter the 8-character invite code..."
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
          autoFocus
        />
        <p className="text-xs text-gray-500">
          Ask the room owner for their invite code to collaborate.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleJoin} isLoading={loading}>Join Room</Button>
        </div>
      </div>
    </Modal>
  );
}
