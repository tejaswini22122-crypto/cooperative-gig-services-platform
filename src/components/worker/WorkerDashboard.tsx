import React from 'react';
import { Worker, Booking, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  Power, 
  TrendingUp, 
  Calendar, 
  CheckCircle2, 
  HeartHandshake, 
  Bell, 
  MapPin, 
  Clock, 
  Star, 
  ShieldCheck, 
  ArrowRight,
  Phone,
  Navigation,
  Award
} from 'lucide-react';

interface WorkerDashboardProps {
  worker: Worker;
  activeBooking?: Booking;
  pendingRequest?: Booking;
  isOnline: boolean;
  currentLang: LanguageCode;
  onToggleOnline: () => void;
  onViewJobDetails: (booking: Booking) => void;
  onViewIncomingRequest: (booking: Booking) => void;
  onNavigateToTab: (tab: string) => void;
}

export const WorkerDashboard: React.FC<WorkerDashboardProps> = ({
  worker,
  activeBooking,
  pendingRequest,
  isOnline,
  currentLang,
  onToggleOnline,
  onViewJobDetails,
  onViewIncomingRequest,
  onNavigateToTab,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Top Worker Status & Online Switch Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-5 shadow-xl border border-slate-700/80 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={worker.avatar}
                alt={worker.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500/50 shadow-md"
                referrerPolicy="no-referrer"
              />
              <span
                className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 ${
                  isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'
                }`}
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-base text-white">{worker.name}</h3>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-emerald-300 font-semibold">{worker.primarySkill}</p>
              <p className="text-[11px] text-slate-400 truncate max-w-[220px]">🏛️ {worker.cooperativeSociety}</p>
            </div>
          </div>

          {/* Large Online / Offline Toggle Button */}
          <button
            id="btn-worker-online-toggle"
            onClick={onToggleOnline}
            className={`px-4 py-2 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer ${
              isOnline
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-4 ring-emerald-500/20'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{isOnline ? t.worker_status_online : t.worker_status_offline}</span>
          </button>
        </div>

        {/* 4 Fast Metric Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          <div 
            onClick={() => onNavigateToTab('earnings')}
            className="bg-white/10 hover:bg-white/15 p-3 rounded-2xl border border-white/10 transition-colors cursor-pointer"
          >
            <span className="text-[10px] text-emerald-300 font-bold uppercase block">{t.todays_earnings}</span>
            <span className="text-xl font-extrabold text-white">₹840</span>
            <span className="text-[10px] text-slate-300 block">2 jobs paid</span>
          </div>

          <div 
            onClick={() => onNavigateToTab('earnings')}
            className="bg-white/10 hover:bg-white/15 p-3 rounded-2xl border border-white/10 transition-colors cursor-pointer"
          >
            <span className="text-[10px] text-amber-300 font-bold uppercase block">This Week</span>
            <span className="text-xl font-extrabold text-white">₹6,280</span>
            <span className="text-[10px] text-slate-300 block">14 jobs completed</span>
          </div>

          <div 
            onClick={() => onNavigateToTab('welfare')}
            className="bg-white/10 hover:bg-white/15 p-3 rounded-2xl border border-white/10 transition-colors cursor-pointer"
          >
            <span className="text-[10px] text-blue-300 font-bold uppercase block">Welfare Fund</span>
            <span className="text-xl font-extrabold text-white">₹{worker.welfare.welfareFundBalance}</span>
            <span className="text-[10px] text-emerald-300 block">🛡️ Insurance Active</span>
          </div>

          <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
            <span className="text-[10px] text-slate-300 font-bold uppercase block">Coop Rating</span>
            <span className="text-xl font-extrabold text-white flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              {worker.rating}
            </span>
            <span className="text-[10px] text-slate-300 block">{worker.completedJobs} total jobs</span>
          </div>
        </div>
      </div>

      {/* Incoming Job Request Banner (If Pending) */}
      {pendingRequest && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-700 text-white rounded-3xl p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in slide-in-from-top-4 duration-300 ring-4 ring-amber-400/30">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white text-amber-600 flex items-center justify-center font-bold shrink-0 shadow">
              <Bell className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-extrabold tracking-wider bg-black/30 px-2 py-0.5 rounded-full">
                  Incoming Request • 1.4 km
                </span>
                <span className="text-xs text-amber-100 font-bold">Guaranteed Payout: ₹455</span>
              </div>
              <h4 className="font-bold text-base mt-0.5">{pendingRequest.serviceName}</h4>
              <p className="text-xs text-amber-100/90">{pendingRequest.customerAddress}</p>
            </div>
          </div>

          <button
            id="btn-view-job-request"
            onClick={() => onViewIncomingRequest(pendingRequest)}
            className="w-full sm:w-auto px-5 py-2.5 bg-white hover:bg-amber-50 text-slate-900 text-xs font-extrabold rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Review & Accept Booking</span>
            <ArrowRight className="w-4 h-4 text-emerald-700" />
          </button>
        </div>
      )}

      {/* Active Ongoing Job Card */}
      {activeBooking ? (
        <div className="bg-white border-2 border-emerald-500 rounded-3xl p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Current Assigned Job</h3>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              {activeBooking.bookingCode}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Service Task</span>
              <span className="font-bold text-slate-900">{activeBooking.serviceName} ({activeBooking.subService})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer</span>
              <span className="font-bold text-slate-900">{activeBooking.customerName} ({activeBooking.customerPhone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Address</span>
              <span className="font-semibold text-slate-700 text-right max-w-xs">{activeBooking.customerAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Your Net Earning</span>
              <span className="font-extrabold text-sm text-emerald-800">₹{activeBooking.pricing.workerExpectedPayout} (Zero cuts)</span>
            </div>
          </div>

          <div className="pt-2 flex gap-2">
            <button
              onClick={() => onViewJobDetails(activeBooking)}
              className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Open Job Console & Start OTP</span>
            </button>
            <a
              href={`tel:${activeBooking.customerPhone}`}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-1"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-2">
          <Clock className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-900 text-sm">No Active Job Right Now</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Stay Online to receive direct localized service bookings from nearby residential cooperative clusters.
          </p>
        </div>
      )}

      {/* Differentiating Feature: Worker Welfare & Direct Social Security Banner */}
      <div 
        onClick={() => onNavigateToTab('welfare')}
        className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white border border-emerald-300 rounded-3xl p-5 shadow-sm space-y-3 cursor-pointer hover:shadow-md transition-all"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                {t.social_security}
              </h4>
              <p className="text-xs text-slate-600">
                Ayushman Bharat + PMSBY Accidental Cover + Cooperative Pension
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-700" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200 text-xs">
          <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
            <span className="text-[10px] text-slate-400 block font-semibold">Health Policy</span>
            <span className="font-bold text-emerald-900">Active (ESIC + PM-JAY)</span>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
            <span className="text-[10px] text-slate-400 block font-semibold">Life & Accident</span>
            <span className="font-bold text-slate-900">₹5,00,000 Coverage</span>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-emerald-100 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-400 block font-semibold">Welfare Credit</span>
            <span className="font-bold text-emerald-900">₹{worker.welfare.welfareFundBalance} Saved</span>
          </div>
        </div>
      </div>
    </div>
  );
};
