import { create } from 'zustand';
import { EditorTab, GitStatusItem, IdeBottomPanelTab, IdeSidebarTab, ProblemDiagnostic } from '../types/ide';

interface IdeState {
  activeSidebarTab: IdeSidebarTab;
  isSidebarOpen: boolean;
  activeBottomTab: IdeBottomPanelTab;
  isBottomOpen: boolean;
  activeFilePath: string;
  openTabs: string[];
  searchQuery: string;
  terminalHistory: string[];
  outputLogs: string[];
  problems: ProblemDiagnostic[];
  gitStaged: string[];
  gitUnstaged: string[];

  // Actions
  setActiveSidebarTab: (tab: IdeSidebarTab) => void;
  toggleSidebar: (open?: boolean) => void;
  setActiveBottomTab: (tab: IdeBottomPanelTab) => void;
  toggleBottom: (open?: boolean) => void;
  openFile: (filePath: string) => void;
  closeTab: (filePath: string) => void;
  setSearchQuery: (query: string) => void;
  addTerminalOutput: (line: string) => void;
  addOutputLog: (line: string) => void;
  clearTerminal: () => void;
  stageFile: (filePath: string) => void;
  unstageFile: (filePath: string) => void;
  commitChanges: (message: string) => void;
}

export const useIdeStore = create<IdeState>((set, get) => ({
  activeSidebarTab: 'explorer',
  isSidebarOpen: true,
  activeBottomTab: 'terminal',
  isBottomOpen: true,
  activeFilePath: '/Developer/Projects/DataScience/analysis.py',
  openTabs: [
    '/Developer/Projects/DataScience/analysis.py',
    '/Developer/Projects/WebDashboard/app.ts',
    '/Users/developer/README.md'
  ],
  searchQuery: '',
  terminalHistory: [
    'Last login: ' + new Date().toLocaleString() + ' on ttys001',
    'macOS Developer Edition [Version 15.1 Sequoia]',
    'Type "help" for available commands (swift, python, node, git, ai, etc.)',
    'developer@MacBook-Pro ~ % '
  ],
  outputLogs: [
    '[Info] Language server client initialized.',
    '[Info] Python WebAssembly (Pyodide) runtime ready for in-browser execution.',
    '[Info] JavaScript/TypeScript V8 isolated sandbox ready.'
  ],
  problems: [
    {
      id: 'prob-1',
      filePath: '/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift',
      line: 42,
      column: 12,
      severity: 'info',
      message: "State variable 'selectedTab' was never mutated; consider converting to let or using with TabView.",
      source: 'SourceKit-LSP'
    }
  ],
  gitStaged: [],
  gitUnstaged: [
    '/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift'
  ],

  setActiveSidebarTab: (tab) => {
    if (get().activeSidebarTab === tab && get().isSidebarOpen) {
      set({ isSidebarOpen: false });
    } else {
      set({ activeSidebarTab: tab, isSidebarOpen: true });
    }
  },

  toggleSidebar: (open) =>
    set((state) => ({ isSidebarOpen: open !== undefined ? open : !state.isSidebarOpen })),

  setActiveBottomTab: (tab) => {
    if (get().activeBottomTab === tab && get().isBottomOpen) {
      set({ isBottomOpen: false });
    } else {
      set({ activeBottomTab: tab, isBottomOpen: true });
    }
  },

  toggleBottom: (open) =>
    set((state) => ({ isBottomOpen: open !== undefined ? open : !state.isBottomOpen })),

  openFile: (filePath) => {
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

  closeTab: (filePath) => {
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

  setSearchQuery: (query) => set({ searchQuery: query }),

  addTerminalOutput: (line) =>
    set((state) => ({ terminalHistory: [...state.terminalHistory, line] })),

  addOutputLog: (line) =>
    set((state) => ({ outputLogs: [...state.outputLogs, `[${new Date().toLocaleTimeString()}] ${line}`] })),

  clearTerminal: () =>
    set({
      terminalHistory: ['developer@MacBook-Pro ~ % ']
    }),

  stageFile: (filePath) => {
    set((state) => ({
      gitUnstaged: state.gitUnstaged.filter((f) => f !== filePath),
      gitStaged: state.gitStaged.includes(filePath) ? state.gitStaged : [...state.gitStaged, filePath]
    }));
  },

  unstageFile: (filePath) => {
    set((state) => ({
      gitStaged: state.gitStaged.filter((f) => f !== filePath),
      gitUnstaged: state.gitUnstaged.includes(filePath) ? state.gitUnstaged : [...state.gitUnstaged, filePath]
    }));
  },

  commitChanges: (message) => {
    const staged = get().gitStaged;
    if (staged.length === 0) return;
    set((state) => ({
      gitStaged: [],
      terminalHistory: [
        ...state.terminalHistory,
        `[main ${Math.random().toString(16).substring(2, 9)}] ${message}`,
        ` ${staged.length} files changed, inserted (+) / deleted (-)`
      ]
    }));
  }
}));
