import React, { useState } from 'react';
import { Worker } from '../../types';
import { 
  Users, 
  Search, 
  Filter, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Star, 
  Building2, 
  Award,
  X,
  ArrowRight
} from 'lucide-react';

interface AdminWorkerManagementProps {
  workers: Worker[];
  onAddNewWorker: (newWorker: Worker) => void;
}

export const AdminWorkerManagement: React.FC<AdminWorkerManagementProps> = ({
  workers,
  onAddNewWorker,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSociety, setFilterSociety] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New worker form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [primarySkill, setPrimarySkill] = useState('Electrician');
  const [cooperativeSociety, setCooperativeSociety] = useState('Delhi Shramik Sahakari Samiti Ltd.');
  const [rate, setRate] = useState(250);

  const filtered = workers.filter((w) => {
    const matchSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.primarySkill.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.cooperativeSociety.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSociety = filterSociety === 'all' || w.cooperativeSociety === filterSociety;
    return matchSearch && matchSociety;
  });

  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Worker = {
      id: `w-${Date.now()}`,
      name,
      nameHi: name,
      phone,
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=256',
      gender: 'male',
      primarySkill,
      city: 'Bengaluru',
      etaMins: 15,
      skills: [primarySkill, 'General Inspection', 'Cooperative Certified Work'],
      cooperativeSociety,
      societyRegNo: `DEL/COOP/2026/${Math.floor(1000 + Math.random() * 9000)}`,
      rating: 4.8,
      totalReviews: 1,
      completedJobs: 0,
      distanceKm: 1.8,
      baseRatePerHour: Number(rate),
      experienceYears: 4,
      isVerified: true,
      verificationBadge: 'Verified Member',
      languages: ['Hindi', 'English'],
      serviceArea: 'Delhi NCR (Central & South)',
      about: `Certified ${primarySkill.toLowerCase()} registered under ${cooperativeSociety}.`,
      isAvailable: true,
      certifications: [
        {
          title: `Certified Level-4 ${primarySkill} Specialist`,
          issuer: 'National Skill Certification Institute',
          issueDate: 'Jan 2024',
          verified: true,
          certificateNumber: `NSQF-${Math.floor(100000 + Math.random() * 900000)}`,
        },
      ],
      welfare: {
        insuranceActive: true,
        insuranceScheme: 'Ayushman Bharat PM-JAY + ESIC Cooperative Pool',
        policyNumber: `PMJAY-DEL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        validTill: '31 Mar 2027',
        cooperativeSociety,
        membershipId: `COOP-DEL-${Math.floor(10000 + Math.random() * 90000)}`,
        accidentCoverage: '₹5,00,000 Group Term',
        welfareFundBalance: 1200,
        pensionEnrolled: true,
        childrenScholarshipEligible: true,
      },
      reviews: [],
    };

    onAddNewWorker(created);
    setShowAddModal(false);
    setName('');
    setPhone('');
  };

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Cooperative Worker Registry & Verification Desk
          </h2>
          <p className="text-xs text-slate-500">
            Identity, credential & skill verified cooperative members
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-2xl shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Enroll New Worker</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search worker by name, trade, or cooperative society..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Workers Table / Grid */}
      <div className="space-y-3">
        {filtered.map((w) => (
          <div
            key={w.id}
            className="bg-white border border-slate-200 hover:border-emerald-400 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3 transition-all"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src={w.avatar}
                  alt={w.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-sm">{w.name}</h3>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      DigiLocker Verified
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-800">{w.primarySkill} ({w.experienceYears} yrs exp)</p>
                  <p className="text-[11px] text-slate-500">🏛️ {w.cooperativeSociety} • {w.welfare.membershipId}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Base Rate</span>
                  <span className="text-sm font-bold text-slate-900">₹{w.baseRatePerHour}/hr</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Welfare Balance</span>
                  <span className="text-sm font-black text-emerald-800">₹{w.welfare.welfareFundBalance}</span>
                </div>
              </div>
            </div>

            {/* Certifications and Skills chips */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {w.certifications.map((c, i) => (
                  <span key={i} className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-600" />
                    {c.title}
                  </span>
                ))}
              </div>

              <span className={`text-[11px] font-bold ${w.isAvailable ? 'text-emerald-700' : 'text-slate-400'}`}>
                {w.isAvailable ? '🟢 Online (Receiving Jobs)' : '⚪ Offline'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Worker Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateWorker}
            className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">
                Enroll Cooperative Worker Member
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramdas M. Patil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mobile (Aadhaar linked)</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98XXX XXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Primary Skill Trade</label>
                  <select
                    value={primarySkill}
                    onChange={(e) => setPrimarySkill(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option>Electrician</option>
                    <option>Plumber</option>
                    <option>Carpenter</option>
                    <option>Painter</option>
                    <option>Domestic Helper</option>
                    <option>Elderly Caregiver</option>
                    <option>Driver</option>
                    <option>Gardener</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fair Base Rate (₹/hr)</label>
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Primary Cooperative Society</label>
                <select
                  value={cooperativeSociety}
                  onChange={(e) => setCooperativeSociety(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option>Delhi Shramik Sahakari Samiti Ltd.</option>
                  <option>Indraprastha Artisans & Technicians Cooperative</option>
                  <option>South Delhi Caregivers & Domestic Welfare Cooperative</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
              >
                Verify & Register Member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
