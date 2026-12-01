import { create } from 'zustand';
import { ApplePlatform, PreviewMode, XcodeScheme } from '../types/xcode';

interface XcodeState {
  activeProjectPath: string;
  activeFilePath: string;
  openTabs: string[];
  previewMode: PreviewMode;
  previewDevice: string;
  previewOrientation: 'portrait' | 'landscape';
  previewColorScheme: 'light' | 'dark';
  isNavigatorOpen: boolean;
  isInspectorOpen: boolean;
  isLibraryOpen: boolean;
  isConsoleOpen: boolean;
  activeScheme: string;
  activeConfiguration: 'Debug' | 'Release';
  schemes: XcodeScheme[];
  selectedViewElement: string | null;

  // Actions
  setActiveProject: (projectPath: string) => void;
  openFile: (filePath: string) => void;
  closeTab: (filePath: string) => void;
  setPreviewMode: (mode: PreviewMode) => void;
  setPreviewDevice: (device: string) => void;
  togglePreviewOrientation: () => void;
  togglePreviewColorScheme: () => void;
  toggleNavigator: (open?: boolean) => void;
  toggleInspector: (open?: boolean) => void;
  toggleLibrary: (open?: boolean) => void;
  toggleConsole: (open?: boolean) => void;
  setActiveScheme: (scheme: string) => void;
  setActiveConfiguration: (config: 'Debug' | 'Release') => void;
  setSelectedViewElement: (elementId: string | null) => void;
}

export const useXcodeStore = create<XcodeState>((set, get) => ({
  activeProjectPath: '/Developer/Projects/SwiftPulse',
  activeFilePath: '/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift',
  openTabs: [
    '/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift',
    '/Developer/Projects/SwiftPulse/SwiftPulse/SwiftPulseApp.swift',
    '/Developer/Projects/SwiftPulse/SwiftPulse/WorkoutModel.swift'
  ],
  previewMode: 'browser',
  previewDevice: 'iPhone 16 Pro',
  previewOrientation: 'portrait',
  previewColorScheme: 'dark',
  isNavigatorOpen: true,
  isInspectorOpen: true,
  isLibraryOpen: false,
  isConsoleOpen: false,
  activeScheme: 'SwiftPulse',
  activeConfiguration: 'Debug',
  schemes: [
    { name: 'SwiftPulse', target: 'SwiftPulse', configuration: 'Debug' },
    { name: 'SwiftPulse (Release)', target: 'SwiftPulse', configuration: 'Release' },
    { name: 'CoreNetwork', target: 'CoreNetwork', configuration: 'Debug' }
  ],
  selectedViewElement: 'VStack_Header',

  setActiveProject: (projectPath: string) => {
    set({ activeProjectPath: projectPath });
  },

  openFile: (filePath: string) => {
    set((state) => {
      const openTabs = state.openTabs.includes(filePath)
        ? state.openTabs
        : [...state.openTabs, filePath];
      return {
        activeFilePath: filePath,
        openTabs
      };
    });
  },

  closeTab: (filePath: string) => {
    set((state) => {
      const openTabs = state.openTabs.filter((t) => t !== filePath);
      let activeFilePath = state.activeFilePath;
      if (state.activeFilePath === filePath) {
        activeFilePath = openTabs.length > 0 ? openTabs[openTabs.length - 1] : '';
      }
      return {
        openTabs,
        activeFilePath
      };
    });
  },

  setPreviewMode: (mode: PreviewMode) => set({ previewMode: mode }),
  setPreviewDevice: (device: string) => set({ previewDevice: device }),
  togglePreviewOrientation: () =>
    set((state) => ({
      previewOrientation: state.previewOrientation === 'portrait' ? 'landscape' : 'portrait'
    })),
  togglePreviewColorScheme: () =>
    set((state) => ({
      previewColorScheme: state.previewColorScheme === 'light' ? 'dark' : 'light'
    })),
  toggleNavigator: (open) =>
    set((state) => ({ isNavigatorOpen: open !== undefined ? open : !state.isNavigatorOpen })),
  toggleInspector: (open) =>
    set((state) => ({ isInspectorOpen: open !== undefined ? open : !state.isInspectorOpen })),
  toggleLibrary: (open) =>
    set((state) => ({ isLibraryOpen: open !== undefined ? open : !state.isLibraryOpen })),
  toggleConsole: (open) =>
    set((state) => ({ isConsoleOpen: open !== undefined ? open : !state.isConsoleOpen })),
  setActiveScheme: (scheme) => set({ activeScheme: scheme }),
  setActiveConfiguration: (config) => set({ activeConfiguration: config }),
  setSelectedViewElement: (elementId) => set({ selectedViewElement: elementId })
}));
