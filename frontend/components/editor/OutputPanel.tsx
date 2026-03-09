'use client';
import { useEditorStore } from '@/stores/editor.store';
import { X, Terminal, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function OutputPanel() {
  const { executionResult, setExecutionResult } = useEditorStore();

  if (!executionResult) return null;

  const { stdout, stderr, exitCode, executionTime } = executionResult;
  const isError = exitCode !== 0;

  return (
    <div className="absolute bottom-0 left-0 z-20 w-full border-t border-white/10 bg-gray-900/95 shadow-2xl backdrop-blur-xl transition-all animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 border-r border-white/10 pr-3">
            <Terminal className="h-4 w-4 text-violet-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Output</span>
          </div>

          <div className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-tight">
            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-gray-500" />
              <span className="text-gray-400">{executionTime}ms</span>
            </div>
            <div className="flex items-center gap-1">
              {isError ? (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                  <span className="text-red-400">Exit Code: {exitCode}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                  <span className="text-green-400">Success</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => setExecutionResult(null)}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-white/10 hover:text-white transition-all"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-60 overflow-y-auto p-4 font-mono text-sm leading-relaxed scrollbar-thin scrollbar-thumb-white/10">
        {stdout && (
          <pre className="whitespace-pre-wrap text-gray-200">{stdout}</pre>
        )}
        {stderr && (
          <pre className={isError ? "mt-2 whitespace-pre-wrap text-red-400" : "mt-2 whitespace-pre-wrap text-gray-400 italic"}>
            {stderr}
          </pre>
        )}
        {!stdout && !stderr && (
          <span className="text-gray-600 italic">No output produced.</span>
        )}
      </div>
    </div>
  );
}
