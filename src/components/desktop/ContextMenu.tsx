import React, { useState, useEffect, useRef } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useVFSStore } from '../../stores/vfsStore';
import { 
  LayoutGrid, 
  ArrowUpDown, 
  RotateCw, 
  Undo2, 
  Plus, 
  Monitor, 
  Palette, 
  Terminal, 
  Code2, 
  Hammer, 
  Maximize2, 
  ChevronRight, 
  Folder, 
  FileCode, 
  FileText, 
  Cpu,
  Check
} from 'lucide-react';

export interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onCycleWallpaper?: () => void;
  onRefresh?: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  onClose,
  onCycleWallpaper,
  onRefresh
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const { openWindow, toggleFullscreen } = useWindowStore();
  const { createDirectory, createFile } = useVFSStore();

  const [activeSubmenu, setActiveSubmenu] = useState<'view' | 'sort' | 'new' | null>(null);
  const [iconSize, setIconSize] = useState<'medium' | 'large' | 'small'>('medium');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'type'>('name');

  // Adjust coordinates if menu would render off-screen
  const adjustedX = Math.min(x, window.innerWidth - 260);
  const adjustedY = Math.min(y, window.innerHeight - 380);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleCreateFolder = async () => {
    try {
      await createDirectory(`/Desktop/New Folder ${Date.now().toString().slice(-4)}`);
    } catch {}
    onClose();
  };

  const handleCreateSwiftFile = async () => {
    try {
      const fileName = `View_${Date.now().toString().slice(-4)}.swift`;
      await createFile(
        `/Desktop/${fileName}`,
        `import SwiftUI\n\nstruct NewComponentView: View {\n    var body: some View {\n        Text("Hello from Desktop!")\n    }\n}\n`
      );
      openWindow('xcode');
    } catch {}
    onClose();
  };

  const handleCreatePythonFile = async () => {
    try {
      const fileName = `script_${Date.now().toString().slice(-4)}.py`;
      await createFile(
        `/Desktop/${fileName}`,
        `# Python Script for Nexora OS\nprint("Hello from Nexora OS!")\n`
      );
      openWindow('codestudio');
    } catch {}
    onClose();
  };

  const handleCreateTextFile = async () => {
    try {
      const fileName = `notes_${Date.now().toString().slice(-4)}.txt`;
      await createFile(`/Desktop/${fileName}`, `Nexora OS Developer Notes\n`);
    } catch {}
    onClose();
  };

  return (
    <div
      ref={menuRef}
      style={{ left: `${adjustedX}px`, top: `${adjustedY}px` }}
      className="fixed z-[999999] w-64 bg-[#171C2C]/95 backdrop-blur-2xl border border-[#232D4B] rounded-2xl shadow-2xl p-1.5 text-xs text-white select-none animate-in fade-in zoom-in-95 duration-100 font-sans shadow-black/80"
    >
      {/* 1. View Menu */}
      <div
        onMouseEnter={() => setActiveSubmenu('view')}
        className="relative group px-3 py-1.5 rounded-lg flex items-center justify-between hover:bg-white/10 cursor-pointer transition-colors"
      >
        <div className="flex items-center space-x-2.5">
          <LayoutGrid className="w-4 h-4 text-zinc-300" />
          <span>View</span>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />

        {activeSubmenu === 'view' && (
          <div className="absolute left-[98%] top-0 w-48 bg-[#171C2C]/95 backdrop-blur-2xl border border-[#232D4B] rounded-xl shadow-2xl p-1.5 space-y-1">
            <button
              onClick={() => { setIconSize('large'); onClose(); }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between"
            >
              <span>Large icons</span>
              {iconSize === 'large' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>
            <button
              onClick={() => { setIconSize('medium'); onClose(); }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between"
            >
              <span>Medium icons</span>
              {iconSize === 'medium' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>
            <button
              onClick={() => { setIconSize('small'); onClose(); }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between"
            >
              <span>Small icons</span>
              {iconSize === 'small' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>
            <div className="h-px bg-white/10 my-1" />
            <button
              onClick={onClose}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between text-zinc-300"
            >
              <span>Auto arrange icons</span>
              <Check className="w-3.5 h-3.5 text-blue-400" />
            </button>
          </div>
        )}
      </div>

      {/* 2. Sort by Menu */}
      <div
        onMouseEnter={() => setActiveSubmenu('sort')}
        className="relative group px-3 py-1.5 rounded-lg flex items-center justify-between hover:bg-white/10 cursor-pointer transition-colors"
      >
        <div className="flex items-center space-x-2.5">
          <ArrowUpDown className="w-4 h-4 text-zinc-300" />
          <span>Sort by</span>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />

        {activeSubmenu === 'sort' && (
          <div className="absolute left-[98%] top-0 w-44 bg-[#171C2C]/95 backdrop-blur-2xl border border-[#232D4B] rounded-xl shadow-2xl p-1.5 space-y-1">
            <button
              onClick={() => { setSortBy('name'); onClose(); }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between"
            >
              <span>Name</span>
              {sortBy === 'name' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>
            <button
              onClick={() => { setSortBy('date'); onClose(); }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between"
            >
              <span>Date modified</span>
              {sortBy === 'date' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>
            <button
              onClick={() => { setSortBy('type'); onClose(); }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center justify-between"
            >
              <span>Item type</span>
              {sortBy === 'type' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>
          </div>
        )}
      </div>

      {/* 3. Refresh */}
      <button
        onClick={() => {
          onRefresh?.();
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center space-x-2.5 hover:bg-white/10 text-left transition-colors"
      >
        <RotateCw className="w-4 h-4 text-zinc-300" />
        <span>Refresh</span>
      </button>

      <div className="h-px bg-white/10 my-1" />

      {/* 4. Undo */}
      <button
        onClick={onClose}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center justify-between hover:bg-white/10 text-left transition-colors text-zinc-400 hover:text-zinc-200"
      >
        <div className="flex items-center space-x-2.5">
          <Undo2 className="w-4 h-4 text-zinc-400" />
          <span>Undo</span>
        </div>
        <span className="text-[10px] font-mono text-zinc-500">Ctrl+Z</span>
      </button>

      {/* 5. New Menu */}
      <div
        onMouseEnter={() => setActiveSubmenu('new')}
        className="relative group px-3 py-1.5 rounded-lg flex items-center justify-between hover:bg-white/10 cursor-pointer transition-colors"
      >
        <div className="flex items-center space-x-2.5">
          <Plus className="w-4 h-4 text-zinc-300" />
          <span>New</span>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />

        {activeSubmenu === 'new' && (
          <div className="absolute left-[98%] top-0 w-48 bg-[#171C2C]/95 backdrop-blur-2xl border border-[#232D4B] rounded-xl shadow-2xl p-1.5 space-y-1">
            <button
              onClick={handleCreateFolder}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center space-x-2"
            >
              <Folder className="w-4 h-4 text-amber-400" />
              <span>Folder</span>
            </button>
            <button
              onClick={handleCreateSwiftFile}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center space-x-2"
            >
              <FileCode className="w-4 h-4 text-orange-400" />
              <span>Swift File (.swift)</span>
            </button>
            <button
              onClick={handleCreatePythonFile}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center space-x-2"
            >
              <FileCode className="w-4 h-4 text-blue-400" />
              <span>Python Script (.py)</span>
            </button>
            <button
              onClick={handleCreateTextFile}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white/10 flex items-center space-x-2"
            >
              <FileText className="w-4 h-4 text-zinc-400" />
              <span>Text Document (.txt)</span>
            </button>
          </div>
        )}
      </div>

      <div className="h-px bg-white/10 my-1" />

      {/* 6. Display Settings */}
      <button
        onClick={() => {
          openWindow('settings');
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center space-x-2.5 hover:bg-white/10 text-left transition-colors"
      >
        <Monitor className="w-4 h-4 text-sky-400" />
        <span>Display settings</span>
      </button>

      {/* 7. Personalise (Wallpapers) */}
      <button
        onClick={() => {
          onCycleWallpaper?.();
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center space-x-2.5 hover:bg-white/10 text-left transition-colors"
      >
        <Palette className="w-4 h-4 text-pink-400" />
        <span>Personalise Wallpaper</span>
      </button>

      <div className="h-px bg-white/10 my-1" />

      {/* 8. Nexora Toolchain Info */}
      <div className="px-3 py-1 text-[10px] text-[#9CA6BD] flex items-center space-x-2 font-mono">
        <Cpu className="w-3.5 h-3.5 text-[#17C5E8]" />
        <span>Nexora Kernel & Unified Toolchain</span>
      </div>

      {/* 9. Open in Terminal */}
      <button
        onClick={() => {
          openWindow('terminal');
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center space-x-2.5 hover:bg-white/10 text-left transition-colors"
      >
        <Terminal className="w-4 h-4 text-emerald-400" />
        <span>Open in Nexora Terminal</span>
      </button>

      {/* 10. Open in Nexora X Studio */}
      <button
        onClick={() => {
          openWindow('xcode');
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center space-x-2.5 hover:bg-white/10 text-left transition-colors"
      >
        <Hammer className="w-4 h-4 text-[#3468F5]" />
        <span>Open in Nexora X Studio</span>
      </button>

      {/* 11. Open with Nexora Studio */}
      <button
        onClick={() => {
          openWindow('codestudio');
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center space-x-2.5 hover:bg-white/10 text-left transition-colors"
      >
        <Code2 className="w-4 h-4 text-[#17C5E8]" />
        <span>Open with Nexora Studio</span>
      </button>

      <div className="h-px bg-white/10 my-1" />

      {/* 12. Fullscreen Toggle */}
      <button
        onClick={() => {
          toggleFullscreen();
          onClose();
        }}
        onMouseEnter={() => setActiveSubmenu(null)}
        className="w-full px-3 py-1.5 rounded-lg flex items-center justify-between hover:bg-white/10 text-left transition-colors"
      >
        <div className="flex items-center space-x-2.5">
          <Maximize2 className="w-4 h-4 text-zinc-300" />
          <span>Full screen mode</span>
        </div>
        <span className="text-[10px] font-mono text-zinc-500">F11</span>
      </button>
    </div>
  );
};
