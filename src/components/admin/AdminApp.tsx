import React, { useState } from 'react';
import { Worker, Booking, ServiceCategory, BookingStatus, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { AdminOverview } from './AdminOverview';
import { AdminWorkerManagement } from './AdminWorkerManagement';
import { AdminBookingManagement } from './AdminBookingManagement';
import { AdminServiceManagement } from './AdminServiceManagement';
import { AdminAiForecasting } from './AdminAiForecasting';
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  Grid, 
  Sparkles,
  Building2,
} from 'lucide-react';

export type AdminTab = 'overview' | 'workers' | 'bookings' | 'services' | 'forecasting';

interface AdminAppProps {
  workers: Worker[];
  bookings: Booking[];
  services: ServiceCategory[];
  currentLang?: LanguageCode;
  onAddNewWorker: (worker: Worker) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onUpdateServiceRate: (serviceId: string, newRate: number) => void;
  onUpdateWorkerVerification?: (workerId: string, status: 'Pending' | 'Verified' | 'Rejected', badge?: string) => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({
  workers,
  bookings,
  services,
  currentLang = 'en',
  onAddNewWorker,
  onUpdateBookingStatus,
  onUpdateServiceRate,
  onUpdateWorkerVerification,
}) => {
  const [currentTab, setCurrentTab] = useState<AdminTab>('overview');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative">
      {/* Top Banner */}
      <div className="bg-slate-950 text-slate-100 text-[11px] px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-1.5 font-medium">
          <Building2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t.app_name || 'Co-op Connect'} Labour Cooperative Federation • {t.role_society_admin || 'Society Admin'} Registry Desk</span>
        </div>
        <span className="text-[10px] text-slate-400">
          Platform Portal Version 2026.1
        </span>
      </div>

      {/* Admin Tab Header Navigation Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-14 z-30 px-4 sm:px-6 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto py-2">
          <button
            onClick={() => setCurrentTab('overview')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentTab === 'overview'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>{t.nav_overview || 'Overview'}</span>
          </button>

          <button
            onClick={() => setCurrentTab('workers')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentTab === 'workers'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t.nav_workers || 'Worker Registry'}</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-900 px-1.5 py-0.2 rounded-full">
              {workers.length}
            </span>
          </button>

          <button
            onClick={() => setCurrentTab('bookings')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentTab === 'bookings'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>{t.nav_bookings || 'Work Orders & Disputes'}</span>
            <span className="text-[10px] bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded-full">
              {bookings.length}
            </span>
          </button>

          <button
            onClick={() => setCurrentTab('services')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentTab === 'services'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>{t.nav_tariffs || 'Tariffs & Catalog'}</span>
          </button>

          <button
            onClick={() => setCurrentTab('forecasting')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentTab === 'forecasting'
                ? 'bg-gradient-to-r from-amber-600 to-emerald-700 text-white shadow-sm'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{t.nav_forecasting || 'AI Demand Forecast'}</span>
            <span className="text-[10px] bg-amber-200 text-amber-950 px-1.5 py-0.2 rounded-full font-bold">
              Smart
            </span>
          </button>
        </div>
      </div>

      {/* Main Admin Content */}
      <div className="flex-1 p-4 sm:p-6 max-w-6xl mx-auto w-full">
        {currentTab === 'overview' && (
          <AdminOverview
            workers={workers}
            bookings={bookings}
            services={services}
            onNavigateTab={(tab) => setCurrentTab(tab as AdminTab)}
          />
        )}

        {currentTab === 'workers' && (
          <AdminWorkerManagement
            workers={workers}
            onAddNewWorker={onAddNewWorker}
            onUpdateVerificationStatus={onUpdateWorkerVerification}
          />
        )}

        {currentTab === 'bookings' && (
          <AdminBookingManagement
            bookings={bookings}
            workers={workers}
            onUpdateStatus={onUpdateBookingStatus}
          />
        )}

        {currentTab === 'services' && (
          <AdminServiceManagement
            services={services}
            onUpdateServiceRate={onUpdateServiceRate}
          />
        )}

        {currentTab === 'forecasting' && (
          <AdminAiForecasting />
        )}
      </div>
    </div>
  );
};
