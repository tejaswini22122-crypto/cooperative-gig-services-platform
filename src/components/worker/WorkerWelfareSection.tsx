import React from 'react';
import { Worker, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  HeartHandshake, 
  ArrowLeft, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  Award, 
  Building2, 
  PhoneCall, 
  HelpCircle,
  Clock,
  Sparkles
} from 'lucide-react';

interface WorkerWelfareSectionProps {
  worker: Worker;
  currentLang: LanguageCode;
  onBack: () => void;
}

export const WorkerWelfareSection: React.FC<WorkerWelfareSectionProps> = ({
  worker,
  currentLang,
  onBack,
}) => {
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
              Worker Welfare & Social Security Portal
            </h2>
            <p className="text-xs text-slate-500">
              Cooperative Member Benefits • National Federation Network
            </p>
          </div>
        </div>
      </div>

      {/* Main Welfare Card Banner */}
      <div className="bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wide">
              Social Security ID: {worker.welfare.membershipId}
            </span>
          </div>
          <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 rounded-full">
            Active Member
          </span>
        </div>

        <div>
          <h3 className="text-2xl font-black text-white">{worker.name}</h3>
          <p className="text-xs text-emerald-200 mt-0.5">🏛️ {worker.cooperativeSociety}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-emerald-700/60 text-xs">
          <div>
            <span className="text-[10px] text-slate-300 block">Welfare Fund Pool</span>
            <span className="text-lg font-black text-emerald-300">₹{worker.welfare.welfareFundBalance.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-300 block">Accident Risk Cover</span>
            <span className="text-lg font-black text-amber-300">{worker.welfare.accidentCoverage}</span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-300 block">Health Insurance</span>
            <span className="text-sm font-bold text-white">Comprehensive Medical</span>
          </div>
        </div>
      </div>

      {/* 4 Active Welfare Schemes */}
      <div className="space-y-3">
        <h4 className="font-bold text-slate-900 text-sm">Your Enrolled Cooperative Welfare Benefits</h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Scheme 1 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900">Ayushman Bharat PM-JAY</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Active Cover
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Cashless hospital treatment up to ₹5,00,000 per family per year across 28,000+ empanelled hospitals.
            </p>
            <p className="text-[10px] text-slate-400 font-mono">Policy: {worker.welfare.policyNumber}</p>
          </div>

          {/* Scheme 2 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900">PM Shram Yogi Maandhan (PMSYM)</span>
              <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                Pension Active
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Assured monthly pension of ₹3,000 after 60 years. Cooperative co-contributes 50% of monthly premium.
            </p>
            <p className="text-[10px] text-slate-400">Status: Regular Monthly Co-Credit</p>
          </div>

          {/* Scheme 3 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900">Cooperative Children Scholarship</span>
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                Eligible
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Annual education grant of ₹12,000 for children pursuing ITI, Polytechnic, or Higher Secondary education.
            </p>
            <button className="text-xs font-bold text-amber-700 hover:underline cursor-pointer">
              Apply for Scholarship Grant →
            </button>
          </div>

          {/* Scheme 4 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-900">Emergency Zero-Interest Tool Loan</span>
              <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-full">
                Pre-Approved
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Up to ₹25,000 advance through Cooperative Credit Samiti for purchasing modern toolkits and equipment.
            </p>
            <button className="text-xs font-bold text-purple-700 hover:underline cursor-pointer">
              Request Tool Upgrade Loan →
            </button>
          </div>
        </div>
      </div>

      {/* Welfare Officer Support Contact */}
      <div className="bg-slate-100 border border-slate-200 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Need Help with Claims or Scheme Benefits?</h4>
          <p className="text-xs text-slate-500">Contact your Cooperative Welfare Facilitation Desk (Shri O. P. Yadav)</p>
        </div>
        <a
          href="tel:1800266778"
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Call Welfare Desk</span>
        </a>
      </div>
    </div>
  );
};
