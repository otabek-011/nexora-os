import { create } from 'zustand';
import { useAuthStore } from './authStore';
import { offlineStorage } from '../services/storage/offlineStorage';

export interface ProjectFile {
  id: string;
  project_id: string;
  parent_id?: string | null;
  file_name: string;
  file_path: string;
  file_type: 'file' | 'directory';
  content: string;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  type: string;
  configuration: any;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  file_count?: number;
  storage_bytes?: number;
  files?: ProjectFile[];
}

export interface FileRevision {
  id: string;
  file_id: string;
  project_id: string;
  revision_number: number;
  content: string;
  author_id: string;
  author_name?: string;
  author_avatar?: string;
  summary?: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  project_id: string;
  action: string;
  user_name?: string;
  user_avatar?: string;
  metadata: any;
  created_at: string;
}

export type SaveStatus = 'saved' | 'saving' | 'offline' | 'syncing' | 'error';

interface ProjectState {
  projects: Project[];
  trashProjects: Project[];
  activeProject: Project | null;
  activeFilePath: string | null;
  openTabs: string[];
  saveStatus: SaveStatus;
  lastSavedAt: Date | null;
  
  // Drawers and Modals
  isDashboardOpen: boolean;
  isHistoryDrawerOpen: boolean;
  isActivityDrawerOpen: boolean;
  isNewProjectModalOpen: boolean;
  isTrashModalOpen: boolean;
  
  // Data for drawers
  fileRevisions: FileRevision[];
  activityLogs: ActivityLog[];
  searchQuery: string;

  // Actions
  loadProjects: () => Promise<void>;
  loadTrash: () => Promise<void>;
  openProject: (projectId: string) => Promise<void>;
  createProject: (name: string, type?: string, configuration?: any) => Promise<Project>;
  renameProject: (projectId: string, newName: string) => Promise<void>;
  duplicateProject: (projectId: string) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  restoreProject: (projectId: string) => Promise<void>;
  permanentDeleteProject: (projectId: string) => Promise<void>;
  exportProjectZip: (projectId: string) => Promise<void>;
  
  // Tabs & File Editing
  openTab: (filePath: string) => void;
  closeTab: (filePath: string) => void;
  setActiveFile: (filePath: string) => void;
  updateFileContent: (filePath: string, content: string) => void;
  manualSave: () => Promise<void>;
  
  // File System Actions
  createFile: (filePath: string, fileType?: 'file' | 'directory', content?: string) => Promise<void>;
  deleteFile: (filePath: string) => Promise<void>;
  renameFile: (oldPath: string, newPath: string) => Promise<void>;

  // Version History & Activity
  loadFileRevisions: (fileId: string) => Promise<void>;
  restoreRevision: (fileId: string, revisionId: string) => Promise<void>;
  loadActivityLogs: (projectId: string) => Promise<void>;

  // Drawer toggles
  setDashboardOpen: (open: boolean) => void;
  setHistoryDrawerOpen: (open: boolean) => void;
  setActivityDrawerOpen: (open: boolean) => void;
  setNewProjectModalOpen: (open: boolean) => void;
  setTrashModalOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;

  // Offline outbox sync
  syncOfflineQueue: () => Promise<void>;
}

const API_BASE = 'http://localhost:4040/api';

// Debounce timer reference
let autoSaveTimer: any = null;
let pendingFileSave: { projectId: string; filePath: string; content: string } | null = null;

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  trashProjects: [],
  activeProject: null,
  activeFilePath: null,
  openTabs: [],
  saveStatus: 'saved',
  lastSavedAt: new Date(),

  isDashboardOpen: false,
  isHistoryDrawerOpen: false,
  isActivityDrawerOpen: false,
  isNewProjectModalOpen: false,
  isTrashModalOpen: false,

  fileRevisions: [],
  activityLogs: [],
  searchQuery: '',

  loadProjects: async () => {
    const token = useAuthStore.getState().token;
    const user = useAuthStore.getState().user;
    if (!token || !user) return;

    try {
      const resp = await fetch(`${API_BASE}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const data: Project[] = await resp.json();
        set({ projects: data });
        // Cache projects locally
        for (const p of data) {
          offlineStorage.saveProject(user.id, p);
        }
      } else {
        // Fall back to offline cached projects
        const cached = await offlineStorage.getProject(user.id, 'all');
        if (cached) set({ projects: cached });
      }
    } catch {
      // Offline fallback
      set({ saveStatus: 'offline' });
    }
  },

  loadTrash: async () => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    try {
      const resp = await fetch(`${API_BASE}/projects/trash`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const data = await resp.json();
        set({ trashProjects: data });
      }
    } catch {}
  },

  openProject: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    const user = useAuthStore.getState().user;
    if (!token || !user) return;

    try {
      const resp = await fetch(`${API_BASE}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!resp.ok) throw new Error('Failed to open project');

      const project: Project = await resp.json();
      offlineStorage.saveProject(user.id, project);

      // Determine default active file
      let defaultFile = project.files?.find((f) => f.file_name === 'ContentView.swift');
      if (!defaultFile) defaultFile = project.files?.find((f) => f.file_type === 'file');

      const activePath = defaultFile ? defaultFile.file_path : null;
      const initialTabs = activePath ? [activePath] : [];

      set({
        activeProject: project,
        activeFilePath: activePath,
        openTabs: initialTabs,
        isDashboardOpen: false,
        saveStatus: 'saved'
      });

      // Restore workspace session if available
      try {
        const sessionResp = await fetch(`${API_BASE}/workspace/${projectId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (sessionResp.ok) {
          const ws = await sessionResp.json();
          if (ws?.openTabs && ws.openTabs.length > 0) {
            set({
              openTabs: ws.openTabs,
              activeFilePath: ws.activeFilePath || activePath
            });
          }
        }
      } catch {}
    } catch (e) {
      // Offline fallback
      const cached = await offlineStorage.getProject(user.id, projectId);
      if (cached) {
        set({
          activeProject: cached,
          activeFilePath: cached.files?.[0]?.file_path || null,
          openTabs: cached.files?.[0] ? [cached.files[0].file_path] : [],
          isDashboardOpen: false,
          saveStatus: 'offline'
        });
      }
    }
  },

  createProject: async (name: string, type = 'swiftui', configuration = {}) => {
    const token = useAuthStore.getState().token;
    if (!token) throw new Error('Authentication required');

    const resp = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, type, configuration })
    });

    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.message || 'Failed to create project');
    }

    const newProj: Project = await resp.json();
    await get().loadProjects();
    await get().openProject(newProj.id);
    return newProj;
  },

  renameProject: async (projectId: string, newName: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    await fetch(`${API_BASE}/projects/${projectId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: newName })
    });

    await get().loadProjects();
    const active = get().activeProject;
    if (active && active.id === projectId) {
      set({ activeProject: { ...active, name: newName } });
    }
  },

  duplicateProject: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const resp = await fetch(`${API_BASE}/projects/${projectId}/duplicate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (resp.ok) {
      await get().loadProjects();
    }
  },

  deleteProject: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    await fetch(`${API_BASE}/projects/${projectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });

    await get().loadProjects();
    await get().loadTrash();

    const active = get().activeProject;
    if (active && active.id === projectId) {
      set({ activeProject: null, activeFilePath: null, openTabs: [], isDashboardOpen: true });
    }
  },

  restoreProject: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    await fetch(`${API_BASE}/projects/${projectId}/restore`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });

    await get().loadProjects();
    await get().loadTrash();
  },

  permanentDeleteProject: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    await fetch(`${API_BASE}/projects/${projectId}/permanent`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });

    await get().loadTrash();
  },

  exportProjectZip: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const resp = await fetch(`${API_BASE}/projects/${projectId}/export`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (resp.ok) {
      const blob = await resp.blob();
      const proj = get().projects.find((p) => p.id === projectId) || get().activeProject;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${proj?.name || 'Project'}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  },

  openTab: (filePath: string) => {
    const { openTabs } = get();
    if (!openTabs.includes(filePath)) {
      set({ openTabs: [...openTabs, filePath], activeFilePath: filePath });
    } else {
      set({ activeFilePath: filePath });
    }
  },

  closeTab: (filePath: string) => {
    const { openTabs, activeFilePath } = get();
    const nextTabs = openTabs.filter((t) => t !== filePath);
    let nextActive = activeFilePath;

    if (activeFilePath === filePath) {
      nextActive = nextTabs.length > 0 ? nextTabs[nextTabs.length - 1] : null;
    }

    set({ openTabs: nextTabs, activeFilePath: nextActive });
  },

  setActiveFile: (filePath: string) => {
    get().openTab(filePath);
  },

  // AUTO-SAVE SYSTEM with 800ms Debounce and IndexedDB Persistence
  updateFileContent: (filePath: string, content: string) => {
    const { activeProject } = get();
    const user = useAuthStore.getState().user;
    if (!activeProject || !user) return;

    // 1. Instant local state update
    const updatedFiles = (activeProject.files || []).map((f) =>
      f.file_path === filePath ? { ...f, content, updated_at: new Date().toISOString() } : f
    );

    const updatedProj = { ...activeProject, files: updatedFiles, updated_at: new Date().toISOString() };
    set({
      activeProject: updatedProj,
      saveStatus: 'saving'
    });

    // 2. Save locally into IndexedDB immediately
    offlineStorage.saveProject(user.id, updatedProj);
    offlineStorage.queueFileEdit(user.id, activeProject.id, filePath, content);

    // 3. Debounce sync to backend PostgreSQL (800ms)
    pendingFileSave = { projectId: activeProject.id, filePath, content };
    if (autoSaveTimer) clearTimeout(autoSaveTimer);

    autoSaveTimer = setTimeout(async () => {
      await get().manualSave();
    }, 800);
  },

  manualSave: async () => {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    if (!pendingFileSave) return;

    const { projectId, filePath, content } = pendingFileSave;
    pendingFileSave = null;

    const token = useAuthStore.getState().token;
    const user = useAuthStore.getState().user;
    if (!token || !user) {
      set({ saveStatus: 'offline' });
      return;
    }

    try {
      const resp = await fetch(`${API_BASE}/projects/${projectId}/files`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filePath, content, summary: 'Auto-saved' })
      });

      if (resp.ok) {
        await offlineStorage.clearPendingEdit(`${user.id}:${projectId}:${filePath}`);
        set({ saveStatus: 'saved', lastSavedAt: new Date() });
      } else {
        set({ saveStatus: 'offline' });
      }
    } catch {
      set({ saveStatus: 'offline' });
    }
  },

  createFile: async (filePath: string, fileType = 'file', content = '') => {
    const token = useAuthStore.getState().token;
    const { activeProject } = get();
    if (!token || !activeProject) return;

    const resp = await fetch(`${API_BASE}/projects/${activeProject.id}/files`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ filePath, fileType, content })
    });

    if (resp.ok) {
      await get().openProject(activeProject.id);
      if (fileType === 'file') {
        get().openTab(filePath);
      }
    }
  },

  deleteFile: async (filePath: string) => {
    const token = useAuthStore.getState().token;
    const { activeProject } = get();
    if (!token || !activeProject) return;

    const resp = await fetch(`${API_BASE}/projects/${activeProject.id}/files`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ filePath })
    });

    if (resp.ok) {
      get().closeTab(filePath);
      await get().openProject(activeProject.id);
    }
  },

  renameFile: async (oldPath: string, newPath: string) => {
    const token = useAuthStore.getState().token;
    const { activeProject } = get();
    if (!token || !activeProject) return;

    const resp = await fetch(`${API_BASE}/projects/${activeProject.id}/files/rename`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ oldPath, newPath })
    });

    if (resp.ok) {
      get().closeTab(oldPath);
      await get().openProject(activeProject.id);
      get().openTab(newPath);
    }
  },

  loadFileRevisions: async (fileId: string) => {
    const token = useAuthStore.getState().token;
    const { activeProject } = get();
    if (!token || !activeProject) return;

    try {
      const resp = await fetch(`${API_BASE}/projects/${activeProject.id}/files/${fileId}/revisions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const data = await resp.json();
        set({ fileRevisions: data });
      }
    } catch {}
  },

  restoreRevision: async (fileId: string, revisionId: string) => {
    const token = useAuthStore.getState().token;
    const { activeProject } = get();
    if (!token || !activeProject) return;

    const resp = await fetch(`${API_BASE}/projects/${activeProject.id}/files/${fileId}/revisions/${revisionId}/restore`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (resp.ok) {
      await get().openProject(activeProject.id);
      await get().loadFileRevisions(fileId);
      set({ saveStatus: 'saved', lastSavedAt: new Date() });
    }
  },

  loadActivityLogs: async (projectId: string) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    try {
      const resp = await fetch(`${API_BASE}/projects/${projectId}/activity`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const logs = await resp.json();
        set({ activityLogs: logs });
      }
    } catch {}
  },

  syncOfflineQueue: async () => {
    const token = useAuthStore.getState().token;
    const user = useAuthStore.getState().user;
    if (!token || !user) return;

    const edits = await offlineStorage.getPendingEdits(user.id);
    if (edits.length === 0) return;

    set({ saveStatus: 'syncing' });

    for (const edit of edits) {
      try {
        const resp = await fetch(`${API_BASE}/projects/${edit.projectId}/files`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ filePath: edit.filePath, content: edit.content, summary: 'Synced from offline' })
        });
        if (resp.ok) {
          await offlineStorage.clearPendingEdit(edit.id);
        }
      } catch {}
    }

    set({ saveStatus: 'saved', lastSavedAt: new Date() });
  },

  setDashboardOpen: (open: boolean) => set({ isDashboardOpen: open }),
  setHistoryDrawerOpen: (open: boolean) => set({ isHistoryDrawerOpen: open }),
  setActivityDrawerOpen: (open: boolean) => set({ isActivityDrawerOpen: open }),
  setNewProjectModalOpen: (open: boolean) => set({ isNewProjectModalOpen: open }),
  setTrashModalOpen: (open: boolean) => set({ isTrashModalOpen: open }),
  setSearchQuery: (query: string) => set({ searchQuery: query })
}));
