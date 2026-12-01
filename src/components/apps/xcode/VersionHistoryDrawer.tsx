import React, { useEffect, useState } from 'react';
import { useProjectStore, FileRevision } from '../../../stores/projectStore';
import { History, RotateCcw, X, Clock, User, Check, GitCommit, FileText } from 'lucide-react';

export const VersionHistoryDrawer: React.FC = () => {
  const {
    isHistoryDrawerOpen,
    setHistoryDrawerOpen,
    activeProject,
    activeFilePath,
    fileRevisions,
    loadFileRevisions,
    restoreRevision
  } = useProjectStore();

  const [selectedRev, setSelectedRev] = useState<FileRevision | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  const activeFile = activeProject?.files?.find((f) => f.file_path === activeFilePath);

  useEffect(() => {
    if (isHistoryDrawerOpen && activeFile) {
      loadFileRevisions(activeFile.id);
    }
  }, [isHistoryDrawerOpen, activeFile?.id]);

  useEffect(() => {
    if (fileRevisions.length > 0 && !selectedRev) {
      setSelectedRev(fileRevisions[0]);
    }
  }, [fileRevisions]);

  if (!isHistoryDrawerOpen || !activeFile) return null;

  const handleRestore = async (revId: string) => {
    if (!confirm('Are you sure you want to restore this revision? It will create a new rollback revision.')) return;
    setIsRestoring(true);
    try {
      await restoreRevision(activeFile.id, revId);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="absolute inset-y-0 right-0 w-[520px] bg-[#0c1022] border-l border-[#232d4b] shadow-2xl z-40 flex flex-col text-white font-sans animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="h-12 px-4 bg-[#080d1b] border-b border-[#1f2845] flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-cyan-400" />
          <span className="font-bold text-xs">Version History — {activeFile.file_name}</span>
        </div>
        <button
          onClick={() => setHistoryDrawerOpen(false)}
          className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Revision List Sidebar */}
        <div className="w-52 border-r border-[#1f2845] overflow-y-auto p-2 space-y-1 shrink-0 bg-[#080d1b]/50">
          <div className="text-[10px] font-semibold text-[#9CA6BD] uppercase tracking-wider px-2 py-1">
            Revisions ({fileRevisions.length})
          </div>

          {fileRevisions.length === 0 ? (
            <div className="text-center py-8 text-zinc-500 text-xs">No revisions saved yet.</div>
          ) : (
            fileRevisions.map((rev) => {
              const isSelected = selectedRev?.id === rev.id;
              const dateStr = new Date(rev.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div
                  key={rev.id}
                  onClick={() => setSelectedRev(rev)}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#3468F5]/20 border-[#3468F5] text-white shadow-sm'
                      : 'bg-[#171C2C]/50 border-transparent hover:bg-white/5 text-zinc-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold text-xs">
                    <span className="flex items-center space-x-1">
                      <GitCommit className="w-3 h-3 text-cyan-400" />
                      <span>Rev #{rev.revision_number}</span>
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">{dateStr}</span>
                  </div>
                  <div className="text-[10px] text-[#9CA6BD] truncate mt-1">
                    {rev.summary || 'Auto-saved'}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Revision Content Preview & Restore */}
        <div className="flex-1 flex flex-col bg-[#14151a] overflow-hidden">
          {selectedRev ? (
            <>
              {/* Revision Info Bar */}
              <div className="p-3 bg-[#171C2C]/60 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="space-y-0.5">
                  <div className="font-semibold text-xs text-white">Revision #{selectedRev.revision_number}</div>
                  <div className="text-[10px] text-zinc-400 font-mono">
                    {new Date(selectedRev.created_at).toLocaleString()}
                  </div>
                </div>

                <button
                  onClick={() => handleRestore(selectedRev.id)}
                  disabled={isRestoring}
                  className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center space-x-1 shadow-md shadow-emerald-600/30 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isRestoring ? 'Restoring...' : 'Restore Version'}</span>
                </button>
              </div>

              {/* Code Content */}
              <div className="flex-1 p-3 overflow-y-auto font-mono text-[11px] leading-relaxed select-text bg-[#0e111a] text-zinc-200 whitespace-pre">
                {selectedRev.content}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-zinc-500 text-xs">
              Select a revision on the left to preview content.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
