import React, { useState } from 'react';
import { useVFSStore } from '../../../stores/vfsStore';
import { useWindowStore } from '../../../stores/windowStore';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { useIdeStore } from '../../../stores/ideStore';
import { 
  Folder, 
  FileCode, 
  FileText, 
  ChevronRight, 
  ChevronLeft, 
  Search, 
  LayoutGrid, 
  List, 
  FolderPlus, 
  Trash2,
  Hammer,
  Code2
} from 'lucide-react';
import { VFSNode } from '../../../types/vfs';

export const FinderApp: React.FC = () => {
  const { nodes, createFile, createDirectory, deleteNode } = useVFSStore();
  const { openWindow } = useWindowStore();
  const { openFile: openInXcode } = useXcodeStore();
  const { openFile: openInCodeStudio } = useIdeStore();

  const [currentPath, setCurrentPath] = useState('/Developer/Projects');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // List directory nodes
  const children = Object.values(nodes).filter((n) => {
    const parent = n.path.substring(0, n.path.lastIndexOf('/')) || '/';
    return parent === currentPath;
  }).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  const handleOpenNode = (node: VFSNode) => {
    if (node.type === 'directory') {
      setCurrentPath(node.path);
    } else {
      if (node.name.endsWith('.swift') || node.path.includes('SwiftPulse')) {
        openInXcode(node.path);
        openWindow('xcode');
      } else {
        openInCodeStudio(node.path);
        openWindow('codestudio');
      }
    }
  };

  const handleBack = () => {
    if (currentPath !== '/') {
      const parent = currentPath.substring(0, currentPath.lastIndexOf('/')) || '/';
      setCurrentPath(parent);
    }
  };

  const handleCreateFolder = async () => {
    const name = prompt('New Folder name:', 'NewFolder');
    if (!name) return;
    const full = currentPath === '/' ? `/${name}` : `${currentPath}/${name}`;
    await createDirectory(full);
  };

  return (
    <div className="flex-1 h-full flex bg-[#1e1e1e] text-white text-xs select-none overflow-hidden">
      {/* Finder Sidebar */}
      <div className="w-48 bg-[#181818] border-r border-[#2b2b2b] p-3 flex flex-col justify-between shrink-0">
        <div className="space-y-4">
          <div>
            <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 px-2">Favorites</div>
            <div className="space-y-0.5">
              {[
                { name: 'Developer', path: '/Developer' },
                { name: 'Projects', path: '/Developer/Projects' },
                { name: 'SwiftPulse (iOS)', path: '/Developer/Projects/SwiftPulse' },
                { name: 'CoreNetwork', path: '/Developer/Projects/CoreNetwork' },
                { name: 'Home (~)', path: '/Users/developer' }
              ].map((fav) => (
                <button
                  key={fav.path}
                  onClick={() => setCurrentPath(fav.path)}
                  className={`w-full text-left px-2 py-1.5 rounded flex items-center space-x-2 transition-colors ${
                    currentPath === fav.path ? 'bg-blue-600 text-white font-medium' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Folder className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="truncate">{fav.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Storage Info */}
        <div className="p-2 bg-black/30 rounded-lg border border-white/5 text-[10px] text-zinc-400">
          <div>VFS: IndexedDB Persistent</div>
          <div className="text-zinc-500 mt-0.5">Unified System Storage</div>
        </div>
      </div>

      {/* Main Browser View */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navigation Toolbar */}
        <div className="h-10 px-3 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleBack}
              disabled={currentPath === '/'}
              className="p-1 rounded hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="w-4 h-4 text-zinc-300" />
            </button>
            <span className="font-semibold text-zinc-200 text-xs font-mono">{currentPath}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button onClick={handleCreateFolder} className="p-1 hover:bg-white/10 rounded text-zinc-300" title="New Folder">
              <FolderPlus className="w-4 h-4" />
            </button>

            <div className="flex bg-black/40 rounded p-0.5 border border-white/10">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded ${viewMode === 'grid' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded ${viewMode === 'list' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Contents */}
        <div className="flex-1 overflow-y-auto p-4">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-5 gap-4">
              {children.map((node) => {
                const isSelected = selectedNode === node.path;
                const isSwift = node.name.endsWith('.swift');

                return (
                  <div
                    key={node.path}
                    onClick={() => setSelectedNode(node.path)}
                    onDoubleClick={() => handleOpenNode(node)}
                    className={`flex flex-col items-center p-3 rounded-xl cursor-pointer transition-all ${
                      isSelected ? 'bg-blue-600/30 border border-blue-500' : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {node.type === 'directory' ? (
                      <Folder className="w-12 h-12 text-blue-400 fill-blue-500/20" />
                    ) : isSwift ? (
                      <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center text-lg font-bold shadow-md">
                        S
                      </div>
                    ) : (
                      <FileCode className="w-12 h-12 text-zinc-400" />
                    )}
                    <span className="text-center text-xs mt-2 truncate w-full px-1">{node.name}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1">
              {children.map((node) => (
                <div
                  key={node.path}
                  onClick={() => setSelectedNode(node.path)}
                  onDoubleClick={() => handleOpenNode(node)}
                  className={`flex items-center justify-between py-1.5 px-3 rounded cursor-pointer ${
                    selectedNode === node.path ? 'bg-blue-600 text-white' : 'hover:bg-white/5 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {node.type === 'directory' ? (
                      <Folder className="w-4 h-4 text-blue-400" />
                    ) : (
                      <FileCode className="w-4 h-4 text-zinc-400" />
                    )}
                    <span className="font-medium">{node.name}</span>
                  </div>
                  <span className="text-zinc-500 text-[10px]">{node.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
