import React, { useState, useEffect } from 'react';
import { Worker, Booking, BookingStatus, LanguageCode } from '../../types';
import { TRANSLATIONS, getTranslatedServiceName } from '../../data/translations';
import { WorkerDashboard } from './WorkerDashboard';
import { JobRequestModal } from './JobRequestModal';
import { ActiveJobView } from './ActiveJobView';
import { WorkerEarnings } from './WorkerEarnings';
import { WorkerWelfareSection } from './WorkerWelfareSection';
import { WorkerProfileTab } from './WorkerProfileTab';
import { WorkerAvailabilityTab } from './WorkerAvailabilityTab';
import { 
  LayoutDashboard, 
  TrendingUp, 
  HeartHandshake, 
  User, 
  Clock, 
} from 'lucide-react';

export type WorkerTab = 'dashboard' | 'active_job' | 'earnings' | 'welfare' | 'availability' | 'profile';

interface WorkerAppProps {
  worker: Worker;
  bookings: Booking[];
  currentLang: LanguageCode;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onAcceptIncomingJob: (booking: Booking) => void;
  onRejectIncomingJob: (bookingId: string) => void;
  onToggleAvailability?: (workerId: string, isAvailable: boolean) => void;
  onUpdateProfile?: (updatedWorker: Worker) => void;
}

export const WorkerApp: React.FC<WorkerAppProps> = ({
  worker,
  bookings,
  currentLang,
  onUpdateBookingStatus,
  onAcceptIncomingJob,
  onRejectIncomingJob,
  onToggleAvailability,
  onUpdateProfile,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [currentTab, setCurrentTab] = useState<WorkerTab>('dashboard');
  const [isOnline, setIsOnline] = useState<boolean>(worker.isAvailable ?? true);

  useEffect(() => {
    if (worker.isAvailable !== undefined) {
      setIsOnline(worker.isAvailable);
    }
  }, [worker.isAvailable]);

  const handleToggleOnline = () => {
    const nextState = !isOnline;
    setIsOnline(nextState);
    if (onToggleAvailability) {
      onToggleAvailability(worker.id, nextState);
    }
  };
  const [incomingRequest, setIncomingRequest] = useState<Booking | undefined>(
    bookings.find((b) => b.status === 'confirmed')
  );

  // Active ongoing job
  const activeBooking = bookings.find(
    (b) => b.workerId === worker.id && (b.status === 'assigned' || b.status === 'on_the_way' || b.status === 'service_started')
  );

  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState<Booking | undefined>(activeBooking);

  const handleAcceptRequest = (booking: Booking) => {
    onAcceptIncomingJob(booking);
    setIncomingRequest(undefined);
    setSelectedBookingForDetail(booking);
    setCurrentTab('active_job');
  };

  const handleRejectRequest = (bookingId: string) => {
    onRejectIncomingJob(bookingId);
    setIncomingRequest(undefined);
  };

  const handleViewJobDetails = (booking: Booking) => {
    setSelectedBookingForDetail(booking);
    setCurrentTab('active_job');
  };

  const handleJobCompleted = (bookingId: string) => {
    onUpdateBookingStatus(bookingId, 'completed');
    setCurrentTab('earnings');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative">
      {/* Top Banner Context */}
      <div className="bg-slate-900 text-slate-100 text-[11px] px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-1.5 font-medium">
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
          <span>{t.role_worker}: <strong>{worker.name}</strong> ({getTranslatedServiceName(worker.primarySkill, currentLang)})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-400/30">
            {t.cooperative_member || 'Cooperative Member'}: {worker.welfare.membershipId}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-3 sm:p-5 max-w-4xl mx-auto w-full mb-16">
        {currentTab === 'dashboard' && (
          <WorkerDashboard
            worker={worker}
            activeBooking={activeBooking}
            pendingRequest={incomingRequest}
            isOnline={isOnline}
            currentLang={currentLang}
            onToggleOnline={handleToggleOnline}
            onViewJobDetails={handleViewJobDetails}
            onViewIncomingRequest={(req) => setIncomingRequest(req)}
            onNavigateToTab={(tab) => setCurrentTab(tab as WorkerTab)}
          />
        )}

        {currentTab === 'active_job' && selectedBookingForDetail && (
          <ActiveJobView
            booking={selectedBookingForDetail}
            currentLang={currentLang}
            onBack={() => setCurrentTab('dashboard')}
            onUpdateStatus={(id, st) => onUpdateBookingStatus(id, st)}
            onJobCompleted={handleJobCompleted}
          />
        )}

        {currentTab === 'earnings' && (
          <WorkerEarnings
            worker={worker}
            currentLang={currentLang}
            onBack={() => setCurrentTab('dashboard')}
          />
        )}

        {currentTab === 'welfare' && (
          <WorkerWelfareSection
            worker={worker}
            currentLang={currentLang}
            onBack={() => setCurrentTab('dashboard')}
          />
        )}

        {currentTab === 'availability' && (
          <WorkerAvailabilityTab
            worker={worker}
            isOnline={isOnline}
            currentLang={currentLang}
            onToggleOnline={handleToggleOnline}
            onBack={() => setCurrentTab('dashboard')}
          />
        )}

        {currentTab === 'profile' && (
          <WorkerProfileTab
            worker={worker}
            currentLang={currentLang}
            onBack={() => setCurrentTab('dashboard')}
            onUpdateProfile={onUpdateProfile}
          />
        )}
      </div>

      {/* Incoming Job Request Popup (Modal) */}
      {incomingRequest && isOnline && (
        <JobRequestModal
          request={incomingRequest}
          currentLang={currentLang}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
        />
      )}

      {/* Sticky Bottom Tab Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-4 shadow-xl">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
              currentTab === 'dashboard' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>{t.nav_jobs || 'Jobs'}</span>
          </button>

          <button
            onClick={() => setCurrentTab('earnings')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
              currentTab === 'earnings' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span>{t.nav_earnings || 'Earnings'}</span>
          </button>

          <button
            onClick={() => setCurrentTab('welfare')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer relative ${
              currentTab === 'welfare' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <HeartHandshake className="w-5 h-5" />
            <span>{t.nav_welfare || 'Welfare'}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-0 right-2" />
          </button>

          <button
            onClick={() => setCurrentTab('availability')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
              currentTab === 'availability' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span>{t.nav_schedule || 'Schedule'}</span>
          </button>

          <button
            onClick={() => setCurrentTab('profile')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
              currentTab === 'profile' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-5 h-5" />
            <span>{t.nav_profile || 'Profile'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
