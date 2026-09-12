import React, { useState } from 'react';
import { Worker, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  TrendingUp, 
  ArrowLeft, 
  DollarSign, 
  Calendar, 
  CheckCircle2, 
  Building2, 
  ArrowUpRight, 
  BadgePercent, 
  Sparkles,
  HeartHandshake
} from 'lucide-react';

interface WorkerEarningsProps {
  worker: Worker;
  currentLang: LanguageCode;
  onBack: () => void;
}

export const WorkerEarnings: React.FC<WorkerEarningsProps> = ({
  worker,
  currentLang,
  onBack,
}) => {
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('week');

  const earningsData = {
    today: { amount: 840, jobs: 2, welfareCredited: 30, privateAppLoss: 290 },
    week: { amount: 6280, jobs: 14, welfareCredited: 210, privateAppLoss: 2190 },
    month: { amount: 26400, jobs: 58, welfareCredited: 870, privateAppLoss: 9240 },
  };

  const current = earningsData[period];

  const recentPayouts = [
    { id: 'tx-1', date: 'Today, 02:45 PM', amount: 420, service: 'Kitchen Leak Fix', status: 'Direct DBT Credited' },
    { id: 'tx-2', date: 'Today, 11:20 AM', amount: 420, service: 'Tap Replacement', status: 'Direct DBT Credited' },
    { id: 'tx-3', date: 'Yesterday', amount: 850, service: 'Motor Pump Rewiring', status: 'Direct DBT Credited' },
    { id: 'tx-4', date: '26 Aug 2026', amount: 650, service: 'Sanitary Ware Installation', status: 'Direct DBT Credited' },
  ];

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Worker Earnings & Payouts
            </h2>
            <p className="text-xs text-slate-500">
              100% Direct Bank Transfer (DBT) • Zero Commission Platform
            </p>
          </div>
        </div>
      </div>

      {/* Period Filter Selector */}
      <div className="flex bg-slate-200/80 p-1 rounded-2xl">
        {(['today', 'week', 'month'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl capitalize transition-all cursor-pointer ${
              period === p ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {p === 'today' ? "Today's Payout" : p === 'week' ? 'This Week' : 'This Month'}
          </button>
        ))}
      </div>

      {/* Big Earnings Display Card */}
      <div className="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl space-y-4 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
            Total Net Take-Home
          </span>
          <span className="text-[11px] font-bold bg-emerald-700/60 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
            92%+ Direct Payout
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl sm:text-4xl font-black tracking-tight">₹{current.amount.toLocaleString()}</span>
          <span className="text-xs text-emerald-200 font-medium">({current.jobs} jobs completed)</span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-emerald-700/60 text-xs">
          <div>
            <span className="text-slate-400 text-[10px] block">Welfare Fund Co-Credited</span>
            <span className="font-bold text-emerald-300">+₹{current.welfareCredited} Saved</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] block">Bank Account</span>
            <span className="font-mono text-[11px] text-slate-200">State Bank of India (••4821)</span>
          </div>
        </div>
      </div>

      {/* Cooperative Advantage: Comparison vs Private App Cuts */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-700" />
          <h4 className="font-bold text-slate-900 text-sm">
            Cooperative Advantage vs Private Gig Monopolies
          </h4>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          On private gig platforms (e.g. Urban Company), 28-35% of customer billing is deducted as platform fees. On Co-op Connect, you saved <strong className="text-emerald-800">₹{current.privateAppLoss.toLocaleString()}</strong> this {period} which went straight into your pocket!
        </p>

        {/* Visual Bar Comparison */}
        <div className="space-y-2 pt-2 text-xs">
          <div>
            <div className="flex justify-between font-bold text-emerald-900 mb-1">
              <span>Co-op Connect (Cooperative)</span>
              <span>₹{current.amount}</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600 rounded-full w-[94%]" />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-500 mb-1">
              <span>Private Aggregator (After 28% Cut)</span>
              <span>₹{current.amount - current.privateAppLoss}</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-slate-400 rounded-full w-[66%]" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Payout History */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <h4 className="font-bold text-slate-900 text-sm">Recent Direct Bank Transfers (DBT)</h4>
        <div className="divide-y divide-slate-100">
          {recentPayouts.map((tx) => (
            <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-slate-900 block">{tx.service}</span>
                <span className="text-[11px] text-slate-400">{tx.date}</span>
              </div>
              <div className="text-right">
                <span className="font-extrabold text-slate-900 text-sm text-emerald-800">+₹{tx.amount}</span>
                <span className="text-[10px] text-emerald-700 block font-semibold">{tx.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
