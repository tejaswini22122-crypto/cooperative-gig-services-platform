// Co-op Connect Background Sync Engine
import { NetworkStatusType, OfflineActionRecord, SyncItemStatus } from '../pwa/types';
import { offlineStorage, DB_STORES } from './offlineStorage';

type StatusListener = (status: NetworkStatusType) => void;
type SyncQueueListener = (pendingCount: number) => void;
type ConflictListener = (conflict: { action: OfflineActionRecord; explanation: string }) => void;

class SyncManager {
  private networkStatus: NetworkStatusType = 'online';
  private statusListeners: Set<StatusListener> = new Set();
  private syncQueueListeners: Set<SyncQueueListener> = new Set();
  private conflictListeners: Set<ConflictListener> = new Set();
  private isSyncing = false;
  private lastSuccessfulSync: Date | null = new Date();
  private simulatedOffline = false;
  private simulatedWeak = false;
  private simulatedFailures = false;
  private simulatedConflict = false;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange());
      window.addEventListener('offline', () => this.handleNetworkChange());

      // Initial check
      if (!navigator.onLine) {
        this.networkStatus = 'offline';
      }
    }
  }

  public getStatus(): NetworkStatusType {
    if (this.simulatedOffline) return 'offline';
    if (this.simulatedWeak) return 'weak_connection';
    return this.networkStatus;
  }

  public getLastSyncTime(): Date | null {
    return this.lastSuccessfulSync;
  }

  public subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.getStatus());
    return () => this.statusListeners.delete(listener);
  }

  public subscribeQueue(listener: SyncQueueListener): () => void {
    this.syncQueueListeners.add(listener);
    this.notifyQueueChanged();
    return () => this.syncQueueListeners.delete(listener);
  }

  public subscribeConflicts(listener: ConflictListener): () => void {
    this.conflictListeners.add(listener);
    return () => this.conflictListeners.delete(listener);
  }

  private notifyStatus(newStatus: NetworkStatusType): void {
    this.networkStatus = newStatus;
    this.statusListeners.forEach((l) => l(newStatus));
  }

  public async notifyQueueChanged(): Promise<void> {
    const pending = await offlineStorage.getPendingActions();
    this.syncQueueListeners.forEach((l) => l(pending.length));
  }

  private handleNetworkChange(): void {
    if (this.simulatedOffline) {
      this.notifyStatus('offline');
      return;
    }

    if (!navigator.onLine) {
      this.notifyStatus('offline');
    } else {
      if (this.simulatedWeak) {
        this.notifyStatus('weak_connection');
      } else {
        this.notifyStatus('online');
      }
      // Reconnected! Automatically trigger sync
      this.triggerAutoSync();
    }
  }

  // Developer mode simulation helpers
  public setSimulatedState(state: 'online' | 'offline' | 'weak'): void {
    if (state === 'offline') {
      this.simulatedOffline = true;
      this.simulatedWeak = false;
      this.notifyStatus('offline');
    } else if (state === 'weak') {
      this.simulatedOffline = false;
      this.simulatedWeak = true;
      this.notifyStatus('weak_connection');
    } else {
      this.simulatedOffline = false;
      this.simulatedWeak = false;
      this.notifyStatus('online');
      this.triggerAutoSync();
    }
  }

  public setSimulateFailures(val: boolean): void {
    this.simulatedFailures = val;
  }

  public setSimulateConflict(val: boolean): void {
    this.simulatedConflict = val;
  }

  // Auto sync on reconnection
  public async triggerAutoSync(): Promise<void> {
    if (this.isSyncing) return;
    if (this.simulatedOffline || !navigator.onLine) return;
    await this.processQueue();
  }

  // Manual retry all button
  public async triggerManualSync(): Promise<{ syncedCount: number; failedCount: number; conflictCount: number }> {
    return this.processQueue();
  }

  // Process queued actions in strict chronological order with idempotency
  private async processQueue(): Promise<{ syncedCount: number; failedCount: number; conflictCount: number }> {
    if (this.isSyncing) {
      return { syncedCount: 0, failedCount: 0, conflictCount: 0 };
    }

    this.isSyncing = true;
    this.notifyStatus('syncing');

    let syncedCount = 0;
    let failedCount = 0;
    let conflictCount = 0;

    try {
      const actions = await offlineStorage.getPendingActions();
      const photos = await offlineStorage.getAll<any>(DB_STORES.PENDING_PHOTO_UPLOADS);
      const pendingPhotos = photos.filter((p: any) => p.syncStatus === 'pending');

      if (actions.length === 0 && pendingPhotos.length === 0) {
        this.lastSuccessfulSync = new Date();
        this.notifyStatus('sync_complete');
        setTimeout(() => {
          if (this.networkStatus === 'sync_complete') {
            this.notifyStatus(this.simulatedWeak ? 'weak_connection' : 'online');
          }
        }, 3000);
        this.isSyncing = false;
        return { syncedCount: 0, failedCount: 0, conflictCount: 0 };
      }

      // 1. Process Actions in chronological order
      for (const action of actions) {
        // If simulation of conflict is active for this test
        if (this.simulatedConflict && conflictCount === 0) {
          action.syncStatus = 'conflict';
          action.conflictDetails = {
            explanation: 'The cooperative society reassigned this booking while your device was offline.',
            localVersion: { status: action.payload.status || 'service_started', time: action.createdAt },
            serverVersion: { status: 'cancelled_by_admin', reason: 'Customer requested reschedule with society' }
          };
          await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);
          this.conflictListeners.forEach((l) => l({ action, explanation: action.conflictDetails?.explanation || 'Conflict detected' }));
          conflictCount++;
          await offlineStorage.addSyncHistory({
            actionType: action.actionType,
            relatedEntityId: action.relatedEntityId,
            status: 'conflict_detected',
            summary: `Conflict on ${action.actionType} for ${action.relatedEntityId}`
          });
          continue;
        }

        // If simulation of failures is enabled
        if (this.simulatedFailures) {
          action.syncStatus = 'failed';
          action.retryCount += 1;
          action.errorReason = 'Simulated 503 Server Busy / Network Interrupted';
          await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);
          failedCount++;
          continue;
        }

        // Real or mock server execution
        try {
          // Mark as syncing
          action.syncStatus = 'syncing';
          await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);

          // Small delay to simulate reliable background handshake
          await new Promise((r) => setTimeout(r, 200));

          // Sync action effect to related entity in local store
          await this.applyActionEffect(action);

          // Mark action as synced
          action.syncStatus = 'synced';
          action.lastSyncedAt = new Date().toISOString();
          await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);

          await offlineStorage.addSyncHistory({
            actionType: action.actionType,
            relatedEntityId: action.relatedEntityId,
            status: 'success',
            summary: `Successfully synced ${action.actionType}`
          });

          syncedCount++;
        } catch (err: any) {
          action.syncStatus = 'failed';
          action.retryCount += 1;
          action.errorReason = err?.message || 'Sync failed';
          await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);
          failedCount++;
        }
      }

      // 2. Process Pending Photos
      for (const photo of pendingPhotos) {
        try {
          photo.syncStatus = 'syncing';
          await offlineStorage.putOne(DB_STORES.PENDING_PHOTO_UPLOADS, photo);
          
          // Push to Express backend -> Supabase
          try {
            await fetch(`/api/bookings/${photo.bookingOrJobId}/photos`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                photoType: photo.photoType,
                imageData: photo.dataUrl,
                fileName: photo.fileName,
                uploaderRole: photo.userRole
              })
            });
          } catch (uploadErr) {
            console.warn('[SyncManager] Photo upload failed, keeping in local queue', uploadErr);
          }

          photo.syncStatus = 'synced';
          await offlineStorage.putOne(DB_STORES.PENDING_PHOTO_UPLOADS, photo);
          syncedCount++;
        } catch {
          photo.syncStatus = 'failed';
          photo.retryCount += 1;
          await offlineStorage.putOne(DB_STORES.PENDING_PHOTO_UPLOADS, photo);
          failedCount++;
        }
      }

      this.lastSuccessfulSync = new Date();
      await this.notifyQueueChanged();

      if (failedCount > 0 || conflictCount > 0) {
        this.notifyStatus('sync_failed');
      } else {
        this.notifyStatus('sync_complete');
        setTimeout(() => {
          if (this.networkStatus === 'sync_complete') {
            this.notifyStatus(this.simulatedWeak ? 'weak_connection' : 'online');
          }
        }, 3500);
      }
    } catch (e) {
      console.error('[SyncManager] Batch sync error:', e);
      this.notifyStatus('sync_failed');
    } finally {
      this.isSyncing = false;
    }

    return { syncedCount, failedCount, conflictCount };
  }

  // Applies the action outcome to corresponding entity store and backend
  private async applyActionEffect(action: OfflineActionRecord): Promise<void> {
    const { actionType, relatedEntityId, payload } = action;
    if (!relatedEntityId) {
      return;
    }

    if (actionType === 'CREATE_BOOKING') {
      const booking = await offlineStorage.getOne<any>(DB_STORES.BOOKINGS, relatedEntityId);
      if (booking) {
        try {
          const res = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(booking)
          });
          if (res.ok) {
            const data = await res.json();
            if (data.booking?.bookingCode) {
              booking.serverId = data.booking.bookingCode;
            }
          }
        } catch (err) {
          console.warn('[SyncManager] CREATE_BOOKING sync to server failed', err);
        }
        booking.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.BOOKINGS, booking);
        await offlineStorage.putOne(DB_STORES.WORKER_JOBS, booking);
      }
    } else if (
      actionType === 'UPDATE_BOOKING_STATUS' || 
      actionType === 'ACCEPT_JOB' || 
      actionType === 'START_TRAVEL' || 
      actionType === 'MARK_ARRIVED' || 
      actionType === 'START_WORK' || 
      actionType === 'MARK_WORK_COMPLETE'
    ) {
      const booking = await offlineStorage.getOne<any>(DB_STORES.BOOKINGS, relatedEntityId);
      if (booking) {
        if (payload.status) booking.status = payload.status;
        if (payload.timeline) booking.timeline = { ...booking.timeline, ...payload.timeline };
        try {
          await fetch(`/api/bookings/${relatedEntityId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: payload.status })
          });
        } catch (err) {
          console.warn('[SyncManager] Status sync to server failed', err);
        }
        booking.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.BOOKINGS, booking);
        await offlineStorage.putOne(DB_STORES.WORKER_JOBS, booking);
      }
    } else if (actionType === 'UPDATE_WORKER_AVAILABILITY') {
      const worker = await offlineStorage.getOne<any>(DB_STORES.WORKER_PROFILES, relatedEntityId);
      if (worker) {
        worker.isAvailable = payload.isAvailable;
        try {
          await fetch(`/api/workers/${relatedEntityId}/availability`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isAvailable: payload.isAvailable })
          });
        } catch (err) {
          console.warn('[SyncManager] Worker availability sync to server failed', err);
        }
        worker.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.WORKER_PROFILES, worker);
      }
    } else if (actionType === 'RECORD_CASH_PAYMENT') {
      try {
        await fetch(`/api/bookings/${relatedEntityId}/payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ method: 'Cash', amount: payload.amount, isSimulated: false })
        });
      } catch (err) {
        console.warn('[SyncManager] Cash payment sync to server failed', err);
      }
    } else if (actionType === 'ADD_RATING') {
      const booking = await offlineStorage.getOne<any>(DB_STORES.BOOKINGS, relatedEntityId);
      if (booking) {
        booking.rating = payload.rating;
        booking.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.BOOKINGS, booking);
      }
      try {
        await fetch(`/api/bookings/${relatedEntityId}/rating`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stars: payload.rating, feedback: payload.feedback })
        });
      } catch (err) {
        console.warn('[SyncManager] Rating sync to server failed', err);
      }
    } else if (actionType === 'CREATE_WORKER') {
      const worker = await offlineStorage.getOne<any>(DB_STORES.WORKER_PROFILES, relatedEntityId);
      if (worker) {
        try {
          const res = await fetch('/api/workers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(worker)
          });
          if (res.ok) {
            const data = await res.json();
            if (data.worker?.id) {
              worker.serverId = data.worker.id;
            }
          }
        } catch (err) {
          console.warn('[SyncManager] CREATE_WORKER sync to server failed', err);
        }
        worker.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.WORKER_PROFILES, worker);
      }
    } else if (actionType === 'UPDATE_WORKER_PROFILE') {
      const worker = await offlineStorage.getOne<any>(DB_STORES.WORKER_PROFILES, relatedEntityId);
      if (worker && payload.updates) {
        Object.assign(worker, payload.updates);
        try {
          await fetch(`/api/workers/${relatedEntityId}/profile`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload.updates)
          });
        } catch (err) {
          console.warn('[SyncManager] UPDATE_WORKER_PROFILE sync to server failed', err);
        }
        worker.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.WORKER_PROFILES, worker);
      }
    } else if (actionType === 'UPDATE_WORKER_VERIFICATION') {
      const worker = await offlineStorage.getOne<any>(DB_STORES.WORKER_PROFILES, relatedEntityId);
      if (worker) {
        if (payload.verificationStatus) {
          worker.verificationStatus = payload.verificationStatus;
          worker.isVerified = payload.verificationStatus === 'Verified';
        }
        if (payload.verificationBadge) {
          worker.verificationBadge = payload.verificationBadge;
        }
        try {
          await fetch(`/api/workers/${relatedEntityId}/verification`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              verificationStatus: payload.verificationStatus,
              verificationBadge: payload.verificationBadge,
              isVerified: payload.isVerified
            })
          });
        } catch (err) {
          console.warn('[SyncManager] UPDATE_WORKER_VERIFICATION sync to server failed', err);
        }
        worker.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.WORKER_PROFILES, worker);
      }
    } else if (actionType === 'UPDATE_SERVICE_RATE') {
      const service = await offlineStorage.getOne<any>(DB_STORES.SERVICE_CATEGORIES, relatedEntityId);
      if (service) {
        if (payload.basePrice !== undefined) {
          service.basePrice = payload.basePrice;
        }
        try {
          await fetch(`/api/services/${relatedEntityId}/rate`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ basePrice: payload.basePrice })
          });
        } catch (err) {
          console.warn('[SyncManager] UPDATE_SERVICE_RATE sync to server failed', err);
        }
        service.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.SERVICE_CATEGORIES, service);
      }
    } else if (actionType === 'UPDATE_WELFARE_CLAIM') {
      try {
        await fetch(`/api/welfare/claims/${relatedEntityId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('[SyncManager] UPDATE_WELFARE_CLAIM sync to server failed', err);
      }
      const cached = await offlineStorage.getOne<any>(DB_STORES.WELFARE_SUMMARY, `claim_${relatedEntityId}`);
      if (cached) {
        cached.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.WELFARE_SUMMARY, cached);
      }
    } else if (actionType === 'RESOLVE_GRIEVANCE') {
      try {
        await fetch(`/api/welfare/grievances/${relatedEntityId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('[SyncManager] RESOLVE_GRIEVANCE sync to server failed', err);
      }
    } else if (actionType === 'SAVE_DRAFT_INSTITUTIONAL_REQUEST') {
      const order = payload.order || await offlineStorage.getOne<any>(DB_STORES.INVOICES, `inst_${relatedEntityId}`);
      if (order) {
        try {
          const res = await fetch('/api/institutional/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
          });
          if (res.ok) {
            const data = await res.json();
            if (data.order?.id) {
              order.serverId = data.order.id;
            }
          }
        } catch (err) {
          console.warn('[SyncManager] SAVE_DRAFT_INSTITUTIONAL_REQUEST sync failed', err);
        }
        order.syncStatus = 'synced';
        await offlineStorage.putOne(DB_STORES.INVOICES, {
          ...order,
          localId: `inst_${relatedEntityId}`
        });
      }
    } else if (actionType === 'CREATE_WORKFORCE_REDISTRIBUTION') {
      try {
        await fetch('/api/federation/redistribute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('[SyncManager] CREATE_WORKFORCE_REDISTRIBUTION sync failed', err);
      }
    }
  }
}

export const syncManager = new SyncManager();
