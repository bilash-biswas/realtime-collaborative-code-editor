'use client';
import { useState, useEffect } from 'react';
import { History, RotateCcw, X, Clock } from 'lucide-react';
import { documentsService } from '@/services/documents.service';
import { DocumentVersion } from '@/models/document.model';
import { useEditorStore } from '@/stores/editor.store';
import { format } from 'date-fns';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

interface Props {
  roomId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function VersionHistoryPanel({ roomId, isOpen, onClose }: Props) {
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const { setContent } = useEditorStore();

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    documentsService
      .getVersions(roomId)
      .then(setVersions)
      .catch(() => toast.error('Failed to load versions'))
      .finally(() => setLoading(false));
  }, [isOpen, roomId]);

  const handleRestore = async (version: DocumentVersion) => {
    setRestoring(version.id);
    try {
      const doc = await documentsService.restoreVersion(roomId, version.id);
      setContent(doc.content);
      toast.success('Version restored!');
      onClose();
    } catch {
      toast.error('Failed to restore version');
    } finally {
      setRestoring(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-0 z-30 flex h-full w-72 flex-col border-l border-white/10 bg-gray-950/95 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-semibold text-white">Version History</span>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-gray-500 hover:bg-white/10 hover:text-white transition-all">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {loading && (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
          </div>
        )}
        {!loading && versions.length === 0 && (
          <div className="py-8 text-center text-xs text-gray-500">
            No snapshots yet.<br />Snapshots are saved every 30 seconds of activity.
          </div>
        )}
        {!loading && versions.map((v, i) => (
          <div
            key={v.id}
            className="mb-2 rounded-xl border border-white/5 bg-white/3 p-3 transition-all hover:border-white/10 hover:bg-white/5"
          >
            <div className="mb-2 flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-gray-500" />
              <span className="text-xs text-gray-400">
                {(() => {
                  try {
                    const date = new Date(v.savedAt);
                    return isNaN(date.getTime()) ? 'Invalid Date' : format(date, 'MMM d, HH:mm:ss');
                  } catch {
                    return 'Invalid Date';
                  }
                })()}
              </span>
              {i === 0 && (
                <span className="ml-auto rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-400">Latest</span>
              )}
            </div>
            <div className="mb-2 rounded-lg bg-black/30 p-2 font-mono text-[10px] text-gray-500 line-clamp-2">
              {v.content?.slice(0, 80) || '(empty)'}…
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleRestore(v)}
              isLoading={restoring === v.id}
              className="w-full"
            >
              <RotateCcw className="h-3 w-3" />
              Restore
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
