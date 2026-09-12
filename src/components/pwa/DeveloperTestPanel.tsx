import React, { useState } from 'react';
import { 
  Bug, 
  WifiOff, 
  Wifi, 
  WifiLow, 
  PlusCircle, 
  RefreshCw, 
  AlertTriangle, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  X,
  Database
} from 'lucide-react';
import { syncManager } from '../../services/syncManager';
import { offlineStorage } from '../../services/offlineStorage';

interface DeveloperTestPanelProps {
  onOpenSyncQueue?: () => void;
  onOpenStorage?: () => void;
}

export const DeveloperTestPanel: React.FC<DeveloperTestPanelProps> = ({
  onOpenSyncQueue,
  onOpenStorage
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSim, setActiveSim] = useState<'online' | 'offline' | 'weak'>('online');
  const [failSim, setFailSim] = useState(false);
  const [conflictSim, setConflictSim] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // In standard production builds, this would check process.env.NODE_ENV === 'production'
  // But for dev & review testing in AI Studio iframe preview, allow easy toggling

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleSetState = (state: 'online' | 'offline' | 'weak') => {
    setActiveSim(state);
    syncManager.setSimulatedState(state);
    showToast(`Network mode set to: ${state.toUpperCase()}`);
  };

  const handleToggleFailures = () => {
    const next = !failSim;
    setFailSim(next);
    syncManager.setSimulateFailures(next);
    showToast(`Simulated Sync Failures: ${next ? 'ON' : 'OFF'}`);
  };

  const handleToggleConflict = () => {
    const next = !conflictSim;
    setConflictSim(next);
    syncManager.setSimulateConflict(next);
    showToast(`Simulated Conflict on next sync: ${next ? 'ON' : 'OFF'}`);
  };

  const handleAddFakeAction = async () => {
    const testId = `test_booking_${Math.floor(1000 + Math.random() * 9000)}`;
    await offlineStorage.enqueueAction({
      idempotencyKey: `idemp_test_${Date.now()}_${Math.random()}`,
      actionType: 'UPDATE_BOOKING_STATUS',
      relatedEntityId: testId,
      relatedEntityType: 'booking',
      payload: { status: 'service_started', note: 'Simulated worker step recorded in field' }
    });
    await syncManager.notifyQueueChanged();
    showToast(`Added fake queued action for ${testId}`);
  };

  const handleTriggerSync = async () => {
    showToast('Triggering sync engine...');
    const result = await syncManager.triggerManualSync();
    showToast(`Sync finished: ${result.syncedCount} synced, ${result.failedCount} failed, ${result.conflictCount} conflicts`);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          id="dev-test-panel-toggle-btn"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-900 text-white rounded-full text-xs font-bold shadow-lg border border-slate-700 backdrop-blur-xs transition cursor-pointer select-none"
        >
          <Bug className="w-3.5 h-3.5 text-amber-400" />
          <span>Dev PWA Lab</span>
        </button>
      ) : (
        <div 
          id="dev-test-panel-container"
          className="w-80 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Bug className="w-4 h-4 text-amber-400" />
              <h4 className="font-bold text-xs text-white">PWA Offline Test Lab</h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {feedback && (
            <div className="p-2 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold text-center">
              {feedback}
            </div>
          )}

          {/* Network State Toggles */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Force Network State</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => handleSetState('online')}
                id="dev-force-online-btn"
                className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border transition cursor-pointer ${
                  activeSim === 'online' 
                    ? 'bg-emerald-600 border-emerald-400 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Wifi className="w-3 h-3" /> Online
              </button>

              <button
                onClick={() => handleSetState('weak')}
                id="dev-force-weak-btn"
                className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border transition cursor-pointer ${
                  activeSim === 'weak' 
                    ? 'bg-amber-600 border-amber-400 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <WifiLow className="w-3 h-3" /> Weak
              </button>

              <button
                onClick={() => handleSetState('offline')}
                id="dev-force-offline-btn"
                className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border transition cursor-pointer ${
                  activeSim === 'offline' 
                    ? 'bg-rose-600 border-rose-400 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <WifiOff className="w-3 h-3" /> Offline
              </button>
            </div>
          </div>

          {/* Action Injections & Simulators */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Simulations & Injection</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={handleAddFakeAction}
                id="dev-add-fake-action-btn"
                className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-medium flex items-center gap-1.5 text-slate-200 cursor-pointer"
              >
                <PlusCircle className="w-3 h-3 text-emerald-400" />
                Add Pending Job
              </button>

              <button
                onClick={handleTriggerSync}
                id="dev-trigger-sync-btn"
                className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-medium flex items-center gap-1.5 text-slate-200 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-blue-400" />
                Trigger Sync
              </button>

              <button
                onClick={handleToggleFailures}
                id="dev-simulate-failure-btn"
                className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer ${
                  failSim 
                    ? 'bg-rose-950 border-rose-600 text-rose-300' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <AlertTriangle className="w-3 h-3 text-rose-400" />
                Failures: {failSim ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={handleToggleConflict}
                id="dev-simulate-conflict-btn"
                className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer ${
                  conflictSim 
                    ? 'bg-purple-950 border-purple-600 text-purple-300' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <AlertCircle className="w-3 h-3 text-purple-400" />
                Conflict: {conflictSim ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
            {onOpenSyncQueue && (
              <button
                onClick={onOpenSyncQueue}
                className="text-slate-300 hover:text-emerald-400 font-semibold underline cursor-pointer"
              >
                Open Queue Modal
              </button>
            )}

            {onOpenStorage && (
              <button
                onClick={onOpenStorage}
                className="text-slate-300 hover:text-blue-400 font-semibold underline cursor-pointer"
              >
                Inspect Storage
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
