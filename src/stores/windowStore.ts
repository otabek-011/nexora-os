import { create } from 'zustand';
import { AppId, WindowInstance } from '../types/os';

interface WindowState {
  windows: WindowInstance[];
  activeWindowId: string | null;
  focusedAppId: AppId | null;
  dockApps: AppId[];
  isSpotlightOpen: boolean;
  isControlCenterOpen: boolean;
  isFullscreen: boolean;

  // Actions
  openWindow: (appId: AppId, customTitle?: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  tileWindow: (id: string, side: 'left' | 'right' | 'full' | 'center') => void;
  focusWindow: (id: string) => void;
  updateWindowBounds: (id: string, bounds: { x?: number; y?: number; width?: number; height?: number }) => void;
  toggleSpotlight: (open?: boolean) => void;
  toggleControlCenter: (open?: boolean) => void;
  toggleFullscreen: () => void;
}

export const APP_DEFAULT_CONFIG: Record<AppId, { title: string; width: number; height: number; minWidth: number; minHeight: number }> = {
  xcode: { title: 'Nexora X Studio — SwiftPulse', width: 1180, height: 760, minWidth: 800, minHeight: 500 },
  codestudio: { title: 'Nexora Studio — Projects', width: 1100, height: 720, minWidth: 700, minHeight: 450 },
  ai: { title: 'Nexora AI — Developer Assistant', width: 880, height: 640, minWidth: 500, minHeight: 400 },
  simulator: { title: 'Nexora Simulator — iOS & Device Host', width: 380, height: 700, minWidth: 320, minHeight: 520 },
  terminal: { title: 'Nexora Terminal — zsh & cloud shell', width: 780, height: 500, minWidth: 450, minHeight: 300 },
  finder: { title: 'Nexora Files', width: 860, height: 540, minWidth: 550, minHeight: 350 },
  settings: { title: 'Nexora Settings', width: 820, height: 580, minWidth: 600, minHeight: 400 },
  safari: { title: 'Nexora Browser', width: 1060, height: 720, minWidth: 600, minHeight: 400 },
  notes: { title: 'Nexora Notes — Developer Journal', width: 840, height: 540, minWidth: 500, minHeight: 350 },
  activity: { title: 'Nexora Activity Monitor — System Resources', width: 860, height: 560, minWidth: 600, minHeight: 380 },
  calculator: { title: 'Nexora Calculator', width: 340, height: 490, minWidth: 320, minHeight: 460 },
  music: { title: 'Nexora Music — Developer Lo-Fi & Focus', width: 760, height: 500, minWidth: 500, minHeight: 360 },
  appstore: { title: 'Nexora App Store — Extensions & Toolchains', width: 940, height: 620, minWidth: 650, minHeight: 420 }
};

export const useWindowStore = create<WindowState>((set, get) => ({
  windows: [
    // Open Nexora X Studio by default on initial boot
    {
      id: 'win_xcode_default',
      appId: 'xcode',
      title: 'Nexora X Studio — SwiftPulse',
      x: 60,
      y: 35,
      width: Math.min(1180, typeof window !== 'undefined' ? window.innerWidth - 70 : 1180),
      height: Math.min(760, typeof window !== 'undefined' ? window.innerHeight - 50 : 760),
      zIndex: 10,
      isMinimized: false,
      isMaximized: false
    }
  ],
  activeWindowId: 'win_xcode_default',
  focusedAppId: 'xcode',
  dockApps: ['finder', 'xcode', 'codestudio', 'simulator', 'safari', 'ai', 'terminal', 'notes', 'activity', 'calculator', 'music', 'appstore', 'settings'],
  isSpotlightOpen: false,
  isControlCenterOpen: false,
  isFullscreen: false,

  openWindow: (appId: AppId, customTitle?: string) => {
    const existing = get().windows.find((w) => w.appId === appId && !w.isMinimized);
    const existingMinimized = get().windows.find((w) => w.appId === appId && w.isMinimized);

    if (existing) {
      get().focusWindow(existing.id);
      return;
    }

    if (existingMinimized) {
      set((state) => ({
        windows: state.windows.map((w) =>
          w.id === existingMinimized.id ? { ...w, isMinimized: false } : w
        )
      }));
      get().focusWindow(existingMinimized.id);
      return;
    }

    const config = APP_DEFAULT_CONFIG[appId];
    const topZIndex = get().windows.reduce((max, w) => Math.max(max, w.zIndex), 0) + 1;

    const count = get().windows.length;
    const offsetX = 50 + (count % 8) * 30;
    const offsetY = 40 + (count % 8) * 25;

    const winWidth = Math.min(config.width, window.innerWidth - 60);
    const winHeight = Math.min(config.height, window.innerHeight - 90);

    const newWindow: WindowInstance = {
      id: `win_${appId}_${Date.now()}`,
      appId,
      title: customTitle || config.title,
      x: offsetX,
      y: offsetY,
      width: winWidth,
      height: winHeight,
      zIndex: topZIndex,
      isMinimized: false,
      isMaximized: false
    };

    set((state) => ({
      windows: [...state.windows, newWindow],
      activeWindowId: newWindow.id,
      focusedAppId: appId
    }));
  },

  closeWindow: (id: string) => {
    set((state) => {
      const remaining = state.windows.filter((w) => w.id !== id);
      const nextActive = remaining.length > 0 ? remaining[remaining.length - 1] : null;
      return {
        windows: remaining,
        activeWindowId: nextActive ? nextActive.id : null,
        focusedAppId: nextActive ? nextActive.appId : null
      };
    });
  },

  minimizeWindow: (id: string) => {
    set((state) => {
      const updated = state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: true } : w
      );
      const remainingVisible = updated.filter((w) => !w.isMinimized);
      const nextActive = remainingVisible.length > 0 ? remainingVisible[remainingVisible.length - 1] : null;
      return {
        windows: updated,
        activeWindowId: nextActive ? nextActive.id : null,
        focusedAppId: nextActive ? nextActive.appId : null
      };
    });
  },

  maximizeWindow: (id: string) => {
    set((state) => ({
      windows: state.windows.map((w) => {
        if (w.id !== id) return w;
        if (w.isMaximized) {
          // Restore
          return {
            ...w,
            isMaximized: false,
            x: w.prevBounds?.x ?? 70,
            y: w.prevBounds?.y ?? 40,
            width: w.prevBounds?.width ?? 950,
            height: w.prevBounds?.height ?? 620
          };
        } else {
          // Maximize to full desktop viewport (dock auto-hides so window uses full height)
          return {
            ...w,
            isMaximized: true,
            prevBounds: { x: w.x, y: w.y, width: w.width, height: w.height },
            x: 0,
            y: 28, // Below top MenuBar
            width: window.innerWidth,
            height: window.innerHeight - 30
          };
        }
      })
    }));
  },

  tileWindow: (id: string, side: 'left' | 'right' | 'full' | 'center') => {
    const screenW = window.innerWidth;
    const screenH = window.innerHeight - 30; // below top bar down to bottom edge with auto-hide dock

    set((state) => ({
      windows: state.windows.map((w) => {
        if (w.id !== id) return w;
        const prev = w.prevBounds || { x: w.x, y: w.y, width: w.width, height: w.height };

        if (side === 'left') {
          return {
            ...w,
            isMaximized: false,
            prevBounds: prev,
            x: 0,
            y: 28,
            width: Math.floor(screenW / 2),
            height: screenH
          };
        } else if (side === 'right') {
          return {
            ...w,
            isMaximized: false,
            prevBounds: prev,
            x: Math.floor(screenW / 2),
            y: 28,
            width: Math.ceil(screenW / 2),
            height: screenH
          };
        } else if (side === 'full') {
          return {
            ...w,
            isMaximized: true,
            prevBounds: prev,
            x: 0,
            y: 28,
            width: screenW,
            height: screenH
          };
        } else {
          // Center
          const targetW = Math.min(1080, screenW - 60);
          const targetH = Math.min(700, screenH - 20);
          return {
            ...w,
            isMaximized: false,
            x: Math.floor((screenW - targetW) / 2),
            y: Math.floor(28 + (screenH - targetH) / 2),
            width: targetW,
            height: targetH
          };
        }
      })
    }));
  },

  focusWindow: (id: string) => {
    const target = get().windows.find((w) => w.id === id);
    if (!target) return;

    const topZIndex = get().windows.reduce((max, w) => Math.max(max, w.zIndex), 0) + 1;

    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, zIndex: topZIndex, isMinimized: false } : w
      ),
      activeWindowId: id,
      focusedAppId: target.appId
    }));
  },

  updateWindowBounds: (id: string, bounds: { x?: number; y?: number; width?: number; height?: number }) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, ...bounds } : w
      )
    }));
  },

  toggleSpotlight: (open?: boolean) => {
    set((state) => ({
      isSpotlightOpen: open !== undefined ? open : !state.isSpotlightOpen
    }));
  },

  toggleControlCenter: (open?: boolean) => {
    set((state) => ({
      isControlCenterOpen: open !== undefined ? open : !state.isControlCenterOpen
    }));
  },

  toggleFullscreen: () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      set({ isFullscreen: true });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      set({ isFullscreen: false });
    }
  }
}));
