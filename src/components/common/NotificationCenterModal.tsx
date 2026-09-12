import React from 'react';
import { Bell, X, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';
import { AppNotification, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllAsRead: () => void;
  currentLang?: LanguageCode;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  currentLang = 'en',
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">{t.notifications || 'Notification Center'}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onMarkAllAsRead}
              className="text-[11px] text-emerald-300 hover:text-emerald-200 font-semibold cursor-pointer"
            >
              {t.mark_all_read || 'Mark all read'}
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="p-4 overflow-y-auto divide-y divide-slate-100 space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`pt-3 first:pt-0 flex items-start gap-3 ${
                notif.read ? 'opacity-70' : 'opacity-100'
              }`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${
                notif.type === 'booking' ? 'bg-emerald-100 text-emerald-700' :
                notif.type === 'welfare' ? 'bg-rose-100 text-rose-700' :
                notif.type === 'payout' ? 'bg-blue-100 text-blue-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {notif.type === 'booking' && <ShieldCheck className="w-4 h-4" />}
                {notif.type === 'welfare' && <Sparkles className="w-4 h-4" />}
                {notif.type === 'payout' && <CreditCard className="w-4 h-4" />}
                {notif.type === 'alert' && <Bell className="w-4 h-4" />}
              </div>

              <div className="flex-1 space-y-0.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{notif.title}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{notif.timestamp}</span>
                </div>
                <p className="text-slate-600 leading-snug">{notif.message}</p>
                <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400 font-medium">
                  <span>Channel: {notif.channel}</span>
                  {!notif.read && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>Supported: Push • WhatsApp • SMS</span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold cursor-pointer"
          >
            {t.close || 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
