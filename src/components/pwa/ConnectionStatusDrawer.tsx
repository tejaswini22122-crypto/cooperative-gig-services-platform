import React, { useState, useEffect } from 'react';
import { 
  X, 
  Wifi, 
  WifiLow, 
  CloudOff, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  Briefcase, 
  Image as ImageIcon, 
  Clock, 
  Trash2, 
  HelpCircle,
  HardDrive
} from 'lucide-react';
import { NetworkStatusType, OfflineActionRecord, PendingPhotoUpload, SyncHistoryEntry } from '../../pwa/types';
import { syncManager } from '../../services/syncManager';
import { offlineStorage, DB_STORES } from '../../services/offlineStorage';

interface ConnectionStatusDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSyncQueueModal?: () => void;
  onOpenStorageModal?: () => void;
}

export const ConnectionStatusDrawer: React.FC<ConnectionStatusDrawerProps> = ({
  isOpen,
  onClose,
  onOpenSyncQueueModal,
  onOpenStorageModal
}) => {
  const [status, setStatus] = useState<NetworkStatusType>(syncManager.getStatus());
  const [lastSync, setLastSync] = useState<Date | null>(syncManager.getLastSyncTime());
  const [pendingActions, setPendingActions] = useState<OfflineActionRecord[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhotoUpload[]>([]);
  const [syncHistory, setSyncHistory] = useState<SyncHistoryEntry[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);

  const loadData = async () => {
    const actions = await offlineStorage.getPendingActions();
    const allPhotos = await offlineStorage.getAll<PendingPhotoUpload>(DB_STORES.PENDING_PHOTO_UPLOADS);
    const history = await offlineStorage.getAll<SyncHistoryEntry>(DB_STORES.SYNC_HISTORY);
    
    setPendingActions(actions);
    setPendingPhotos(allPhotos.filter((p) => p.syncStatus === 'pending' || p.syncStatus === 'failed'));
    setSyncHistory(history.slice(-10).reverse());
    setLastSync(syncManager.getLastSyncTime());
  };

  useEffect(() => {
    if (!isOpen) return;

    loadData();

    const unsubStatus = syncManager.subscribeStatus((newStatus) => {
      setStatus(newStatus);
      setLastSync(syncManager.getLastSyncTime());
    });

    const unsubQueue = syncManager.subscribeQueue(() => {
      loadData();
    });

    return () => {
      unsubStatus();
      unsubQueue();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const pendingBookingsCount = pendingActions.filter((a) => a.actionType === 'CREATE_BOOKING').length;
  const pendingJobUpdatesCount = pendingActions.filter(
    (a) => a.relatedEntityType === 'job' || a.actionType.includes('JOB') || a.actionType.includes('TRAVEL') || a.actionType.includes('WORK')
  ).length;
  const pendingPhotosCount = pendingPhotos.length;
  const totalPending = pendingActions.length + pendingPhotosCount;

  const handleRetryAll = async () => {
    setIsRetrying(true);
    try {
      await syncManager.triggerManualSync();
      await loadData();
    } finally {
      setIsRetrying(false);
    }
  };

  const handleClearCompletedHistory = async () => {
    await offlineStorage.clearCompletedSyncHistory();
    await loadData();
  };

  const getStatusDisplay = () => {
    switch (status) {
      case 'online':
        return {
          title: 'Online',
          desc: 'Connected to Co-op Connect cooperative network. All services and live dispatching are active.',
          icon: <Wifi className="w-5 h-5 text-emerald-600" />,
          badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300'
        };
      case 'weak_connection':
        return {
          title: 'Weak Connection',
          desc: 'High packet latency detected. Actions will be saved locally first for safety.',
          icon: <WifiLow className="w-5 h-5 text-amber-600" />,
          badgeBg: 'bg-amber-100 text-amber-900 border-amber-300'
        };
      case 'offline':
        return {
          title: 'Offline Mode Active',
          desc: 'No cellular or Wi-Fi connection. All changes are stored locally in IndexedDB and will sync automatically when reconnected.',
          icon: <CloudOff className="w-5 h-5 text-slate-600" />,
          badgeBg: 'bg-slate-200 text-slate-800 border-slate-300'
        };
      case 'syncing':
        return {
          title: 'Syncing Updates',
          desc: 'Uploading saved bookings, job timestamps, and photo proofs to the cooperative server.',
          icon: <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />,
          badgeBg: 'bg-blue-100 text-blue-800 border-blue-300'
        };
      case 'sync_complete':
        return {
          title: 'All Changes Synced',
          desc: 'Local database is fully synchronized with cooperative records.',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
          badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300'
        };
      case 'sync_failed':
        return {
          title: 'Sync Needs Attention',
          desc: 'One or more items encountered an error during transmission. Review the queue below.',
          icon: <AlertTriangle className="w-5 h-5 text-rose-600" />,
          badgeBg: 'bg-rose-100 text-rose-800 border-rose-300'
        };
    }
  };

  const statusInfo = getStatusDisplay();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div 
        id="connection-status-drawer"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <Wifi className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-base">Network & Sync Status</h2>
          </div>
          <button
            onClick={onClose}
            id="close-connection-drawer-btn"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Current Status Card */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current State</span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeBg}`}>
                {statusInfo.icon}
                {statusInfo.title}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{statusInfo.desc}</p>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Last successful sync:
              </span>
              <span className="font-semibold text-slate-700">
                {lastSync ? lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Not yet synced'}
              </span>
            </div>
          </div>

          {/* Pending Sync Summary */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <span>Pending Outbox</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {totalPending}
                </span>
              </h3>
              {totalPending > 0 && (
                <button
                  onClick={handleRetryAll}
                  disabled={isRetrying || status === 'offline'}
                  id="drawer-retry-all-btn"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
                  {isRetrying ? 'Syncing...' : 'Retry All'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-lg border border-slate-200 bg-white text-center">
                <Calendar className="w-4 h-4 mx-auto mb-1 text-slate-600" />
                <div className="text-lg font-extrabold text-slate-900">{pendingBookingsCount}</div>
                <div className="text-[10px] text-slate-500 font-medium">Bookings</div>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-white text-center">
                <Briefcase className="w-4 h-4 mx-auto mb-1 text-slate-600" />
                <div className="text-lg font-extrabold text-slate-900">{pendingJobUpdatesCount}</div>
                <div className="text-[10px] text-slate-500 font-medium">Job Steps</div>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-white text-center">
                <ImageIcon className="w-4 h-4 mx-auto mb-1 text-slate-600" />
                <div className="text-lg font-extrabold text-slate-900">{pendingPhotosCount}</div>
                <div className="text-[10px] text-slate-500 font-medium">Photos</div>
              </div>
            </div>

            {totalPending > 0 && onOpenSyncQueueModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenSyncQueueModal();
                }}
                id="view-detailed-queue-btn"
                className="w-full mt-2.5 py-2 px-3 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 text-center transition cursor-pointer"
              >
                Inspect detailed action items & idempotency keys →
              </button>
            )}
          </div>

          {/* Quick Storage & Tools */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            {onOpenStorageModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenStorageModal();
                }}
                id="drawer-storage-manager-btn"
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
              >
                <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
                Storage usage & cache
              </button>
            )}

            {syncHistory.length > 0 && (
              <button
                onClick={handleClearCompletedHistory}
                id="drawer-clear-history-btn"
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Clear completed history
              </button>
            )}
          </div>

          {/* Recent Sync History */}
          {syncHistory.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Recent Sync Audit Log</h4>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {syncHistory.map((item) => (
                  <div key={item.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate">
                      {item.status === 'success' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span className="truncate text-slate-700">{item.summary}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Help & Offline Rules Explainer */}
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <HelpCircle className="w-4 h-4 text-emerald-700" />
              <span>How Co-op Connect Works Offline</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-emerald-900/90 leading-relaxed">
              <li>Bookings and worker job updates are written directly to high-speed local <strong>IndexedDB</strong>.</li>
              <li>Every action receives an <strong>idempotency key</strong> to guarantee duplicate tasks are never submitted.</li>
              <li>Images are compressed on-device before queuing.</li>
              <li>When cellular connection returns, the sync manager automatically resumes transmission in order.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition cursor-pointer"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};
