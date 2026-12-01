import React, { useEffect, useState } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useVFSStore } from '../../stores/vfsStore';
import { MenuBar } from './MenuBar';
import { Dock } from './Dock';
import { Spotlight } from './Spotlight';
import { ControlCenter } from './ControlCenter';
import { WindowFrame } from './WindowFrame';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { ContextMenu } from './ContextMenu';
import { BootScreen } from './BootScreen';
import { useAuthStore } from '../../stores/authStore';
import { WelcomeModal } from '../auth/WelcomeModal';

// Existing & New Apps
import { XcodeApp } from '../apps/xcode/XcodeApp';
import { CodeStudioApp } from '../apps/codestudio/CodeStudioApp';
import { AIAssistantApp } from '../apps/ai/AIAssistantApp';
import { SimulatorApp } from '../apps/simulator/SimulatorApp';
import { TerminalApp } from '../apps/terminal/TerminalApp';
import { FinderApp } from '../apps/finder/FinderApp';
import { SettingsApp } from '../apps/settings/SettingsApp';
import { SafariApp } from '../apps/safari/SafariApp';
import { NotesApp } from '../apps/notes/NotesApp';
import { ActivityMonitorApp } from '../apps/activity/ActivityMonitorApp';
import { CalculatorApp } from '../apps/calculator/CalculatorApp';
import { MusicApp } from '../apps/music/MusicApp';
import { AppStoreApp } from '../apps/appstore/AppStoreApp';

// Desktop Icons
import { 
  Folder, 
  Hammer, 
  Code2, 
  Sparkles, 
  Smartphone, 
  Terminal, 
  Compass, 
  Maximize2, 
  X,
  FileText,
  Activity,
  Calculator,
  Music,
  ShoppingBag
} from 'lucide-react';
import { AppId } from '../../types/os';

const WALLPAPERS = [
  // 0: Nexora Nebula Prime (Midnight Navy with Sapphire Blue & Electric Violet aurora)
  `radial-gradient(circle at 18% 28%, rgba(52, 104, 245, 0.45) 0%, transparent 45%),
   radial-gradient(circle at 82% 72%, rgba(128, 87, 231, 0.45) 0%, transparent 50%),
   radial-gradient(circle at 50% 50%, rgba(23, 197, 232, 0.18) 0%, transparent 60%),
   linear-gradient(135deg, #080D1B 0%, #0F162B 50%, #171C2C 100%)`,
  // 1: Nexora Cyber Dawn (Deep Graphite with Cyan Accent & Electric Violet dusk)
  `radial-gradient(circle at 25% 75%, rgba(23, 197, 232, 0.35) 0%, transparent 45%),
   radial-gradient(circle at 75% 25%, rgba(128, 87, 231, 0.4) 0%, transparent 50%),
   radial-gradient(circle at 50% 60%, rgba(52, 104, 245, 0.3) 0%, transparent 55%),
   linear-gradient(135deg, #060913 0%, #171C2C 50%, #1B1530 100%)`,
  // 2: Nexora Violet Core (Deep Midnight with Radiant Electric Violet & Sapphire)
  `radial-gradient(circle at 75% 30%, rgba(128, 87, 231, 0.45) 0%, transparent 45%),
   radial-gradient(circle at 25% 70%, rgba(52, 104, 245, 0.4) 0%, transparent 50%),
   radial-gradient(circle at 50% 50%, rgba(23, 197, 232, 0.2) 0%, transparent 60%),
   linear-gradient(135deg, #080D1B 0%, #131428 50%, #1D1836 100%)`,
  // 3: Nexora Obsidian Matrix (Ultra Deep Navy with Cyan Accent glow)
  `radial-gradient(circle at 30% 30%, rgba(23, 197, 232, 0.3) 0%, transparent 50%),
   radial-gradient(circle at 70% 70%, rgba(52, 104, 245, 0.35) 0%, transparent 50%),
   radial-gradient(circle at 50% 30%, rgba(128, 87, 231, 0.25) 0%, transparent 60%),
   linear-gradient(135deg, #04070F 0%, #080D1B 50%, #0F172E 100%)`
];

export const Desktop: React.FC = () => {
  const { windows, openWindow, toggleFullscreen, isFullscreen } = useWindowStore();
  const { initialize, isInitialized } = useVFSStore();
  
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [showFullscreenBanner, setShowFullscreenBanner] = useState(true);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [wallpaperIndex, setWallpaperIndex] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const { initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
    if (!isInitialized) {
      initialize();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // One-click anywhere to enter full screen as requested
    const handleFirstUserClick = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      setShowFullscreenBanner(false);
    };

    window.addEventListener('click', handleFirstUserClick, { once: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('click', handleFirstUserClick);
    };
  }, [initialize, isInitialized, toggleFullscreen]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleCycleWallpaper = () => {
    setWallpaperIndex((prev) => (prev + 1) % WALLPAPERS.length);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 400);
  };

  const renderApp = (appId: AppId) => {
    switch (appId) {
      case 'xcode':
        return <XcodeApp />;
      case 'codestudio':
        return <CodeStudioApp />;
      case 'ai':
        return <AIAssistantApp />;
      case 'simulator':
        return <SimulatorApp />;
      case 'terminal':
        return <TerminalApp />;
      case 'finder':
        return <FinderApp />;
      case 'settings':
        return <SettingsApp />;
      case 'safari':
        return <SafariApp />;
      case 'notes':
        return <NotesApp />;
      case 'activity':
        return <ActivityMonitorApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'music':
        return <MusicApp />;
      case 'appstore':
        return <AppStoreApp />;
      default:
        return <FinderApp />;
    }
  };

  return (
    <div 
      onContextMenu={handleContextMenu}
      className="relative w-screen h-screen overflow-hidden select-none bg-[#080D1B]"
    >
      {/* Nexora OS Boot Sequence */}
      {isBooting && <BootScreen onComplete={() => setIsBooting(false)} />}

      {/* Google Authentication & Welcome Screen */}
      <WelcomeModal />

      {/* Dynamic Nexora OS Wallpaper */}
      <div 
        className={`absolute inset-0 bg-cover bg-center pointer-events-none transition-all duration-700 ${
          isRefreshing ? 'opacity-40 scale-102' : 'opacity-100 scale-100'
        }`}
        style={{
          backgroundImage: WALLPAPERS[wallpaperIndex]
        }}
      />

      {/* Top Nexora Menu Bar */}
      <MenuBar />

      {/* Desktop Icons (Clickable to open) */}
      <div className="absolute top-10 right-4 flex flex-col space-y-3 z-0">
        <button
          onDoubleClick={() => openWindow('xcode')}
          className="flex flex-col items-center w-20 p-1.5 rounded-xl hover:bg-white/10 text-white transition-all group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#3468F5] to-[#8057E7] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-white/20">
            <Hammer className="w-5 h-5 text-white" />
          </div>
          <span className="text-[10px] font-medium text-center mt-1 drop-shadow-md leading-tight text-[#F2F4FA]">
            Nexora X Studio
          </span>
        </button>

        <button
          onDoubleClick={() => openWindow('codestudio')}
          className="flex flex-col items-center w-20 p-1.5 rounded-xl hover:bg-white/10 text-white transition-all group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#17C5E8] to-[#3468F5] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-white/20">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-[10px] font-medium text-center mt-1 drop-shadow-md leading-tight text-[#F2F4FA]">
            Nexora Studio
          </span>
        </button>

        <button
          onDoubleClick={() => openWindow('simulator')}
          className="flex flex-col items-center w-20 p-1.5 rounded-xl hover:bg-white/10 text-white transition-all group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#171C2C] to-[#252C42] border border-white/20 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Smartphone className="w-5 h-5 text-white" />
          </div>
          <span className="text-[10px] font-medium text-center mt-1 drop-shadow-md leading-tight text-[#F2F4FA]">
            Nexora Simulator
          </span>
        </button>

        <button
          onDoubleClick={() => openWindow('safari')}
          className="flex flex-col items-center w-20 p-1.5 rounded-xl hover:bg-white/10 text-white transition-all group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#3468F5] via-[#17C5E8] to-[#8057E7] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-white/20">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <span className="text-[10px] font-medium text-center mt-1 drop-shadow-md leading-tight text-[#F2F4FA]">
            Nexora Browser
          </span>
        </button>

        <button
          onDoubleClick={() => openWindow('notes')}
          className="flex flex-col items-center w-20 p-1.5 rounded-xl hover:bg-white/10 text-white transition-all group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-white/20">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <span className="text-[10px] font-medium text-center mt-1 drop-shadow-md leading-tight text-[#F2F4FA]">
            Nexora Notes
          </span>
        </button>
      </div>

      {/* Floating Fullscreen Prompt Banner on Entry */}
      {showFullscreenBanner && !isFullscreen && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-[99990] bg-[#0c1022]/95 backdrop-blur-2xl border border-[#232d4b] rounded-2xl shadow-2xl px-4 py-2.5 flex items-center space-x-3 text-xs text-white animate-in fade-in slide-in-from-top-4">
          <div className="p-1.5 rounded-lg bg-gradient-to-r from-[#3468F5] to-[#8057E7] text-white">
            <Maximize2 className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-white">Nexora OS To‘liq Ekran Tajribasi</div>
            <div className="text-[11px] text-zinc-400">Dasturlash qulayligi uchun to‘liq ekranga o‘ting (yoki F11 bosing)</div>
          </div>
          <button
            onClick={() => {
              toggleFullscreen();
              setShowFullscreenBanner(false);
            }}
            className="py-1 px-3 rounded-lg bg-gradient-to-r from-[#3468F5] to-[#8057E7] hover:opacity-95 font-semibold text-xs text-white shadow-md shadow-blue-500/20"
          >
            To‘liq Ekran ⛶
          </button>
          <button
            onClick={() => setShowFullscreenBanner(false)}
            className="p-1 rounded text-zinc-500 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Open Windows Container (full height, no wasted bottom space) */}
      <div className="absolute inset-0 pt-7 pb-0 pointer-events-none">
        {windows.map((win) => (
          <div key={win.id} className="pointer-events-auto">
            <WindowFrame window={win}>
              <ErrorBoundary fallbackTitle={win.title}>
                {renderApp(win.appId)}
              </ErrorBoundary>
            </WindowFrame>
          </div>
        ))}
      </div>

      {/* Desktop Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onCycleWallpaper={handleCycleWallpaper}
          onRefresh={handleRefresh}
        />
      )}

      {/* Nexora Search, Control Center & Welcome Modals */}
      <Spotlight />
      <ControlCenter />
      <WelcomeModal />

      {/* Nexora Auto-Hiding Dock */}
      <Dock />
    </div>
  );
};
