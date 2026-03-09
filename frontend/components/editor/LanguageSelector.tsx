'use client';
import { ChevronDown } from 'lucide-react';
import { useEditorStore } from '@/stores/editor.store';
import { socketService } from '@/services/socket.service';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'rust', label: 'Rust' },
  { value: 'go', label: 'Go' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'sql', label: 'SQL' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'shell', label: 'Shell' },
];

interface Props {
  roomId: string;
}

export default function LanguageSelector({ roomId }: Props) {
  const { language, setLanguage } = useEditorStore();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    setLanguage(lang);
    socketService.sendLanguageChange({ roomId, language: lang });
  };

  return (
    <div className="relative flex items-center">
      <select
        value={language}
        onChange={handleChange}
        className="appearance-none rounded-lg border border-white/10 bg-white/5 py-1.5 pl-3 pr-7 text-xs text-gray-300 outline-none transition-all hover:bg-white/8 focus:border-violet-500/50"
      >
        {LANGUAGES.map((l) => (
          <option key={l.value} value={l.value} className="bg-gray-900">
            {l.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-gray-500" />
    </div>
  );
}
