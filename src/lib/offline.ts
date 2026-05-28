// Offline queue and synchronization manager
interface QueuedRequest {
  id: string;
  method: string;
  path: string;
  body?: any;
  timestamp: number;
  retries: number;
}

const QUEUE_KEY = 'velora_queue';
const RETRY_LIMIT = 3;
const RETRY_DELAY = 1000;

export const offlineQueue = {
  // Add request to queue
  async add(method: string, path: string, body?: any) {
    try {
      const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]') as QueuedRequest[];
      const req: QueuedRequest = {
        id: `${Date.now()}-${Math.random()}`,
        method,
        path,
        body,
        timestamp: Date.now(),
        retries: 0,
      };
      queue.push(req);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      console.log(`[Offline] Queued ${method} ${path}`);
    } catch (e) {
      console.error('Failed to queue request:', e);
    }
  },

  // Get all queued requests
  getAll(): QueuedRequest[] {
    try {
      return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    } catch {
      return [];
    }
  },

  // Remove request from queue
  async remove(id: string) {
    try {
      const queue = this.getAll();
      const filtered = queue.filter(r => r.id !== id);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to remove request:', e);
    }
  },

  // Sync all queued requests
  async syncAll(apiClient: any) {
    const queue = this.getAll();
    if (queue.length === 0) return { success: 0, failed: 0 };

    let success = 0;
    let failed = 0;

    for (const req of queue) {
      try {
        console.log(`[Offline] Syncing ${req.method} ${req.path}`);
        
        // Call the actual API method based on path
        const result = await this._executeRequest(apiClient, req);
        
        if (result) {
          await this.remove(req.id);
          success++;
          console.log(`[Offline] Synced ${req.path}`);
        } else {
          req.retries++;
          if (req.retries >= RETRY_LIMIT) {
            await this.remove(req.id);
            failed++;
          }
        }
      } catch (e) {
        console.error(`[Offline] Sync failed for ${req.id}:`, e);
        req.retries++;
        if (req.retries >= RETRY_LIMIT) {
          await this.remove(req.id);
          failed++;
        } else {
          // Update retry count in queue
          const queue = this.getAll();
          const idx = queue.findIndex(r => r.id === req.id);
          if (idx >= 0) {
            queue[idx].retries = req.retries;
            localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
          }
        }
      }

      // Delay between requests
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
    }

    return { success, failed };
  },

  // Execute a queued request
  async _executeRequest(apiClient: any, req: QueuedRequest) {
    // Map paths to API methods
    if (req.path === '/api/babies' && req.method === 'POST') {
      return await apiClient.createBaby(req.body);
    }
    if (req.path.match(/^\/api\/sleep\/\w+\/pause$/) && req.method === 'PATCH') {
      const id = req.path.split('/')[3];
      return await apiClient.pauseSleep(id);
    }
    if (req.path.match(/^\/api\/sleep\/\w+\/resume$/) && req.method === 'PATCH') {
      const id = req.path.split('/')[3];
      return await apiClient.resumeSleep(id);
    }
    if (req.path.match(/^\/api\/sleep\/\w+\/stop$/) && req.method === 'PATCH') {
      const id = req.path.split('/')[3];
      return await apiClient.stopSleep(id);
    }
    if (req.path === '/api/feed' && req.method === 'POST') {
      return await apiClient.logFeed(req.body);
    }
    if (req.path === '/api/diaper' && req.method === 'POST') {
      return await apiClient.logDiaper(req.body);
    }
    if (req.path === '/api/notes' && req.method === 'POST') {
      return await apiClient.addNote(req.body);
    }
    if (req.path === '/api/auth/gentle-mode' && req.method === 'PATCH') {
      return await apiClient.gentleMode(req.body.gentleMode);
    }

    console.warn(`[Offline] No handler for ${req.method} ${req.path}`);
    return false;
  },

  // Clear queue
  clear() {
    try {
      localStorage.removeItem(QUEUE_KEY);
      console.log('[Offline] Queue cleared');
    } catch (e) {
      console.error('Failed to clear queue:', e);
    }
  },
};

// Online/Offline detection and sync
export const offlineSync = {
  isOnline: navigator.onLine,
  listeners: [] as ((online: boolean) => void)[],

  init(apiClient: any) {
    // Listen for online/offline events
    window.addEventListener('online', async () => {
      console.log('[Offline] Back online');
      this.isOnline = true;
      this._notifyListeners(true);
      await this._syncWhenOnline(apiClient);
    });

    window.addEventListener('offline', () => {
      console.log('[Offline] Went offline');
      this.isOnline = false;
      this._notifyListeners(false);
    });

    // Also check periodically
    setInterval(() => {
      const online = navigator.onLine;
      if (online !== this.isOnline) {
        this.isOnline = online;
        this._notifyListeners(online);
        if (online) {
          this._syncWhenOnline(apiClient);
        }
      }
    }, 5000);
  },

  onStatusChange(cb: (online: boolean) => void) {
    this.listeners.push(cb);
  },

  _notifyListeners(online: boolean) {
    this.listeners.forEach(cb => {
      try {
        cb(online);
      } catch (e) {
        console.error('Listener error:', e);
      }
    });
  },

  async _syncWhenOnline(apiClient: any) {
    const result = await offlineQueue.syncAll(apiClient);
    console.log(`[Offline] Sync complete: ${result.success} success, ${result.failed} failed`);
    if (result.success > 0) {
      // Could emit event to reload data from API
    }
  },
};
