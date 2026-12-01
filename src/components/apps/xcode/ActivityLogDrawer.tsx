import React, { useEffect } from 'react';
import { useProjectStore, ActivityLog } from '../../../stores/projectStore';
import { Activity, X, Clock, GitCommit, FileText, CheckCircle, Trash2, FolderPlus, RotateCcw } from 'lucide-react';

export const ActivityLogDrawer: React.FC = () => {
  const {
    isActivityDrawerOpen,
    setActivityDrawerOpen,
    activeProject,
    activityLogs,
    loadActivityLogs
  } = useProjectStore();

  useEffect(() => {
    if (isActivityDrawerOpen && activeProject) {
      loadActivityLogs(activeProject.id);
    }
  }, [isActivityDrawerOpen, activeProject?.id]);

  if (!isActivityDrawerOpen || !activeProject) return null;

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'project_created':
        return { label: 'Project Created', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: <FolderPlus className="w-3.5 h-3.5" /> };
      case 'file_created':
        return { label: 'File Added', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <FileText className="w-3.5 h-3.5" /> };
      case 'file_saved':
        return { label: 'File Auto-Saved', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: <GitCommit className="w-3.5 h-3.5" /> };
      case 'file_deleted':
        return { label: 'File Removed', color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: <Trash2 className="w-3.5 h-3.5" /> };
      case 'revision_restored':
        return { label: 'Revision Restored', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: <RotateCcw className="w-3.5 h-3.5" /> };
      default:
        return { label: action, color: 'bg-zinc-700 text-zinc-300 border-zinc-600', icon: <Activity className="w-3.5 h-3.5" /> };
    }
  };

  return (
    <div className="absolute inset-y-0 right-0 w-[420px] bg-[#0c1022] border-l border-[#232d4b] shadow-2xl z-40 flex flex-col text-white font-sans animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="h-12 px-4 bg-[#080d1b] border-b border-[#1f2845] flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-purple-400" />
          <span className="font-bold text-xs">Project Activity Timeline</span>
        </div>
        <button
          onClick={() => setActivityDrawerOpen(false)}
          className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Timeline List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activityLogs.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs">No activity logged yet.</div>
        ) : (
          activityLogs.map((log) => {
            const badge = getActionBadge(log.action);
            const timeStr = new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateStr = new Date(log.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' });

            return (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-[#171C2C]/70 border border-[#232d4b] space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border flex items-center space-x-1 ${badge.color}`}>
                    {badge.icon}
                    <span>{badge.label}</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {dateStr} {timeStr}
                  </span>
                </div>

                {log.metadata && (
                  <div className="text-[11px] text-zinc-300 font-mono bg-black/30 p-2 rounded-lg border border-white/5 truncate">
                    {log.metadata.filePath || log.metadata.name || JSON.stringify(log.metadata)}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
