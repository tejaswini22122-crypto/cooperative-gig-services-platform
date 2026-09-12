import React from 'react';
import { Worker, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  User, 
  ShieldCheck, 
  Award, 
  Star, 
  Clock, 
  MapPin, 
  Languages, 
  FileText, 
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

interface WorkerProfileTabProps {
  worker: Worker;
  currentLang: LanguageCode;
  onBack: () => void;
}

export const WorkerProfileTab: React.FC<WorkerProfileTabProps> = ({
  worker,
  currentLang,
  onBack,
}) => {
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
            Worker Member Profile
          </h2>
          <p className="text-xs text-slate-500">
            Cooperative Registration & Digital ID Card
          </p>
        </div>
      </div>

      {/* Identity Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <img
            src={worker.avatar}
            alt={worker.name}
            className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="text-lg font-bold text-slate-900">{worker.name}</h3>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                {worker.verificationBadge}
              </span>
            </div>
            <p className="text-xs font-semibold text-emerald-800">{worker.primarySkill}</p>
            <p className="text-xs text-slate-600">🏛️ {worker.cooperativeSociety}</p>
            <p className="text-[11px] text-slate-400 font-mono">Society Reg No: {worker.societyRegNo}</p>
          </div>
        </div>

        {/* Badges and Skills */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h4 className="font-bold text-xs text-slate-900">Verified Skills & Tools</h4>
          <div className="flex flex-wrap gap-1.5">
            {worker.skills.map((s, i) => (
              <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg">
                ✓ {s}
              </span>
            ))}
          </div>
        </div>

        {/* NCVT Certifications */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h4 className="font-bold text-xs text-slate-900">National Skill Certifications</h4>
          {worker.certifications.map((c, i) => (
            <div key={i} className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-emerald-950 block">{c.title}</span>
                <span className="text-[11px] text-slate-500">{c.issuer}</span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-bold">
                DigiLocker Verified
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
