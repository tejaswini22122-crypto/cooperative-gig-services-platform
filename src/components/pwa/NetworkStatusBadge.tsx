import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiLow, 
  CloudOff, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { NetworkStatusType } from '../../pwa/types';
import { syncManager } from '../../services/syncManager';

interface NetworkStatusBadgeProps {
  onOpenDrawer?: () => void;
  className?: string;
  isHeaderPill?: boolean;
}

export const NetworkStatusBadge: React.FC<NetworkStatusBadgeProps> = ({
  onOpenDrawer,
  className = '',
  isHeaderPill = false
}) => {
  const [status, setStatus] = useState<NetworkStatusType>(syncManager.getStatus());
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const unsubStatus = syncManager.subscribeStatus((newStatus) => {
      setStatus(newStatus);
    });

    const unsubQueue = syncManager.subscribeQueue((count) => {
      setPendingCount(count);
    });

    return () => {
      unsubStatus();
      unsubQueue();
    };
  }, []);

  const getStatusConfig = () => {
    switch (status) {
      case 'online':
        return {
          label: 'Online',
          message: 'All services are available.',
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
          dot: 'bg-emerald-500',
          icon: <Wifi className="w-3.5 h-3.5 text-emerald-600" />
        };
      case 'weak_connection':
        return {
          label: 'Weak connection',
          message: 'Some updates may take longer.',
          bg: 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100',
          dot: 'bg-amber-500',
          icon: <WifiLow className="w-3.5 h-3.5 text-amber-600" />
        };
      case 'offline':
        return {
          label: 'Offline mode',
          message: 'Your changes will be saved and synced automatically when you reconnect.',
          bg: 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200',
          dot: 'bg-slate-500',
          icon: <CloudOff className="w-3.5 h-3.5 text-slate-600" />
        };
      case 'syncing':
        return {
          label: 'Syncing',
          message: 'Uploading your saved updates.',
          bg: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100',
          dot: 'bg-blue-500',
          icon: <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" />
        };
      case 'sync_complete':
        return {
          label: 'All changes synced',
          message: 'Your data is up to date.',
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
          dot: 'bg-emerald-500',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        };
      case 'sync_failed':
        return {
          label: 'Sync needs attention',
          message: 'Some items could not be synced. Tap to retry.',
          bg: 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100',
          dot: 'bg-rose-500',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
        };
    }
  };

  const config = getStatusConfig();

  if (isHeaderPill) {
    return (
      <button
        onClick={onOpenDrawer}
        id="network-status-header-pill"
        title={config.message}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-xs transition cursor-pointer select-none whitespace-nowrap ${config.bg} ${className}`}
      >
        {config.icon}
        <span className="text-[11px] sm:text-xs font-semibold">{config.label}</span>
        {pendingCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-white text-[10px] font-bold">
            {pendingCount}
          </span>
        )}
      </button>
    );
  }

  // Full banner / top status badge
  return (
    <div 
      id="network-status-top-banner"
      className={`w-full py-1.5 px-4 border-b text-xs flex flex-wrap items-center justify-between gap-2 transition-colors duration-200 ${config.bg} ${className}`}
    >
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${config.dot} ${status === 'syncing' ? 'animate-ping' : ''}`} />
        <span className="font-bold flex items-center gap-1.5">
          {config.icon}
          {config.label}:
        </span>
        <span className="opacity-90">{config.message}</span>
      </div>

      <div className="flex items-center gap-2">
        {pendingCount > 0 && (
          <span className="px-2 py-0.5 rounded-md bg-white/80 font-bold border border-current text-[11px]">
            {pendingCount} pending {pendingCount === 1 ? 'action' : 'actions'}
          </span>
        )}
        {onOpenDrawer && (
          <button
            onClick={onOpenDrawer}
            id="network-status-details-btn"
            className="font-bold underline underline-offset-2 hover:opacity-80 cursor-pointer ml-1 text-[11px]"
          >
            Connection details & queue →
          </button>
        )}
      </div>
    </div>
  );
};
