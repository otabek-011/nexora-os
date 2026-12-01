export type IdeSidebarTab = 'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'settings';

export type IdeBottomPanelTab = 'terminal' | 'output' | 'problems' | 'debug';

export interface EditorTab {
  id: string;
  filePath: string;
  title: string;
  isDirty?: boolean;
  language?: string;
}

export interface ProblemDiagnostic {
  id: string;
  filePath: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'info';
  message: string;
  source: string;
}

export interface GitStatusItem {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'untracked';
  staged: boolean;
}
