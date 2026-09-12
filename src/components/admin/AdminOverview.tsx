import React from 'react';
import { Worker, Booking, ServiceCategory } from '../../types';
import { 
  Users, 
  CalendarCheck, 
  TrendingUp, 
  HeartHandshake, 
  Star, 
  Building2, 
  ShieldCheck, 
  Sparkles, 
  ArrowUpRight, 
  AlertCircle,
  Clock
} from 'lucide-react';

interface AdminOverviewProps {
  workers: Worker[];
  bookings: Booking[];
  services: ServiceCategory[];
  onNavigateTab: (tab: string) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  workers,
  bookings,
  services,
  onNavigateTab,
}) => {
  const totalWelfareFund = workers.reduce((acc, w) => acc + w.welfare.welfareFundBalance, 0);
  const totalRevenue = bookings.reduce((acc, b) => acc + b.pricing.total, 0);
  const verifiedWorkersCount = workers.filter((w) => w.verificationStatus === 'verified').length;
  const activeWorkersCount = workers.filter((w) => w.isAvailable).length;

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-200">
      {/* Title & Institutional Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-5 rounded-3xl shadow-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-2.5 py-0.5 rounded-full">
              National Cooperative Gig Grid
            </span>
            <span className="text-xs text-slate-400">Delhi-NCR Cluster #08</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black mt-1">
            Co-op Connect Federation Governance Console
          </h2>
          <p className="text-xs text-slate-300">
            Monitoring 14 Primary Labour Cooperative Societies & Direct Welfare Escrows
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('forecasting')}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl shadow-lg transition-all active:scale-95 flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>AI Demand Forecast Matrix</span>
        </button>
      </div>

      {/* 4 Primary Executive KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div 
          onClick={() => onNavigateTab('workers')}
          className="bg-white border border-slate-200 hover:border-emerald-500 rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">Total Workers</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{workers.length}</span>
            <span className="text-xs font-bold text-emerald-600">({verifiedWorkersCount} NCVT Verified)</span>
          </div>
          <span className="text-[11px] text-slate-500 block">🟢 {activeWorkersCount} currently online on grid</span>
        </div>

        <div 
          onClick={() => onNavigateTab('bookings')}
          className="bg-white border border-slate-200 hover:border-emerald-500 rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">Bookings Logged</span>
            <CalendarCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{bookings.length}</span>
            <span className="text-xs font-bold text-emerald-600">+12% vs last wk</span>
          </div>
          <span className="text-[11px] text-slate-500 block">99.4% Fulfillment success rate</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">Gross Worker Disbursed</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">₹{(totalRevenue * 0.94).toFixed(0)}</span>
            <span className="text-xs font-bold text-emerald-700">Zero Cut</span>
          </div>
          <span className="text-[11px] text-slate-500 block">100% Direct DBT directly to bank</span>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-300 rounded-3xl p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-bold">Welfare Pool Escrow</span>
            <HeartHandshake className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-950">₹{totalWelfareFund.toLocaleString()}</span>
            <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-1.5 py-0.5 rounded">Safe</span>
          </div>
          <span className="text-[11px] text-emerald-800 block">Funded: ESIC, PMSYM Pension & Insurance</span>
        </div>
      </div>

      {/* Grid: Live Activity Feed + Cooperative Societies Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Real-time booking stream */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Real-Time Work Orders Stream</span>
            </h3>
            <button
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="space-y-3">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-900">{b.bookingCode}</span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-1.5 py-0.5 rounded uppercase">
                      {b.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 mt-0.5">{b.serviceName} • {b.subService}</p>
                  <p className="text-[11px] text-slate-500">👷 {b.workerName} ({b.cooperativeSociety})</p>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-slate-900 text-sm">₹{b.pricing.total}</span>
                  <span className="text-[10px] text-slate-400 block">{b.bookingDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Affiliated Primary Labour Cooperative Societies */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Affiliated Labour Cooperative Societies</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">Under Multi-State Act</span>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-emerald-950 block">Delhi Shramik Sahakari Samiti Ltd.</span>
                <span className="text-[11px] text-slate-500">Reg: DEL/COOP/2019/8492 • 420 Workers</span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                Grade A+ Audit
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block">Indraprastha Artisans & Technicians Cooperative</span>
                <span className="text-[11px] text-slate-500">Reg: DEL/COOP/2021/3901 • 310 Workers</span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                Grade A Audit
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block">South Delhi Caregivers & Domestic Welfare Cooperative</span>
                <span className="text-[11px] text-slate-500">Reg: DEL/COOP/2022/1044 • 195 Workers</span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                Grade A Audit
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
