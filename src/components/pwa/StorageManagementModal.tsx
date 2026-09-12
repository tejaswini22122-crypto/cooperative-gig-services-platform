import React, { useState, useEffect } from 'react';
import { 
  HardDrive, 
  X, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw, 
  FileText, 
  Image as ImageIcon, 
  BookOpen, 
  Layers 
} from 'lucide-react';
import { StorageBreakdown } from '../../pwa/types';
import { offlineStorage } from '../../services/offlineStorage';

interface StorageManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StorageManagementModal: React.FC<StorageManagementModalProps> = ({ isOpen, onClose }) => {
  const [breakdown, setBreakdown] = useState<StorageBreakdown | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const loadStorage = async () => {
    const data = await offlineStorage.estimateStorageBreakdown();
    setBreakdown(data);
  };

  useEffect(() => {
    if (isOpen) {
      loadStorage();
      setShowConfirmClear(false);
      setClearedNotice(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClearCacheSafe = async (clearPending: boolean) => {
    setIsClearing(true);
    try {
      await offlineStorage.clearCache(!clearPending);
      setClearedNotice(true);
      setShowConfirmClear(false);
      await loadStorage();
      setTimeout(() => setClearedNotice(false), 3000);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        id="storage-management-modal"
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">Device Storage & Cache Manager</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          {/* Main Size Meter */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Total Local Offline Footprint</span>
              <div className="text-2xl font-black text-slate-900 mt-0.5">
                {breakdown?.totalEstimatedFormatted || 'Calculating...'}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                IndexedDB structured stores + Service Worker static shell cache
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <HardDrive className="w-6 h-6" />
            </div>
          </div>

          {/* Breakdown Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900">{breakdown?.cachedBookingsCount || 0}</div>
                <div className="text-[10px] text-slate-500">Cached Bookings & Jobs</div>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900">{breakdown?.pendingPhotosCount || 0}</div>
                <div className="text-[10px] text-slate-500">Photos Waiting to Upload</div>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900">{breakdown?.cachedCategoriesCount || 0}</div>
                <div className="text-[10px] text-slate-500">Service Categories</div>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900">{breakdown?.cachedTrainingCount || 0}</div>
                <div className="text-[10px] text-slate-500">Downloaded Training Modules</div>
              </div>
            </div>
          </div>

          {clearedNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Reference cache cleaned and refreshed safely!</span>
            </div>
          )}

          {/* Clear Cache Section */}
          <div className="pt-2">
            {!showConfirmClear ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <div className="font-bold text-slate-800">Clear Static Cache</div>
                  <div className="text-[11px] text-slate-500">
                    Removes cached catalogs and training. Preserves unsynced booking drafts.
                  </div>
                </div>
                <button
                  onClick={() => setShowConfirmClear(true)}
                  id="btn-clear-cache-prompt"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  Clear Cache
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
                <div className="flex items-start gap-2 text-rose-900">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-xs">Confirm Cache Deletion</div>
                    <div className="text-[11px] text-rose-800 mt-0.5 leading-relaxed">
                      Do you want to clear the reference cache while keeping your {breakdown?.pendingActionsCount || 0} unsynced pending offline updates safe?
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-medium text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleClearCacheSafe(false)}
                    disabled={isClearing}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs"
                  >
                    {isClearing ? 'Clearing...' : 'Clean Cache (Keep Pending)'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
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
