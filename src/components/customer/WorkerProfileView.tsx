import React, { useState } from 'react';
import { Worker, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Star, 
  Award, 
  HeartHandshake, 
  CheckCircle2, 
  MapPin, 
  Languages, 
  Clock, 
  Phone, 
  FileText, 
  Sparkles,
  ArrowRight,
  Info,
  Calendar
} from 'lucide-react';

interface WorkerProfileViewProps {
  worker: Worker;
  currentLang: LanguageCode;
  onBack: () => void;
  onBookWorker: (worker: Worker) => void;
}

export const WorkerProfileView: React.FC<WorkerProfileViewProps> = ({
  worker,
  currentLang,
  onBack,
  onBookWorker,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [activeTab, setActiveTab] = useState<'about' | 'certifications' | 'reviews' | 'welfare'>('about');

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Top Bar */}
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
            Cooperative Worker Profile
          </h2>
          <p className="text-xs text-slate-500">
            Registered Community Cooperative Member
          </p>
        </div>
      </div>

      {/* Hero Profile Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm relative overflow-hidden">
        {/* Top Decorative Strip */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Avatar with Badges */}
          <div className="relative shrink-0">
            <img
              src={worker.avatar}
              alt={worker.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-2 border-emerald-500/30 shadow-md"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-1.5 rounded-xl shadow-lg border-2 border-white" title="Verified Cooperative Worker">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          {/* Profile Basic Info */}
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                {currentLang === 'hi' ? worker.nameHi : worker.name}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                {worker.verificationBadge}
              </span>
            </div>

            <p className="text-sm font-semibold text-emerald-800">
              {worker.primarySkill}
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">🏛️ {worker.cooperativeSociety}</span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Cooperative Reg No: {worker.societyRegNo}
            </p>

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="font-bold text-slate-900">{worker.rating}</span>
                <span className="text-slate-500">({worker.totalReviews} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-slate-700">
                <Award className="w-4 h-4 text-emerald-600" />
                <span className="font-bold">{worker.completedJobs}</span>
                <span className="text-slate-500">jobs completed</span>
              </div>
              <div className="flex items-center gap-1 text-slate-700">
                <Clock className="w-4 h-4 text-blue-600" />
                <span className="font-bold">{worker.experienceYears}</span>
                <span className="text-slate-500">years experience</span>
              </div>
              <div className="flex items-center gap-1 text-slate-700">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span className="font-bold">{worker.distanceKm} km</span>
                <span className="text-slate-500">away</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing & Booking CTA Header Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold uppercase">Standard Rate</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.2 rounded">
                Zero Middleman Cut
              </span>
            </div>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-extrabold text-slate-900">₹{worker.baseRatePerHour}</span>
              <span className="text-xs text-slate-600 font-medium">/ hour base labour</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Cooperative welfare cess (₹15) included for worker insurance & pension
            </p>
          </div>

          <button
            id="btn-profile-book-service"
            onClick={() => onBookWorker(worker)}
            className="w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Book This Cooperative Worker</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('about')}
          className={`pb-3 px-3 text-xs font-bold transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
            activeTab === 'about'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Overview & Skills
        </button>
        <button
          onClick={() => setActiveTab('certifications')}
          className={`pb-3 px-3 text-xs font-bold transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
            activeTab === 'certifications'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Certifications & Society
        </button>
        <button
          onClick={() => setActiveTab('welfare')}
          className={`pb-3 px-3 text-xs font-bold transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
            activeTab === 'welfare'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          🛡️ Worker Welfare Status
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`pb-3 px-3 text-xs font-bold transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
            activeTab === 'reviews'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Customer Reviews ({worker.reviews.length})
        </button>
      </div>

      {/* Tab Content 1: About & Skills */}
      {activeTab === 'about' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">About Worker</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{worker.about}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong>Service Radius:</strong> {worker.serviceArea}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Languages className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong>Languages:</strong> {worker.languages.join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">Skills & Expertise</h4>
            <div className="flex flex-wrap gap-2">
              {worker.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-semibold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Certifications */}
      {activeTab === 'certifications' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm">Professional Skill Certifications</h4>
            <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
              Verified Credentials
            </span>
          </div>

          <div className="space-y-3">
            {worker.certifications.map((cert, i) => (
              <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="text-xs font-bold text-slate-900">{cert.title}</h5>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                      Verified
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Issued by: {cert.issuer} • {cert.issueDate}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    Cert No: {cert.certificateNumber}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content 3: Welfare Info */}
      {activeTab === 'welfare' && (
        <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white border border-emerald-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                Worker Social Security & Cooperative Protection
              </h4>
              <p className="text-xs text-slate-600">
                Unlike private aggregators, this worker receives direct health insurance, pension contributions, and accident cover through their cooperative society membership.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Health Insurance Policy</span>
              <p className="text-xs font-bold text-emerald-900 mt-0.5">{worker.welfare.insuranceScheme}</p>
              <p className="text-[10px] text-slate-500 mt-1">Policy: {worker.welfare.policyNumber} (Valid till {worker.welfare.validTill})</p>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Accident & Term Coverage</span>
              <p className="text-xs font-bold text-slate-900 mt-0.5">{worker.welfare.accidentCoverage}</p>
              <p className="text-[10px] text-emerald-700 font-semibold mt-1">Active Group Term via Cooperative Pool</p>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Pension Enrollment</span>
              <p className="text-xs font-bold text-slate-900 mt-0.5">PM Shram Yogi Maandhan Enrolled</p>
              <p className="text-[10px] text-slate-500 mt-1">Monthly cooperative co-contribution active</p>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Cooperative Welfare Balance</span>
              <p className="text-xs font-bold text-emerald-900 mt-0.5">₹{worker.welfare.welfareFundBalance.toLocaleString()} in credit</p>
              <p className="text-[10px] text-slate-500 mt-1">Children education scholarship eligible</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 4: Reviews */}
      {activeTab === 'reviews' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm">Customer Feedback & Ratings</h4>
            <div className="flex items-center gap-1 text-sm font-bold text-slate-900">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{worker.rating}</span>
              <span className="text-slate-400 font-normal">/ 5.0</span>
            </div>
          </div>

          <div className="space-y-3">
            {worker.reviews.map((rev) => (
              <div key={rev.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{rev.customerName}</h5>
                    <p className="text-[10px] text-slate-500">{rev.customerLocation} • {rev.date}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{rev.rating}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
