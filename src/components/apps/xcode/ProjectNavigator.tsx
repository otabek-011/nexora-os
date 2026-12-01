import React, { useState } from 'react';
import { useProjectStore, ProjectFile } from '../../../stores/projectStore';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { 
  Folder, 
  FolderPlus, 
  FilePlus, 
  FileCode, 
  FileText, 
  ChevronRight, 
  ChevronDown, 
  Search,
  Hammer,
  Trash2,
  Package
} from 'lucide-react';

export const ProjectNavigator: React.FC = () => {
  const {
    activeProject,
    activeFilePath,
    openTab,
    createFile,
    deleteFile,
    renameFile
  } = useProjectStore();

  const { openFile: openVFSFile } = useXcodeStore();
  const { nodes } = useVFSStore();

  const [search, setSearch] = useState('');
  const [collapsedDirs, setCollapsedDirs] = useState<Record<string, boolean>>({});

  const toggleDir = (path: string) => {
    setCollapsedDirs((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleCreateSwiftFile = async () => {
    const fileName = prompt('Enter Swift file name (e.g. SettingsView.swift):', 'SettingsView.swift');
    if (!fileName) return;

    const cleanName = fileName.endsWith('.swift') ? fileName : `${fileName}.swift`;
    const fullPath = `/${cleanName}`;
    const structName = cleanName.replace('.swift', '');

    const templateContent = `//
//  ${cleanName}
//  ${activeProject?.name || 'Project'}
//
//  Created in Nexora X Studio.
//

import SwiftUI

struct ${structName}: View {
    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: "sparkles")
                .font(.system(size: 40))
                .foregroundStyle(.blue)
            Text("${structName}")
                .font(.title2.bold())
            Text("Created with Nexora X Studio")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}

#Preview {
    ${structName}()
}
`;
    await createFile(fullPath, 'file', templateContent);
  };

  const handleCreateFolder = async () => {
    const folderName = prompt('Enter Folder name:', 'Views');
    if (!folderName) return;
    const fullPath = `/${folderName}`;
    await createFile(fullPath, 'directory', '');
  };

  const handleDelete = async (filePath: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete "${filePath}"?`)) {
      await deleteFile(filePath);
    }
  };

  // Files from activeProject
  const projectFiles = activeProject?.files || [];

  const filteredFiles = search.trim()
    ? projectFiles.filter((f) => f.file_name.toLowerCase().includes(search.toLowerCase()))
    : projectFiles;

  return (
    <div className="w-64 h-full bg-[#181a21] border-r border-[#2a2e3d] flex flex-col text-xs text-zinc-300 select-none shrink-0 font-sans">
      {/* Navigator Header */}
      <div className="p-2 border-b border-[#2a2e3d] flex items-center justify-between text-zinc-400">
        <span className="font-semibold text-[10px] tracking-wider uppercase text-zinc-500">
          Project Navigator
        </span>
        <div className="flex items-center space-x-1">
          <button
            onClick={handleCreateSwiftFile}
            className="p-1 hover:bg-white/10 rounded hover:text-white"
            title="New Swift File (+)"
          >
            <FilePlus className="w-3.5 h-3.5 text-blue-400" />
          </button>
          <button
            onClick={handleCreateFolder}
            className="p-1 hover:bg-white/10 rounded hover:text-white"
            title="New Folder / Group"
          >
            <FolderPlus className="w-3.5 h-3.5 text-amber-400" />
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-2 border-b border-[#2a2e3d]">
        <div className="flex items-center bg-[#121318] border border-white/5 rounded px-2 py-1">
          <Search className="w-3 h-3 text-zinc-500 mr-1.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter files..."
            className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-zinc-600 font-mono"
          />
        </div>
      </div>

      {/* Project Root Header */}
      <div className="px-3 py-2 border-b border-white/5 flex items-center space-x-2 bg-[#14151b] font-semibold text-white">
        <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[9px] font-bold">
          <Hammer className="w-2.5 h-2.5 text-white" />
        </div>
        <span className="truncate">{activeProject?.name || 'SwiftPulse'}</span>
        <span className="text-[9px] font-mono text-zinc-500 uppercase ml-auto">
          {activeProject?.type || 'swiftui'}
        </span>
      </div>

      {/* Files Tree */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {filteredFiles.length === 0 ? (
          <div className="text-center py-6 text-zinc-600 text-xs">No files in project</div>
        ) : (
          filteredFiles.map((file) => {
            const isDir = file.file_type === 'directory';
            const isActive = activeFilePath === file.file_path;

            return (
              <div
                key={file.id || file.file_path}
                onClick={() => {
                  if (!isDir) {
                    openTab(file.file_path);
                    openVFSFile(file.file_path);
                  }
                }}
                className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  {isDir ? (
                    <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : file.file_name.endsWith('.swift') ? (
                    <div className="w-3.5 h-3.5 rounded bg-orange-500 flex items-center justify-center text-[7px] font-bold text-white shrink-0">
                      S
                    </div>
                  ) : file.file_name.includes('Package') ? (
                    <Package className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  )}
                  <span className="truncate text-xs">{file.file_name}</span>
                </div>

                {!isDir && (
                  <button
                    onClick={(e) => handleDelete(file.file_path, e)}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 p-0.5 rounded"
                    title="Delete File"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Status */}
      <div className="p-2 border-t border-[#2a2e3d] text-[10px] text-zinc-500 font-mono flex items-center justify-between bg-[#121318]">
        <span>PostgreSQL Storage</span>
        <span className="text-emerald-400">Connected</span>
      </div>
    </div>
  );
};
