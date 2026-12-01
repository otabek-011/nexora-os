export interface OutboxItem {
  id: string;
  userId: string;
  projectId: string;
  filePath: string;
  content: string;
  timestamp: number;
}

const DB_NAME = 'NexoraOS_OfflineDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // 1. Cached Projects store (keyed by `${userId}:${projectId}`)
      if (!db.objectStoreNames.contains('cached_projects')) {
        db.createObjectStore('cached_projects', { keyPath: 'key' });
      }

      // 2. Outbox sync queue
      if (!db.objectStoreNames.contains('outbox')) {
        const store = db.createObjectStore('outbox', { keyPath: 'id' });
        store.createIndex('by_user', 'userId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

export const offlineStorage = {
  // Save project to local IndexedDB partitioned by userId
  async saveProject(userId: string, project: any): Promise<void> {
    try {
      const db = await getDB();
      const tx = db.transaction('cached_projects', 'readwrite');
      const store = tx.objectStore('cached_projects');
      store.put({
        key: `${userId}:${project.id}`,
        userId,
        projectId: project.id,
        data: project,
        cachedAt: Date.now()
      });
    } catch (e) {
      console.warn('[OfflineStorage] Failed to cache project locally:', e);
    }
  },

  // Get project from local IndexedDB
  async getProject(userId: string, projectId: string): Promise<any | null> {
    try {
      const db = await getDB();
      const tx = db.transaction('cached_projects', 'readonly');
      const store = tx.objectStore('cached_projects');
      const req = store.get(`${userId}:${projectId}`);
      return new Promise((resolve) => {
        req.onsuccess = () => resolve(req.result?.data || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  },

  // Queue a file edit for synchronization
  async queueFileEdit(userId: string, projectId: string, filePath: string, content: string): Promise<void> {
    try {
      const db = await getDB();
      const tx = db.transaction('outbox', 'readwrite');
      const store = tx.objectStore('outbox');
      const item: OutboxItem = {
        id: `${userId}:${projectId}:${filePath}`,
        userId,
        projectId,
        filePath,
        content,
        timestamp: Date.now()
      };
      store.put(item);
    } catch (e) {
      console.warn('[OfflineStorage] Failed to queue outbox edit:', e);
    }
  },

  // Get all pending sync items for user
  async getPendingEdits(userId: string): Promise<OutboxItem[]> {
    try {
      const db = await getDB();
      const tx = db.transaction('outbox', 'readonly');
      const store = tx.objectStore('outbox');
      const req = store.getAll();
      return new Promise((resolve) => {
        req.onsuccess = () => {
          const all: OutboxItem[] = req.result || [];
          resolve(all.filter((item) => item.userId === userId));
        };
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  },

  // Clear synced edit item
  async clearPendingEdit(id: string): Promise<void> {
    try {
      const db = await getDB();
      const tx = db.transaction('outbox', 'readwrite');
      tx.objectStore('outbox').delete(id);
    } catch {}
  }
};
