import React, { useState } from 'react';
import { Worker } from '../../types';
import { 
  Users, 
  Search, 
  Filter, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  XCircle,
  Plus, 
  Star, 
  Building2, 
  Award,
  X,
  ArrowRight,
  Check,
  RotateCcw
} from 'lucide-react';

interface AdminWorkerManagementProps {
  workers: Worker[];
  onAddNewWorker: (newWorker: Worker) => void;
  onUpdateVerificationStatus?: (workerId: string, status: 'Pending' | 'Verified' | 'Rejected', badge?: string) => void;
}

export const AdminWorkerManagement: React.FC<AdminWorkerManagementProps> = ({
  workers,
  onAddNewWorker,
  onUpdateVerificationStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSociety, setFilterSociety] = useState('all');
  const [filterVerification, setFilterVerification] = useState<'all' | 'Verified' | 'Pending' | 'Rejected'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeReviewWorkerId, setActiveReviewWorkerId] = useState<string | null>(null);

  // New worker form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [primarySkill, setPrimarySkill] = useState('Electrician');
  const [cooperativeSociety, setCooperativeSociety] = useState('South Bengaluru Labour & Artisans Cooperative');
  const [rate, setRate] = useState(250);
  const [initialVerificationStatus, setInitialVerificationStatus] = useState<'Verified' | 'Pending'>('Verified');
  const [initialBadge, setInitialBadge] = useState<Worker['verificationBadge']>('Verified Member');

  const filtered = workers.filter((w) => {
    const matchSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.primarySkill.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.cooperativeSociety.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSociety = filterSociety === 'all' || w.cooperativeSociety === filterSociety;
    
    const workerStatus = w.verificationStatus || (w.isVerified ? 'Verified' : 'Pending');
    const matchVerification = filterVerification === 'all' || workerStatus === filterVerification;

    return matchSearch && matchSociety && matchVerification;
  });

  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    const isVerifiedBool = initialVerificationStatus === 'Verified';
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
      societyRegNo: `KA/BLR/COOP/2026/${Math.floor(1000 + Math.random() * 9000)}`,
      rating: 4.8,
      totalReviews: 1,
      completedJobs: 0,
      distanceKm: 1.8,
      baseRatePerHour: Number(rate),
      experienceYears: 4,
      isVerified: isVerifiedBool,
      verificationStatus: initialVerificationStatus,
      verificationBadge: initialBadge,
      languages: ['Kannada', 'Hindi', 'English'],
      serviceArea: 'Bengaluru Urban',
      about: `Certified ${primarySkill.toLowerCase()} registered under ${cooperativeSociety}.`,
      isAvailable: true,
      certifications: [
        {
          title: `Certified Level-4 ${primarySkill} Specialist`,
          issuer: 'National Skill Certification Institute',
          issueDate: 'Jan 2024',
          verified: isVerifiedBool,
          certificateNumber: `NSQF-${Math.floor(100000 + Math.random() * 900000)}`,
        },
      ],
      welfare: {
        insuranceActive: true,
        insuranceScheme: 'Pradhan Mantri Suraksha Bima Yojana',
        policyNumber: `PMSBY-KA-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        validTill: '31 Mar 2027',
        cooperativeSociety,
        membershipId: `COOP-KA-${Math.floor(10000 + Math.random() * 90000)}`,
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

  const handleStatusChange = (workerId: string, newStatus: 'Pending' | 'Verified' | 'Rejected', newBadge?: string) => {
    if (onUpdateVerificationStatus) {
      onUpdateVerificationStatus(workerId, newStatus, newBadge);
    }
    setActiveReviewWorkerId(null);
  };

  const pendingCount = workers.filter(w => (w.verificationStatus || (w.isVerified ? 'Verified' : 'Pending')) === 'Pending').length;
  const verifiedCount = workers.filter(w => (w.verificationStatus || (w.isVerified ? 'Verified' : 'Pending')) === 'Verified').length;
  const rejectedCount = workers.filter(w => (w.verificationStatus || (w.isVerified ? 'Verified' : 'Pending')) === 'Rejected').length;

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Cooperative Worker Registry & Verification Desk
          </h2>
          <p className="text-xs text-slate-500">
            SIH26-26089: Service provider registration, skill profiling & verification lifecycle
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

      {/* Verification Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          onClick={() => setFilterVerification('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filterVerification === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span>All Members</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-700/50 text-slate-200">
            {workers.length}
          </span>
        </button>

        <button
          onClick={() => setFilterVerification('Verified')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filterVerification === 'Verified'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-emerald-800 hover:bg-emerald-50'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Verified</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-800/60 text-white">
            {verifiedCount}
          </span>
        </button>

        <button
          onClick={() => setFilterVerification('Pending')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filterVerification === 'Pending'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-amber-800 hover:bg-amber-50'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Pending Review</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-700/60 text-white">
            {pendingCount}
          </span>
        </button>

        <button
          onClick={() => setFilterVerification('Rejected')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filterVerification === 'Rejected'
              ? 'bg-rose-700 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-rose-800 hover:bg-rose-50'
          }`}
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Rejected</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-800/60 text-white">
            {rejectedCount}
          </span>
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
        {filtered.map((w) => {
          const wStatus = w.verificationStatus || (w.isVerified ? 'Verified' : 'Pending');
          const isReviewing = activeReviewWorkerId === w.id;

          return (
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
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{w.name}</h3>

                      {/* Verification Lifecycle Pill */}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          wStatus === 'Verified'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : wStatus === 'Pending'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                        }`}
                      >
                        {wStatus === 'Verified' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : wStatus === 'Pending' ? (
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                        ) : (
                          <XCircle className="w-3 h-3 text-rose-600" />
                        )}
                        {wStatus}
                      </span>

                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        {w.verificationBadge}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-emerald-800">
                      {w.primarySkill} ({w.experienceYears} yrs exp)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      🏛️ {w.cooperativeSociety} • {w.welfare?.membershipId || w.societyRegNo}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Base Rate</span>
                    <span className="text-sm font-bold text-slate-900">₹{w.baseRatePerHour}/hr</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Welfare Balance</span>
                    <span className="text-sm font-black text-emerald-800">₹{w.welfare?.welfareFundBalance || 0}</span>
                  </div>
                </div>
              </div>

              {/* Certifications and Skills chips */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {w.certifications && w.certifications.map((c, i) => (
                    <span key={i} className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-600" />
                      {c.title}
                    </span>
                  ))}
                  {(!w.certifications || w.certifications.length === 0) && (
                    <span className="text-[10px] text-slate-400 italic">No certificates attached</span>
                  )}
                </div>

                {/* Verification Review Actions */}
                <div className="flex items-center gap-2">
                  {!isReviewing ? (
                    <button
                      onClick={() => setActiveReviewWorkerId(w.id)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Review Status</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200 animate-in fade-in">
                      <span className="text-[11px] font-bold text-slate-600 px-1">Set:</span>
                      
                      {wStatus !== 'Verified' && (
                        <button
                          onClick={() => handleStatusChange(w.id, 'Verified')}
                          className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold rounded-lg cursor-pointer flex items-center gap-1"
                          title="Approve and Mark Verified"
                        >
                          <Check className="w-3 h-3" />
                          <span>Verify</span>
                        </button>
                      )}

                      {wStatus !== 'Pending' && (
                        <button
                          onClick={() => handleStatusChange(w.id, 'Pending')}
                          className="px-2 py-0.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-lg cursor-pointer flex items-center gap-1"
                          title="Mark Pending"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Pending</span>
                        </button>
                      )}

                      {wStatus !== 'Rejected' && (
                        <button
                          onClick={() => handleStatusChange(w.id, 'Rejected')}
                          className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold rounded-lg cursor-pointer flex items-center gap-1"
                          title="Reject Registration"
                        >
                          <X className="w-3 h-3" />
                          <span>Reject</span>
                        </button>
                      )}

                      <button
                        onClick={() => setActiveReviewWorkerId(null)}
                        className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <span className={`text-[11px] font-bold ${w.isAvailable ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {w.isAvailable ? '🟢 Online' : '⚪ Offline'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-slate-500 text-xs">
            No workers found matching your filter criteria.
          </div>
        )}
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
                    <option>Deep Cleaner</option>
                    <option>Domestic Helper</option>
                    <option>Caregiver & Nursing Attendant</option>
                    <option>Driver on Demand</option>
                    <option>Gardener & Horticulturist</option>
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

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Initial Verification</label>
                  <select
                    value={initialVerificationStatus}
                    onChange={(e) => setInitialVerificationStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Verified">Verified</option>
                    <option value="Pending">Pending Review</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Verification Badge</label>
                  <select
                    value={initialBadge}
                    onChange={(e) => setInitialBadge(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Verified Member">Verified Member</option>
                    <option value="Cooperative Master">Cooperative Master</option>
                    <option value="Certified Professional">Certified Professional</option>
                    <option value="Government Verified">Government Verified</option>
                    <option value="Skill India Certified">Skill India Certified</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Primary Cooperative Society</label>
                <select
                  value={cooperativeSociety}
                  onChange={(e) => setCooperativeSociety(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option>South Bengaluru Labour & Artisans Cooperative</option>
                  <option>Bengaluru Electrical Labour Cooperative Society</option>
                  <option>Bengaluru Household Workers & Cleaners Society</option>
                  <option>Bengaluru Plumbers & Pipefitters Guild Cooperative</option>
                  <option>Mysuru General Labour & Services Cooperative</option>
                  <option>Belagavi Skilled Workers & Artisans Society</option>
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
                Enroll Member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

