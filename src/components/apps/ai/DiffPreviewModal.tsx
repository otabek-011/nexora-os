import React from 'react';
import { useAIStore } from '../../../stores/aiStore';
import { Check, X, FileDiff, ArrowRight } from 'lucide-react';

export const DiffPreviewModal: React.FC = () => {
  const { pendingDiff, acceptDiff, rejectDiff } = useAIStore();

  if (!pendingDiff) return null;

  const originalLines = pendingDiff.originalContent.split('\n');
  const newLines = pendingDiff.newContent.split('\n');

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
      <div className="w-[820px] max-h-[85vh] bg-zinc-900 border border-white/20 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-xs text-white">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-zinc-800/80">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-purple-600/30 text-purple-300 border border-purple-500/30">
              <FileDiff className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-sm text-white">Review AI Proposed Changes</div>
              <div className="text-[11px] text-zinc-400 font-mono">{pendingDiff.filePath}</div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={rejectDiff}
              className="py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium flex items-center space-x-1 border border-white/10"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reject</span>
            </button>
            <button
              onClick={acceptDiff}
              className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center space-x-1 shadow-lg shadow-emerald-600/30"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Accept & Apply to Project</span>
            </button>
          </div>
        </div>

        {/* Explanation Banner */}
        <div className="px-4 py-2 bg-purple-950/30 border-b border-purple-500/20 text-purple-200 text-[11px]">
          {pendingDiff.explanation}
        </div>

        {/* Diff Comparison Body */}
        <div className="flex-1 overflow-auto grid grid-cols-2 divide-x divide-white/10 font-mono text-[11px] bg-black/60">
          {/* Original View */}
          <div className="p-3 overflow-x-auto">
            <div className="text-[10px] uppercase font-bold text-red-400 pb-2 mb-2 border-b border-white/5">
              Current File Version
            </div>
            {originalLines.map((line, idx) => (
              <div key={idx} className="leading-5 text-zinc-400 hover:bg-red-950/20 px-1 rounded flex">
                <span className="w-6 text-zinc-600 select-none text-right mr-3">{idx + 1}</span>
                <span className="whitespace-pre">{line}</span>
              </div>
            ))}
          </div>

          {/* Proposed View */}
          <div className="p-3 overflow-x-auto bg-emerald-950/10">
            <div className="text-[10px] uppercase font-bold text-emerald-400 pb-2 mb-2 border-b border-white/5 flex items-center space-x-1">
              <span>Proposed by AI</span>
              <ArrowRight className="w-3 h-3 text-emerald-400" />
            </div>
            {newLines.map((line, idx) => (
              <div key={idx} className="leading-5 text-emerald-200 hover:bg-emerald-950/30 px-1 rounded flex">
                <span className="w-6 text-emerald-600 select-none text-right mr-3">{idx + 1}</span>
                <span className="whitespace-pre">{line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
