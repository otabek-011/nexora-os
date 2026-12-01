import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WindowInstance } from '../../types/os';
import { useWindowStore } from '../../stores/windowStore';
import { SplitSquareVertical, Maximize2, Minimize2, MoveHorizontal } from 'lucide-react';

interface WindowFrameProps {
  window: WindowInstance;
  children: React.ReactNode;
  headerControls?: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ window: win, children, headerControls }) => {
  const { 
    focusWindow, 
    closeWindow, 
    minimizeWindow, 
    maximizeWindow, 
    tileWindow, 
    updateWindowBounds, 
    activeWindowId 
  } = useWindowStore();
  
  const isFocused = activeWindowId === win.id;

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [showSnapMenu, setShowSnapMenu] = useState(false);
  const snapMenuTimerRef = useRef<any>(null);

  const dragStartRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number }>({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const resizeStartRef = useRef<{ startX: number; startY: number; initialWidth: number; initialHeight: number }>({ startX: 0, startY: 0, initialWidth: 0, initialHeight: 0 });

  const handleMouseDownHeader = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('select') || target.closest('.no-drag')) {
      return;
    }
    if (win.isMaximized) return;
    focusWindow(win.id);
    setIsDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: win.x,
      initialY: win.y
    };
  };

  const handleMouseDownResize = (e: React.MouseEvent) => {
    if (win.isMaximized) return;
    e.stopPropagation();
    focusWindow(win.id);
    setIsResizing(true);
    resizeStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialWidth: win.width,
      initialHeight: win.height
    };
  };

  useEffect(() => {
    let rafId: number | null = null;
    let pendingBounds: { x?: number; y?: number; width?: number; height?: number } | null = null;

    const flushBounds = () => {
      if (pendingBounds) {
        updateWindowBounds(win.id, pendingBounds);
        pendingBounds = null;
      }
      rafId = null;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.startX;
        const dy = e.clientY - dragStartRef.current.startY;
        const newX = Math.max(0, dragStartRef.current.initialX + dx);
        const newY = Math.max(28, dragStartRef.current.initialY + dy); // Below menu bar
        pendingBounds = { x: newX, y: newY };
        if (!rafId) {
          rafId = requestAnimationFrame(flushBounds);
        }
      } else if (isResizing) {
        const dx = e.clientX - resizeStartRef.current.startX;
        const dy = e.clientY - resizeStartRef.current.startY;
        const newWidth = Math.max(380, resizeStartRef.current.initialWidth + dx);
        const newHeight = Math.max(280, resizeStartRef.current.initialHeight + dy);
        pendingBounds = { width: newWidth, height: newHeight };
        if (!rafId) {
          rafId = requestAnimationFrame(flushBounds);
        }
      }
    };

    const handleMouseUp = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        flushBounds();
      }
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, win.id, updateWindowBounds]);

  if (win.isMinimized) {
    return null;
  }

  return (
    <>
      {/* Global Drag/Resize Barrier to prevent mouse capture loss over iframes & Monaco */}
      {(isDragging || isResizing) && (
        <div 
          className={`fixed inset-0 z-[99999] select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-se-resize'
          }`} 
        />
      )}

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onMouseDown={() => focusWindow(win.id)}
        style={{
          left: `${win.x}px`,
          top: `${Math.max(28, win.y)}px`,
          width: `${win.width}px`,
          height: `${win.height}px`,
          zIndex: win.zIndex
        }}
        className={`fixed flex flex-col rounded-2xl overflow-hidden bg-[#0c101e]/95 backdrop-blur-3xl border border-[#1f2742] ${
          isDragging || isResizing 
            ? 'transition-none select-none' 
            : 'transition-[box-shadow,border-color,opacity] duration-150'
        } ${
          isFocused 
            ? 'shadow-[0_25px_60px_-15px_rgba(4,7,16,0.9),0_0_0_1px_rgba(52,104,245,0.3)] ring-1 ring-blue-500/20' 
            : 'shadow-[0_15px_35px_-10px_rgba(4,7,16,0.7),0_0_0_1px_rgba(255,255,255,0.06)] opacity-95'
        }`}
      >
      {/* Nexora Window Title Bar */}
      <div
        onMouseDown={handleMouseDownHeader}
        onDoubleClick={() => maximizeWindow(win.id)}
        className="h-10 px-3 bg-[#0e1326]/90 border-b border-[#1f2742] flex items-center justify-between select-none cursor-default shrink-0 relative"
      >
        {/* Nexora Geometric Window Controls */}
        <div 
          onMouseDown={(e) => e.stopPropagation()}
          className="flex items-center space-x-2 w-24 group z-20 no-drag cursor-default"
        >
          {/* Close (Nexora Coral Diamond) */}
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }}
            className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-rose-500 to-red-600 border border-red-400/40 flex items-center justify-center text-white/80 hover:text-white transition-all hover:scale-110 active:scale-90 cursor-pointer shadow-[0_0_8px_rgba(239,68,68,0.4)]"
            title="Close Window (⌘W)"
          >
            <span className="opacity-0 group-hover:opacity-100 text-[10px] font-bold leading-none mb-0.5">×</span>
          </button>

          {/* Minimize (Nexora Amber Capsule) */}
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }}
            className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 border border-amber-300/40 flex items-center justify-center text-white/80 hover:text-white transition-all hover:scale-110 active:scale-90 cursor-pointer shadow-[0_0_8px_rgba(245,158,11,0.4)]"
            title="Minimize Window (⌘M)"
          >
            <span className="opacity-0 group-hover:opacity-100 text-[10px] font-bold leading-none mb-1">−</span>
          </button>

          {/* Maximize / Tile (Nexora Sapphire-Cyan Hex) */}
          <div 
            className="relative"
            onMouseEnter={() => {
              snapMenuTimerRef.current = setTimeout(() => setShowSnapMenu(true), 350);
            }}
            onMouseLeave={() => {
              clearTimeout(snapMenuTimerRef.current);
              setShowSnapMenu(false);
            }}
          >
            <button
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); maximizeWindow(win.id); }}
              className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 border border-cyan-300/40 flex items-center justify-center text-white/80 hover:text-white transition-all hover:scale-110 active:scale-90 cursor-pointer shadow-[0_0_8px_rgba(23,197,232,0.4)]"
              title="Full Screen / Tile (Double click to zoom)"
            >
              <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold leading-none">⤢</span>
            </button>

            {/* macOS Sequoia Window Tiling Popover */}
            {showSnapMenu && (
              <div 
                className="absolute top-6 left-0 w-44 bg-zinc-900/95 backdrop-blur-2xl border border-white/20 rounded-xl shadow-2xl p-1.5 z-50 text-[11px] text-white space-y-1 animate-in fade-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-[10px] uppercase font-semibold text-zinc-500 px-2 py-0.5">Move & Resize</div>
                <button
                  onClick={() => { tileWindow(win.id, 'left'); setShowSnapMenu(false); }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
                >
                  <SplitSquareVertical className="w-3.5 h-3.5 rotate-180 text-blue-400" />
                  <span>Tile Left (50%)</span>
                </button>
                <button
                  onClick={() => { tileWindow(win.id, 'right'); setShowSnapMenu(false); }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
                >
                  <SplitSquareVertical className="w-3.5 h-3.5 text-blue-400" />
                  <span>Tile Right (50%)</span>
                </button>
                <button
                  onClick={() => { tileWindow(win.id, 'full'); setShowSnapMenu(false); }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Fill Screen</span>
                </button>
                <button
                  onClick={() => { tileWindow(win.id, 'center'); setShowSnapMenu(false); }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
                >
                  <MoveHorizontal className="w-3.5 h-3.5 text-purple-400" />
                  <span>Center Window</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center Title or Custom Controls */}
        <div className="flex-1 text-center font-medium text-xs text-white/90 truncate px-2 flex items-center justify-center space-x-1.5">
          <img src="/branding/nexora-icon-16.png" alt="Nexora" className="w-3.5 h-3.5 rounded-sm object-contain opacity-80" />
          <span className="truncate">{headerControls || win.title}</span>
        </div>

        {/* Right Balance Area */}
        <div className="w-24 flex justify-end items-center">
          {/* Symmetrical placeholder */}
        </div>
      </div>

      {/* Window Body */}
      <div className={`flex-1 relative overflow-hidden flex flex-col bg-zinc-950 ${isDragging || isResizing ? 'pointer-events-none select-none' : ''}`}>
        {children}
      </div>

      {/* Resize Handle (bottom-right) */}
      {!win.isMaximized && (
        <div
          onMouseDown={handleMouseDownResize}
          className="absolute bottom-0 right-0 w-5 h-5 cursor-se-resize z-50 flex items-end justify-end p-1 hover:opacity-100 opacity-40 transition-opacity"
        >
          <svg className="w-2.5 h-2.5 text-white/50" viewBox="0 0 6 6">
            <path d="M6 6L6 2L2 6Z" fill="currentColor" />
          </svg>
        </div>
      )}
    </motion.div>
    </>
  );
};
