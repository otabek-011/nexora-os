export type VFSNodeType = 'file' | 'directory';

export interface VFSNode {
  id: string;
  name: string;
  path: string;
  type: VFSNodeType;
  content?: string;
  parentId?: string;
  children?: string[]; // IDs of children
  createdAt: number;
  updatedAt: number;
  size?: number;
  readOnly?: boolean;
}

export interface VFSEvent {
  type: 'create' | 'update' | 'delete' | 'rename';
  path: string;
  oldPath?: string;
  node: VFSNode;
}

export type VFSListener = (event: VFSEvent) => void;

export interface ProjectTemplate {
  id: string;
  name: string;
  category: 'apple' | 'web' | 'python' | 'systems';
  description: string;
  icon: string;
  files: { path: string; content: string }[];
  defaultOpenFile?: string;
}
