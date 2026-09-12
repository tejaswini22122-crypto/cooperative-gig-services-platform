import React from 'react';
import { LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Globe, 
  Bell, 
  HeartHandshake, 
  FileText, 
  ArrowLeft, 
  ChevronRight, 
  HelpCircle,
  Award
} from 'lucide-react';

interface CustomerProfileProps {
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  onBack: () => void;
}

export const CustomerProfile: React.FC<CustomerProfileProps> = ({
  currentLang,
  onLangChange,
  onBack,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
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
            Citizen Profile & Settings
          </h2>
          <p className="text-xs text-slate-500">
            Registered Citizen / Consumer Account
          </p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center font-bold text-2xl shadow-md">
            AG
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-base">Aarav Gupta</h3>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Verified Customer
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">+91 98111 88290 • aarav.gupta@example.com</p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              🌟 Member of Cooperative Consumer Circle since 2024
            </p>
          </div>
        </div>
      </div>

      {/* Cooperative Community Contribution Impact */}
      <div className="bg-gradient-to-br from-emerald-800 to-slate-900 text-white rounded-3xl p-5 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
            Your Cooperative Impact
          </span>
          <Award className="w-5 h-5 text-amber-400" />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="bg-white/10 rounded-2xl p-2.5">
            <span className="text-xl font-black text-white">4</span>
            <span className="text-[10px] text-slate-300 block">Jobs Booked</span>
          </div>
          <div className="bg-white/10 rounded-2xl p-2.5">
            <span className="text-xl font-black text-emerald-300">₹60</span>
            <span className="text-[10px] text-slate-300 block">Welfare Fund</span>
          </div>
          <div className="bg-white/10 rounded-2xl p-2.5">
            <span className="text-xl font-black text-amber-300">₹1,840</span>
            <span className="text-[10px] text-slate-300 block">Saved vs Aggregators</span>
          </div>
        </div>
      </div>

      {/* Saved Addresses */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900">Saved Addresses</h4>
          <button className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">
            + Add New
          </button>
        </div>

        <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50 flex items-start gap-3">
          <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <span className="font-bold text-slate-900 block">Home (Primary)</span>
            <p className="text-slate-600 mt-0.5">
              Flat 402, Neelkanth Heights, Sector 12, Connaught Place, New Delhi 110075
            </p>
          </div>
        </div>
      </div>

      {/* App Settings list */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm divide-y divide-slate-100 text-xs">
        <div className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer">
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-slate-500" />
            <div>
              <span className="font-semibold text-slate-900 block">App Language</span>
              <span className="text-[11px] text-slate-500">Currently: English / regional Indian languages</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        <div className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer">
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-slate-500" />
            <div>
              <span className="font-semibold text-slate-900 block">Notification Preferences</span>
              <span className="text-[11px] text-slate-500">SMS & WhatsApp booking updates</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        <div className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-4 h-4 text-slate-500" />
            <div>
              <span className="font-semibold text-slate-900 block">Cooperative Grievance & Dispute Redressal</span>
              <span className="text-[11px] text-slate-500">Dedicated cooperative dispute desk</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </div>
  );
};
