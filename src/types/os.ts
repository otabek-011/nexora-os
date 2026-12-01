export type AppId = 
  | 'xcode'
  | 'codestudio'
  | 'ai'
  | 'simulator'
  | 'terminal'
  | 'finder'
  | 'settings'
  | 'safari'
  | 'notes'
  | 'activity'
  | 'calculator'
  | 'music'
  | 'appstore';

export interface AppMetadata {
  id: AppId;
  name: string;
  icon: string;
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
}

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  prevBounds?: { x: number; y: number; width: number; height: number };
}

export type ThemeMode = 'dark' | 'light';

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  appId?: AppId;
  timestamp: number;
  read: boolean;
  actionText?: string;
  onAction?: () => void;
}
