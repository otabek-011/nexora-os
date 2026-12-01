import { create } from 'zustand';
import { VFSNode, VFSEvent, VFSListener } from '../types/vfs';
import { vfsDB } from '../services/vfs/indexedDB';
import { INITIAL_VFS_NODES } from '../services/vfs/initialFiles';

interface VFSState {
  nodes: Record<string, VFSNode>; // keyed by path
  isInitialized: boolean;
  listeners: Set<VFSListener>;

  // Actions
  initialize: () => Promise<void>;
  getNode: (path: string) => VFSNode | undefined;
  getFileContent: (path: string) => string | undefined;
  setFileContent: (path: string, content: string) => Promise<void>;
  createFile: (path: string, content?: string) => Promise<VFSNode>;
  createDirectory: (path: string) => Promise<VFSNode>;
  deleteNode: (path: string) => Promise<void>;
  renameNode: (oldPath: string, newPath: string) => Promise<void>;
  listDirectory: (dirPath: string) => VFSNode[];
  subscribe: (listener: VFSListener) => () => void;
  resetToDefaults: () => Promise<void>;
}

export const useVFSStore = create<VFSState>((set, get) => ({
  nodes: {},
  isInitialized: false,
  listeners: new Set(),

  initialize: async () => {
    try {
      const persisted = await vfsDB.getAllNodes();
      let nodeMap: Record<string, VFSNode> = {};

      if (persisted.length > 0) {
        persisted.forEach((node) => {
          nodeMap[node.path] = node;
        });
      } else {
        // Initialize with default files
        INITIAL_VFS_NODES.forEach((node) => {
          nodeMap[node.path] = node;
          vfsDB.saveNode(node);
        });
      }

      set({ nodes: nodeMap, isInitialized: true });
    } catch (err) {
      console.error('Failed to initialize VFS from IndexedDB:', err);
      // Fallback in-memory
      const fallbackMap: Record<string, VFSNode> = {};
      INITIAL_VFS_NODES.forEach((node) => {
        fallbackMap[node.path] = node;
      });
      set({ nodes: fallbackMap, isInitialized: true });
    }
  },

  getNode: (path: string) => {
    return get().nodes[path];
  },

  getFileContent: (path: string) => {
    const node = get().nodes[path];
    return node && node.type === 'file' ? node.content : undefined;
  },

  setFileContent: async (path: string, content: string) => {
    const node = get().nodes[path];
    if (!node || node.type !== 'file') return;

    const updatedNode: VFSNode = {
      ...node,
      content,
      size: new Blob([content]).size,
      updatedAt: Date.now()
    };

    set((state) => ({
      nodes: { ...state.nodes, [path]: updatedNode }
    }));

    await vfsDB.saveNode(updatedNode);

    // Notify listeners
    get().listeners.forEach((listener) =>
      listener({ type: 'update', path, node: updatedNode })
    );
  },

  createFile: async (path: string, content: string = '') => {
    const segments = path.split('/').filter(Boolean);
    const fileName = segments[segments.length - 1];
    const parentPath = '/' + segments.slice(0, -1).join('/');

    // Ensure parent directory exists
    if (parentPath !== '/' && !get().nodes[parentPath]) {
      await get().createDirectory(parentPath);
    }

    const newNode: VFSNode = {
      id: 'node_' + Math.random().toString(36).substring(2, 9),
      name: fileName,
      path,
      type: 'file',
      content,
      size: new Blob([content]).size,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    set((state) => ({
      nodes: { ...state.nodes, [path]: newNode }
    }));

    await vfsDB.saveNode(newNode);

    get().listeners.forEach((listener) =>
      listener({ type: 'create', path, node: newNode })
    );

    return newNode;
  },

  createDirectory: async (path: string) => {
    const segments = path.split('/').filter(Boolean);
    const dirName = segments[segments.length - 1] || '';
    const parentPath = '/' + segments.slice(0, -1).join('/');

    if (parentPath !== '/' && !get().nodes[parentPath]) {
      await get().createDirectory(parentPath);
    }

    const newNode: VFSNode = {
      id: 'node_' + Math.random().toString(36).substring(2, 9),
      name: dirName,
      path,
      type: 'directory',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    set((state) => ({
      nodes: { ...state.nodes, [path]: newNode }
    }));

    await vfsDB.saveNode(newNode);

    get().listeners.forEach((listener) =>
      listener({ type: 'create', path, node: newNode })
    );

    return newNode;
  },

  deleteNode: async (path: string) => {
    const node = get().nodes[path];
    if (!node) return;

    // Delete node and all descendants if directory
    const toDelete: string[] = [];
    Object.keys(get().nodes).forEach((p) => {
      if (p === path || p.startsWith(path + '/')) {
        toDelete.push(p);
      }
    });

    const newNodes = { ...get().nodes };
    for (const p of toDelete) {
      delete newNodes[p];
      await vfsDB.deleteNode(p);
    }

    set({ nodes: newNodes });

    get().listeners.forEach((listener) =>
      listener({ type: 'delete', path, node })
    );
  },

  renameNode: async (oldPath: string, newPath: string) => {
    const node = get().nodes[oldPath];
    if (!node) return;

    const segments = newPath.split('/').filter(Boolean);
    const newName = segments[segments.length - 1];

    const updatedNode: VFSNode = {
      ...node,
      name: newName,
      path: newPath,
      updatedAt: Date.now()
    };

    const newNodes = { ...get().nodes };
    delete newNodes[oldPath];
    newNodes[newPath] = updatedNode;

    // If directory, update all child paths too
    if (node.type === 'directory') {
      Object.keys(get().nodes).forEach((p) => {
        if (p.startsWith(oldPath + '/')) {
          const suffix = p.substring(oldPath.length);
          const childNewPath = newPath + suffix;
          const childNode = { ...get().nodes[p], path: childNewPath };
          delete newNodes[p];
          newNodes[childNewPath] = childNode;
          vfsDB.deleteNode(p);
          vfsDB.saveNode(childNode);
        }
      });
    }

    await vfsDB.deleteNode(oldPath);
    await vfsDB.saveNode(updatedNode);

    set({ nodes: newNodes });

    get().listeners.forEach((listener) =>
      listener({ type: 'rename', path: newPath, oldPath, node: updatedNode })
    );
  },

  listDirectory: (dirPath: string) => {
    const normalized = dirPath === '/' ? '/' : dirPath.replace(/\/+$/, '');
    const nodes = get().nodes;
    const result: VFSNode[] = [];

    Object.values(nodes).forEach((node) => {
      if (node.path === normalized) return;
      
      const nodeParent = node.path.substring(0, node.path.lastIndexOf('/')) || '/';
      if (nodeParent === normalized) {
        result.push(node);
      }
    });

    return result.sort((a, b) => {
      // Directories first, then alphabetical
      if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  },

  subscribe: (listener: VFSListener) => {
    get().listeners.add(listener);
    return () => {
      get().listeners.delete(listener);
    };
  },

  resetToDefaults: async () => {
    await vfsDB.clear();
    const map: Record<string, VFSNode> = {};
    for (const node of INITIAL_VFS_NODES) {
      map[node.path] = node;
      await vfsDB.saveNode(node);
    }
    set({ nodes: map });
  }
}));
