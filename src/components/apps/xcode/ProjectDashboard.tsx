import React, { useEffect, useState } from 'react';
import { useProjectStore, Project } from '../../../stores/projectStore';
import { 
  Plus, 
  Folder, 
  Trash2, 
  Search, 
  Download, 
  Copy, 
  Edit3, 
  RotateCcw, 
  HardDrive, 
  Smartphone, 
  Terminal, 
  Package, 
  Laptop, 
  FileCode,
  Calendar,
  Layers,
  ChevronRight,
  X
} from 'lucide-react';

export const ProjectDashboard: React.FC = () => {
  const {
    projects,
    trashProjects,
    loadProjects,
    loadTrash,
    openProject,
    createProject,
    renameProject,
    duplicateProject,
    deleteProject,
    restoreProject,
    permanentDeleteProject,
    exportProjectZip,
    isNewProjectModalOpen,
    setNewProjectModalOpen,
    isTrashModalOpen,
    setTrashModalOpen,
    searchQuery,
    setSearchQuery
  } = useProjectStore();

  const [newProjName, setNewProjName] = useState('');
  const [newProjType, setNewProjType] = useState('swiftui');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadProjects();
    loadTrash();
  }, [loadProjects, loadTrash]);

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStorageBytes = projects.reduce((acc, p) => acc + (Number(p.storage_bytes) || 0), 0);
  const formattedStorage = totalStorageBytes > 1024 * 1024
    ? `${(totalStorageBytes / (1024 * 1024)).toFixed(1)} MB`
    : `${(totalStorageBytes / 1024).toFixed(1)} KB`;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim() || isCreating) return;
    setIsCreating(true);
    try {
      await createProject(newProjName.trim(), newProjType);
      setNewProjName('');
      setNewProjectModalOpen(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleStartRename = (p: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingId(p.id);
    setRenameValue(p.name);
  };

  const handleSaveRename = async (projectId: string) => {
    if (renameValue.trim()) {
      await renameProject(projectId, renameValue.trim());
    }
    setRenamingId(null);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'swift':
        return <Terminal className="w-5 h-5 text-orange-400" />;
      case 'package':
        return <Package className="w-5 h-5 text-emerald-400" />;
      case 'macos':
        return <Laptop className="w-5 h-5 text-cyan-400" />;
      case 'empty':
        return <FileCode className="w-5 h-5 text-zinc-400" />;
      case 'swiftui':
      default:
        return <Smartphone className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#0c1022] text-white select-none overflow-hidden font-sans">
      {/* Top Header Bar */}
      <div className="h-14 px-6 bg-[#080d1b] border-b border-[#1f2845] flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#3468F5] to-[#8057E7] flex items-center justify-center shadow-md">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide">Nexora X Studio — Projects</h1>
            <p className="text-[10px] text-[#9CA6BD]">PostgreSQL Persistent Storage • Isolated Workspace</p>
          </div>
        </div>

        {/* Center Search */}
        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-[#171C2C] border border-[#232d4b] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#3468F5]"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-[11px] text-[#9CA6BD] bg-[#171C2C] px-3 py-1.5 rounded-xl border border-[#232d4b]">
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            <span>Usage: {formattedStorage}</span>
          </div>

          <button
            onClick={() => setTrashModalOpen(true)}
            className="p-2 rounded-xl bg-[#171C2C] hover:bg-[#20273d] border border-[#232d4b] text-zinc-300 hover:text-white transition-colors relative"
            title="Trash / Deleted Projects"
          >
            <Trash2 className="w-4 h-4" />
            {trashProjects.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                {trashProjects.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setNewProjectModalOpen(true)}
            className="py-1.5 px-3.5 rounded-xl bg-gradient-to-r from-[#3468F5] to-[#8057E7] hover:opacity-90 font-semibold text-xs text-white flex items-center space-x-1.5 shadow-md shadow-[#3468F5]/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-[#9CA6BD] font-medium px-1">
            <span>YOUR PROJECTS ({filteredProjects.length})</span>
            <span>Click any project to open in IDE</span>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="text-center py-20 bg-[#171C2C]/40 border border-dashed border-[#232d4b] rounded-3xl space-y-3">
              <Folder className="w-12 h-12 text-[#9CA6BD]/40 mx-auto" />
              <div className="text-sm font-semibold text-white">No projects found</div>
              <p className="text-xs text-[#9CA6BD] max-w-sm mx-auto">
                {searchQuery ? 'No projects match your search.' : 'Create a new SwiftUI, Swift or Package project to start building.'}
              </p>
              <button
                onClick={() => setNewProjectModalOpen(true)}
                className="py-2 px-4 rounded-xl bg-[#3468F5] text-white text-xs font-semibold hover:bg-blue-600"
              >
                Create Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((p) => {
                const isRenaming = renamingId === p.id;
                const formattedDate = new Date(p.updated_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div
                    key={p.id}
                    onClick={() => !isRenaming && openProject(p.id)}
                    className="p-4 rounded-2xl bg-[#171C2C]/70 hover:bg-[#1a2034] border border-[#232d4b] hover:border-[#3468F5]/50 transition-all shadow-lg hover:shadow-xl group cursor-pointer flex flex-col justify-between space-y-4"
                  >
                    {/* Top Row */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
                          {getTypeIcon(p.type)}
                        </div>

                        <div className="truncate">
                          {isRenaming ? (
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(p.id)}
                              onBlur={() => handleSaveRename(p.id)}
                              autoFocus
                              className="bg-black/60 border border-blue-500 rounded px-2 py-0.5 text-xs text-white"
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <h3 className="font-bold text-sm text-white group-hover:text-[#17C5E8] transition-colors truncate">
                              {p.name}
                            </h3>
                          )}
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/5 text-[#9CA6BD]">
                            {p.type}
                          </span>
                        </div>
                      </div>

                      <div className="text-[10px] text-zinc-500 font-mono">
                        {p.file_count || 0} files
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center justify-between text-[11px] text-[#9CA6BD] pt-2 border-t border-white/5">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3 text-zinc-500" />
                        <span>{formattedDate}</span>
                      </div>

                      {/* Action Icons */}
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleStartRename(p, e)}
                          className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
                          title="Rename"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateProject(p.id);
                          }}
                          className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            exportProjectZip(p.id);
                          }}
                          className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
                          title="Export ZIP"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteProject(p.id);
                          }}
                          className="p-1.5 hover:bg-red-500/20 rounded text-zinc-400 hover:text-red-400"
                          title="Move to Trash"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Create New Project */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0c1022] border border-[#232d4b] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#1f2845]">
              <h3 className="font-bold text-sm text-white">Create New Project</h3>
              <button
                onClick={() => setNewProjectModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Project Name</label>
                <input
                  type="text"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="e.g. HealthTracker, CoreNetworking"
                  required
                  autoFocus
                  className="w-full bg-[#171C2C] border border-[#232d4b] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#3468F5]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-300">Project Template</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'swiftui', name: 'SwiftUI iOS App', desc: 'iOS 18 with Live Preview', icon: <Smartphone className="w-4 h-4 text-blue-400" /> },
                    { id: 'swift', name: 'Swift CLI Project', desc: 'Executable tool with main.swift', icon: <Terminal className="w-4 h-4 text-orange-400" /> },
                    { id: 'package', name: 'Swift Package', desc: 'Library with Package.swift', icon: <Package className="w-4 h-4 text-emerald-400" /> },
                    { id: 'macos', name: 'macOS App', desc: 'Desktop native application', icon: <Laptop className="w-4 h-4 text-cyan-400" /> }
                  ].map((tpl) => (
                    <div
                      key={tpl.id}
                      onClick={() => setNewProjType(tpl.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        newProjType === tpl.id
                          ? 'bg-[#3468F5]/20 border-[#3468F5] text-white shadow-md'
                          : 'bg-[#171C2C] border-[#232d4b] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2 font-semibold">
                        {tpl.icon}
                        <span className="truncate">{tpl.name}</span>
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-1">{tpl.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newProjName.trim() || isCreating}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#3468F5] to-[#8057E7] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40"
                >
                  {isCreating ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Trash / Soft-deleted Projects */}
      {isTrashModalOpen && (
        <div className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0c1022] border border-[#232d4b] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#1f2845]">
              <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                <Trash2 className="w-4 h-4 text-red-400" />
                <span>Trash ({trashProjects.length})</span>
              </h3>
              <button
                onClick={() => setTrashModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {trashProjects.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-xs">
                Trash is empty.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-2">
                {trashProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#171C2C] border border-[#232d4b] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-xs text-white">{p.name}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">Deleted: {new Date(p.deleted_at!).toLocaleDateString()}</div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => restoreProject(p.id)}
                        className="py-1 px-3 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-xs font-semibold flex items-center space-x-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Permanently delete "${p.name}"? This cannot be undone.`)) {
                            permanentDeleteProject(p.id);
                          }
                        }}
                        className="py-1 px-3 rounded-lg bg-red-600/30 hover:bg-red-600/50 text-red-300 text-xs font-semibold"
                      >
                        Delete Forever
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
