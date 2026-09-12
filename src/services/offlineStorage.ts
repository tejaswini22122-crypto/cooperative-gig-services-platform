// Co-op Connect IndexedDB Local Storage Service
import { OfflineActionRecord, PendingPhotoUpload, SyncHistoryEntry, StorageBreakdown } from '../pwa/types';
import { 
  MOCK_SERVICES, 
  MOCK_WORKERS, 
  MOCK_BOOKINGS, 
  MOCK_COOPERATIVE_SOCIETIES, 
  MOCK_TRAINING_COURSES,
  MOCK_NOTIFICATIONS
} from '../data/mockData';

const DB_NAME = 'coop_connect_db';
const DB_VERSION = 1;

export const DB_STORES = {
  USER_PROFILE: 'cached_user_profile',
  SERVICE_CATEGORIES: 'cached_service_categories',
  WORKER_PROFILES: 'cached_worker_profiles',
  BOOKINGS: 'cached_bookings',
  WORKER_JOBS: 'cached_worker_jobs',
  EARNINGS: 'cached_earnings',
  WELFARE_SUMMARY: 'cached_welfare_summary',
  INVOICES: 'cached_invoices',
  TRAINING: 'cached_training',
  NOTIFICATIONS: 'cached_notifications',
  OFFLINE_ACTION_QUEUE: 'offline_action_queue',
  PENDING_PHOTO_UPLOADS: 'pending_photo_uploads',
  LANGUAGE_SETTINGS: 'cached_language_settings',
  APP_SETTINGS: 'cached_app_settings',
  SYNC_HISTORY: 'sync_history'
} as const;

class OfflineStorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private isInitialized = false;

  constructor() {
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      this.initDB();
    }
  }

  public async getDB(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = this.initDB();
    }
    return this.dbPromise;
  }

  private async initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create all required stores
        Object.values(DB_STORES).forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            if (storeName === DB_STORES.OFFLINE_ACTION_QUEUE) {
              const store = db.createObjectStore(storeName, { keyPath: 'localId' });
              store.createIndex('syncStatus', 'syncStatus', { unique: false });
              store.createIndex('createdAt', 'createdAt', { unique: false });
              store.createIndex('idempotencyKey', 'idempotencyKey', { unique: true });
            } else if (storeName === DB_STORES.PENDING_PHOTO_UPLOADS) {
              const store = db.createObjectStore(storeName, { keyPath: 'localId' });
              store.createIndex('bookingOrJobId', 'bookingOrJobId', { unique: false });
              store.createIndex('syncStatus', 'syncStatus', { unique: false });
            } else if (storeName === DB_STORES.BOOKINGS || storeName === DB_STORES.WORKER_JOBS) {
              const store = db.createObjectStore(storeName, { keyPath: 'localId' });
              store.createIndex('syncStatus', 'syncStatus', { unique: false });
              store.createIndex('bookingCode', 'bookingCode', { unique: false });
            } else if (storeName === DB_STORES.SYNC_HISTORY) {
              const store = db.createObjectStore(storeName, { keyPath: 'id' });
              store.createIndex('timestamp', 'timestamp', { unique: false });
            } else {
              db.createObjectStore(storeName, { keyPath: 'localId' });
            }
          }
        });
      };

      request.onsuccess = async () => {
        const db = request.result;
        if (!this.isInitialized) {
          await this.seedInitialCache(db);
          this.isInitialized = true;
        }
        resolve(db);
      };

      request.onerror = () => {
        console.error('[OfflineStorage] Failed to open IndexedDB:', request.error);
        reject(request.error);
      };
    });
  }

  // Pre-populate IndexedDB with essential reference data so offline works from minute 1
  private async seedInitialCache(db: IDBDatabase): Promise<void> {
    try {
      // Check if categories are already cached
      const tx = db.transaction([DB_STORES.SERVICE_CATEGORIES, DB_STORES.WORKER_PROFILES, DB_STORES.BOOKINGS, DB_STORES.TRAINING, DB_STORES.NOTIFICATIONS], 'readonly');
      const catCountReq = tx.objectStore(DB_STORES.SERVICE_CATEGORIES).count();
      
      catCountReq.onsuccess = async () => {
        if (catCountReq.result === 0) {
          console.log('[OfflineStorage] Seeding initial offline data into IndexedDB...');
          const writeTx = db.transaction([
            DB_STORES.SERVICE_CATEGORIES, 
            DB_STORES.WORKER_PROFILES, 
            DB_STORES.BOOKINGS, 
            DB_STORES.WORKER_JOBS,
            DB_STORES.TRAINING, 
            DB_STORES.NOTIFICATIONS,
            DB_STORES.EARNINGS,
            DB_STORES.WELFARE_SUMMARY
          ], 'readwrite');

          // Seed Categories
          const catStore = writeTx.objectStore(DB_STORES.SERVICE_CATEGORIES);
          MOCK_SERVICES.forEach((cat) => {
            catStore.put({
              localId: cat.id,
              serverId: cat.id,
              ...cat,
              syncStatus: 'synced',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastSyncedAt: new Date().toISOString(),
              retryCount: 0,
              deviceTimestamp: Date.now()
            });
          });

          // Seed Worker Profiles
          const workerStore = writeTx.objectStore(DB_STORES.WORKER_PROFILES);
          MOCK_WORKERS.forEach((w) => {
            workerStore.put({
              localId: w.id,
              serverId: w.id,
              ...w,
              syncStatus: 'synced',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastSyncedAt: new Date().toISOString(),
              retryCount: 0,
              deviceTimestamp: Date.now()
            });
          });

          // Seed Bookings
          const bookingStore = writeTx.objectStore(DB_STORES.BOOKINGS);
          const jobStore = writeTx.objectStore(DB_STORES.WORKER_JOBS);
          MOCK_BOOKINGS.forEach((b) => {
            const bookingRecord = {
              localId: b.id,
              serverId: b.id,
              ...b,
              syncStatus: 'synced',
              createdAt: b.timeline.confirmedAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastSyncedAt: new Date().toISOString(),
              retryCount: 0,
              deviceTimestamp: Date.now()
            };
            bookingStore.put(bookingRecord);
            // Also seed into worker jobs
            jobStore.put(bookingRecord);
          });

          // Seed Training
          const trainingStore = writeTx.objectStore(DB_STORES.TRAINING);
          MOCK_TRAINING_COURSES.forEach((t) => {
            trainingStore.put({
              localId: t.id,
              serverId: t.id,
              ...t,
              syncStatus: 'synced',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastSyncedAt: new Date().toISOString(),
              retryCount: 0,
              deviceTimestamp: Date.now()
            });
          });

          // Seed Notifications
          const notifStore = writeTx.objectStore(DB_STORES.NOTIFICATIONS);
          MOCK_NOTIFICATIONS.forEach((n) => {
            notifStore.put({
              localId: n.id,
              serverId: n.id,
              ...n,
              syncStatus: 'synced',
              createdAt: n.timestamp,
              updatedAt: n.timestamp,
              lastSyncedAt: new Date().toISOString(),
              retryCount: 0,
              deviceTimestamp: Date.now()
            });
          });

          // Seed Initial Earnings & Welfare snapshot
          const earningsStore = writeTx.objectStore(DB_STORES.EARNINGS);
          earningsStore.put({
            localId: 'default_worker_earnings',
            today: 1850,
            thisWeek: 9450,
            thisMonth: 34200,
            pendingPayout: 2100,
            completedPayoutsCount: 42,
            lastSettlementDate: '2026-09-10',
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
            deviceTimestamp: Date.now()
          });

          const welfareStore = writeTx.objectStore(DB_STORES.WELFARE_SUMMARY);
          welfareStore.put({
            localId: 'default_worker_welfare',
            insuranceActive: true,
            policyNumber: 'KA-COOP-HEALTH-2026-9912',
            coverageAmount: '₹5,00,000',
            fundBalance: 4850,
            validTill: '31 Mar 2027',
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
            deviceTimestamp: Date.now()
          });
        }
      };
    } catch (e) {
      console.warn('[OfflineStorage] Error during seed:', e);
    }
  }

  // Generic Get All from store
  public async getAll<T>(storeName: string): Promise<T[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  // Generic Get One
  public async getOne<T>(storeName: string, localId: string): Promise<T | null> {
    if (!localId || (typeof localId !== 'string' && typeof localId !== 'number')) {
      return null;
    }
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.get(localId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      } catch (err) {
        console.warn(`[OfflineStorage] Failed getOne on ${storeName}:`, err);
        resolve(null);
      }
    });
  }

  // Generic Put One
  public async putOne<T extends { localId: string }>(storeName: string, item: T): Promise<void> {
    if (!item || !item.localId) {
      console.warn(`[offlineStorage] Cannot put item without localId in store ${storeName}`, item);
      return;
    }
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.put(item);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (err) {
        console.warn(`[OfflineStorage] Failed putOne on ${storeName}:`, err);
        resolve();
      }
    });
  }

  // Generic Delete One
  public async deleteOne(storeName: string, localId: string): Promise<void> {
    if (!localId || (typeof localId !== 'string' && typeof localId !== 'number')) {
      return;
    }
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.delete(localId);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (err) {
        console.warn(`[OfflineStorage] Failed deleteOne on ${storeName}:`, err);
        resolve();
      }
    });
  }

  // Queue an offline action with Idempotency Key
  public async enqueueAction(action: Omit<OfflineActionRecord, 'localId' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'retryCount' | 'deviceTimestamp'>): Promise<OfflineActionRecord> {
    const now = new Date().toISOString();
    const fullRecord: OfflineActionRecord = {
      localId: `action_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      syncStatus: 'pending',
      createdAt: now,
      updatedAt: now,
      retryCount: 0,
      deviceTimestamp: Date.now(),
      ...action
    };

    await this.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, fullRecord);
    return fullRecord;
  }

  // Get all pending actions in chronological order
  public async getPendingActions(): Promise<OfflineActionRecord[]> {
    const all = await this.getAll<OfflineActionRecord>(DB_STORES.OFFLINE_ACTION_QUEUE);
    return all
      .filter((a) => a.syncStatus === 'pending' || a.syncStatus === 'failed' || a.syncStatus === 'syncing')
      .sort((a, b) => a.deviceTimestamp - b.deviceTimestamp);
  }

  // Save Pending Photo
  public async savePendingPhoto(photo: Omit<PendingPhotoUpload, 'localId' | 'createdAt' | 'syncStatus' | 'retryCount'>): Promise<PendingPhotoUpload> {
    const fullPhoto: PendingPhotoUpload = {
      localId: `photo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      syncStatus: 'pending',
      retryCount: 0,
      ...photo
    };

    await this.putOne(DB_STORES.PENDING_PHOTO_UPLOADS, fullPhoto);
    return fullPhoto;
  }

  // Record Sync History
  public async addSyncHistory(entry: Omit<SyncHistoryEntry, 'id' | 'timestamp'>): Promise<SyncHistoryEntry> {
    const record: SyncHistoryEntry = {
      id: `sync_hist_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry
    };
    await this.putOne(DB_STORES.SYNC_HISTORY, record as any);
    return record;
  }

  // Clear completed sync history
  public async clearCompletedSyncHistory(): Promise<void> {
    const db = await this.getDB();
    const history = await this.getAll<SyncHistoryEntry>(DB_STORES.SYNC_HISTORY);
    const tx = db.transaction(DB_STORES.SYNC_HISTORY, 'readwrite');
    const store = tx.objectStore(DB_STORES.SYNC_HISTORY);
    history.forEach((h) => {
      if (h.status === 'success') {
        store.delete(h.id);
      }
    });
  }

  // Estimate local storage usage
  public async estimateStorageBreakdown(): Promise<StorageBreakdown> {
    try {
      const bookings = await this.getAll(DB_STORES.BOOKINGS);
      const jobs = await this.getAll(DB_STORES.WORKER_JOBS);
      const photos = await this.getAll<PendingPhotoUpload>(DB_STORES.PENDING_PHOTO_UPLOADS);
      const actions = await this.getAll<OfflineActionRecord>(DB_STORES.OFFLINE_ACTION_QUEUE);
      const categories = await this.getAll(DB_STORES.SERVICE_CATEGORIES);
      const training = await this.getAll(DB_STORES.TRAINING);
      const history = await this.getAll(DB_STORES.SYNC_HISTORY);

      let photosBytes = photos.reduce((acc, p) => acc + (p.sizeBytes || p.dataUrl?.length || 0), 0);
      let jsonBytes = (
        JSON.stringify(bookings).length +
        JSON.stringify(jobs).length +
        JSON.stringify(actions).length +
        JSON.stringify(categories).length +
        JSON.stringify(training).length +
        JSON.stringify(history).length
      ) * 2; // rough estimate for UTF-16

      const totalEstimatedBytes = photosBytes + jsonBytes;
      const mb = (totalEstimatedBytes / (1024 * 1024)).toFixed(2);
      const formatted = totalEstimatedBytes < 1024 * 1024 
        ? `${Math.round(totalEstimatedBytes / 1024)} KB` 
        : `${mb} MB`;

      return {
        totalEstimatedBytes,
        totalEstimatedFormatted: formatted,
        cachedBookingsCount: bookings.length,
        cachedWorkerJobsCount: jobs.length,
        pendingPhotosCount: photos.filter((p) => p.syncStatus === 'pending').length,
        pendingActionsCount: actions.filter((a) => a.syncStatus === 'pending' || a.syncStatus === 'failed').length,
        cachedCategoriesCount: categories.length,
        cachedTrainingCount: training.length,
        syncHistoryCount: history.length
      };
    } catch {
      return {
        totalEstimatedBytes: 0,
        totalEstimatedFormatted: '0 KB',
        cachedBookingsCount: 0,
        cachedWorkerJobsCount: 0,
        pendingPhotosCount: 0,
        pendingActionsCount: 0,
        cachedCategoriesCount: 0,
        cachedTrainingCount: 0,
        syncHistoryCount: 0
      };
    }
  }

  // Safe cache clearing
  public async clearCache(keepPendingActions: boolean = true): Promise<void> {
    const db = await this.getDB();
    const storesToClear: string[] = [
      DB_STORES.SERVICE_CATEGORIES,
      DB_STORES.WORKER_PROFILES,
      DB_STORES.TRAINING,
      DB_STORES.INVOICES
    ];

    if (!keepPendingActions) {
      storesToClear.push(DB_STORES.OFFLINE_ACTION_QUEUE);
      storesToClear.push(DB_STORES.PENDING_PHOTO_UPLOADS);
      storesToClear.push(DB_STORES.BOOKINGS);
      storesToClear.push(DB_STORES.WORKER_JOBS);
      storesToClear.push(DB_STORES.SYNC_HISTORY);
    }

    const tx = db.transaction(storesToClear as any, 'readwrite');
    storesToClear.forEach((storeName) => {
      tx.objectStore(storeName).clear();
    });

    return new Promise((resolve) => {
      tx.oncomplete = async () => {
        // Re-seed essential reference catalog
        await this.seedInitialCache(db);
        resolve();
      };
    });
  }
}

export const offlineStorage = new OfflineStorageService();
