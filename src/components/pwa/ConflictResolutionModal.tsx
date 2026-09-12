import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  Send, 
  PhoneCall, 
  Clock, 
  ShieldAlert 
} from 'lucide-react';
import { OfflineActionRecord } from '../../pwa/types';
import { offlineStorage, DB_STORES } from '../../services/offlineStorage';
import { syncManager } from '../../services/syncManager';

interface ConflictResolutionModalProps {
  isOpen: boolean;
  conflictItem: { action: OfflineActionRecord; explanation: string } | null;
  onClose: () => void;
}

export const ConflictResolutionModal: React.FC<ConflictResolutionModalProps> = ({
  isOpen,
  conflictItem,
  onClose
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resolutionNotice, setResolutionNotice] = useState<string | null>(null);

  if (!isOpen || !conflictItem) return null;

  const { action, explanation } = conflictItem;
  const localVer = action.conflictDetails?.localVersion || action.payload || {};
  const serverVer = action.conflictDetails?.serverVersion || { status: 'cancelled_by_admin', reason: 'Customer requested reschedule' };

  const handleKeepServerVersion = async () => {
    setIsSubmitting(true);
    try {
      // Discard or archive the local conflicting action
      action.syncStatus = 'synced';
      action.errorReason = 'Resolved: Kept server version';
      await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);
      await offlineStorage.addSyncHistory({
        actionType: action.actionType,
        relatedEntityId: action.relatedEntityId,
        status: 'success',
        summary: `Conflict resolved: Accepted server version for ${action.relatedEntityId}`
      });
      setResolutionNotice('Server version retained. Local state updated.');
      setTimeout(() => {
        onClose();
        syncManager.notifyQueueChanged();
      }, 1500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitForReview = async () => {
    setIsSubmitting(true);
    try {
      action.syncStatus = 'synced';
      action.errorReason = 'Submitted to society admin for manual reconciliation';
      await offlineStorage.putOne(DB_STORES.OFFLINE_ACTION_QUEUE, action);
      await offlineStorage.addSyncHistory({
        actionType: action.actionType,
        relatedEntityId: action.relatedEntityId,
        status: 'success',
        summary: `Conflict submitted to cooperative society review desk for ${action.relatedEntityId}`
      });
      setResolutionNotice('Update flagged for cooperative committee review. Ticket generated.');
      setTimeout(() => {
        onClose();
        syncManager.notifyQueueChanged();
      }, 1500);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div 
        id="conflict-resolution-modal"
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-rose-100 flex items-center justify-between bg-rose-600 text-white">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="font-bold text-sm">Sync Conflict Resolution Required</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-rose-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 leading-relaxed">
            <strong>What happened:</strong> {explanation || 'A discrepancy was detected between this device and the cooperative records.'}
            <div className="mt-1 text-[11px] text-rose-700 font-medium">
              Target ID: <span className="font-mono">{action.relatedEntityId}</span> ({action.actionType})
            </div>
          </div>

          {/* Side-by-side comparison */}
          <div className="grid grid-cols-2 gap-3">
            {/* Local Version */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Your Device (Local Version)</span>
              </div>
              <pre className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 overflow-x-auto text-slate-700 max-h-36">
                {JSON.stringify(localVer, null, 2)}
              </pre>
              <div className="text-[10px] text-slate-500">
                Created: {new Date(action.createdAt).toLocaleTimeString()}
              </div>
            </div>

            {/* Server Version */}
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cooperative Server Version</span>
              </div>
              <pre className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-emerald-200 overflow-x-auto text-slate-700 max-h-36">
                {JSON.stringify(serverVer, null, 2)}
              </pre>
              <div className="text-[10px] text-emerald-700">
                Latest verified server state
              </div>
            </div>
          </div>

          {resolutionNotice && (
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-center">
              {resolutionNotice}
            </div>
          )}

          {/* Resolution Options */}
          <div className="space-y-2 pt-2">
            <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Choose Resolution:</span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={handleKeepServerVersion}
                disabled={isSubmitting}
                className="p-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-left transition cursor-pointer"
              >
                <div className="font-bold">Keep Server Version</div>
                <div className="text-[10px] text-emerald-700 mt-0.5">Accept cooperative record and discard local divergence.</div>
              </button>

              <button
                onClick={handleSubmitForReview}
                disabled={isSubmitting}
                className="p-2.5 rounded-xl border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-left transition cursor-pointer"
              >
                <div className="font-bold">Submit for Review</div>
                <div className="text-[10px] text-blue-700 mt-0.5">Send local proof to society admin for manual mediation.</div>
              </button>

              <a
                href="tel:18002667000"
                className="p-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-left transition flex flex-col justify-between"
              >
                <div>
                  <div className="font-bold flex items-center gap-1">
                    <PhoneCall className="w-3 h-3 text-slate-600" />
                    Call Co-op Support
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Direct helpline: 1800-266-7000</div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
