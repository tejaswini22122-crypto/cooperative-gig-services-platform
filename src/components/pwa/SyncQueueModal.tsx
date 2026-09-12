import React, { useState, useEffect } from 'react';
import { 
  X, 
  RefreshCw, 
  Trash2, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Key, 
  FileText,
  AlertCircle 
} from 'lucide-react';
import { OfflineActionRecord } from '../../pwa/types';
import { offlineStorage, DB_STORES } from '../../services/offlineStorage';
import { syncManager } from '../../services/syncManager';

interface SyncQueueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SyncQueueModal: React.FC<SyncQueueModalProps> = ({ isOpen, onClose }) => {
  const [actions, setActions] = useState<OfflineActionRecord[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSyncingSingle, setIsSyncingSingle] = useState<string | null>(null);

  const loadQueue = async () => {
    const all = await offlineStorage.getAll<OfflineActionRecord>(DB_STORES.OFFLINE_ACTION_QUEUE);
    setActions(all.sort((a, b) => b.deviceTimestamp - a.deviceTimestamp));
  };

  useEffect(() => {
    if (isOpen) {
      loadQueue();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRetryItem = async (action: OfflineActionRecord) => {
    setIsSyncingSingle(action.localId);
    try {
      action.syncStatus = 'pending';
      action.errorReason = undefined;
      await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);
      await syncManager.triggerManualSync();
      await loadQueue();
    } finally {
      setIsSyncingSingle(null);
    }
  };

  const handleDeleteItem = async (localId: string) => {
    await offlineStorage.deleteOne(DB_STORES.OFFLINE_ACTION_QUEUE, localId);
    setConfirmDeleteId(null);
    await syncManager.notifyQueueChanged();
    await loadQueue();
  };

  const getStatusBadge = (status: OfflineActionRecord['syncStatus']) => {
    switch (status) {
      case 'synced':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Synced
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3" /> Pending Sync
          </span>
        );
      case 'syncing':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
            <RefreshCw className="w-3 h-3 animate-spin" /> Syncing
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
            <AlertTriangle className="w-3 h-3" /> Failed
          </span>
        );
      case 'conflict':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
            <AlertCircle className="w-3 h-3" /> Conflict
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        id="sync-queue-modal"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">Offline Action Queue & Idempotency Log</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-3">
          <div className="text-xs text-slate-500 mb-2">
            Actions queued while offline or during weak connectivity are stored with cryptographically unique idempotency keys to ensure zero-duplicate processing when connectivity is restored.
          </div>

          {actions.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-semibold text-slate-700">All actions are synchronized</p>
              <p className="text-xs text-slate-500 mt-1">No items pending transmission in local storage.</p>
            </div>
          ) : (
            actions.map((act) => (
              <div 
                key={act.localId}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{act.actionType}</span>
                    {getStatusBadge(act.syncStatus)}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(act.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-1 truncate">
                    <FileText className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-500">Target ID:</span>
                    <span className="font-mono text-slate-800 truncate">{act.relatedEntityId}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-500">Retries:</span>
                    <span className="font-semibold text-slate-700">{act.retryCount}</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1 truncate text-[10px] text-slate-400">
                    <Key className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="font-mono truncate">{act.idempotencyKey}</span>
                  </div>
                </div>

                {act.errorReason && (
                  <div className="p-2 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[11px] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    <span><strong>Sync Error:</strong> {act.errorReason}</span>
                  </div>
                )}

                {/* Actions & Delete Confirmation */}
                <div className="pt-1 flex items-center justify-between">
                  {confirmDeleteId === act.localId ? (
                    <div className="flex items-center gap-2 w-full justify-end bg-rose-50 p-1.5 rounded-lg border border-rose-200">
                      <span className="text-[11px] text-rose-700 font-semibold">Permanently discard unsynced draft?</span>
                      <button
                        onClick={() => handleDeleteItem(act.localId)}
                        className="px-2 py-0.5 bg-rose-600 text-white rounded font-bold text-[11px] hover:bg-rose-700 cursor-pointer"
                      >
                        Confirm Discard
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded font-medium text-[11px] hover:bg-slate-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <button
                        onClick={() => setConfirmDeleteId(act.localId)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 transition cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Discard draft
                      </button>

                      {act.syncStatus !== 'synced' && (
                        <button
                          onClick={() => handleRetryItem(act)}
                          disabled={isSyncingSingle === act.localId}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${isSyncingSingle === act.localId ? 'animate-spin' : ''}`} />
                          Retry Now
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">{actions.length} total records logged</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
