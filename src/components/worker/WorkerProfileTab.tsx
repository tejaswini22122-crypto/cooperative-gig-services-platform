import React, { useState } from 'react';
import { Worker, WorkerCertification, LanguageCode } from '../../types';
import { TRANSLATIONS, getTranslatedServiceName } from '../../data/translations';
import { 
  ShieldCheck, 
  Award, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit3,
  Plus,
  Trash2,
  Save,
  X,
  Briefcase,
  Calendar,
  Building2,
  FileCheck
} from 'lucide-react';

interface WorkerProfileTabProps {
  worker: Worker;
  currentLang: LanguageCode;
  onBack: () => void;
  onUpdateProfile?: (updatedWorker: Worker) => void;
}

const AVAILABLE_PRIMARY_SKILLS = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Deep Cleaner',
  'Domestic Helper',
  'Caregiver & Nursing Attendant',
  'Painter',
  'AC & Cooling Technician',
  'Appliance Repair',
  'Gardener & Horticulturist',
  'Driver on Demand',
  'Mason & Civil Repair',
  'Community & Society Maintenance',
  'Security & Facility Guard',
  'Eco Pest Control'
];

export const WorkerProfileTab: React.FC<WorkerProfileTabProps> = ({
  worker,
  currentLang,
  onBack,
  onUpdateProfile,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Edit form states
  const [primarySkill, setPrimarySkill] = useState(worker.primarySkill || 'Electrician');
  const [experienceYears, setExperienceYears] = useState(worker.experienceYears || 5);
  const [skills, setSkills] = useState<string[]>(worker.skills || []);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [about, setAbout] = useState(worker.about || '');
  const [certifications, setCertifications] = useState<WorkerCertification[]>(
    worker.certifications && worker.certifications.length > 0
      ? [...worker.certifications]
      : []
  );

  // New certification form modal state
  const [showAddCertModal, setShowAddCertModal] = useState(false);
  const [newCertTitle, setNewCertTitle] = useState('');
  const [newCertIssuer, setNewCertIssuer] = useState('');
  const [newCertDate, setNewCertDate] = useState('');
  const [newCertNumber, setNewCertNumber] = useState('');

  const status = worker.verificationStatus || (worker.isVerified ? 'Verified' : 'Pending');

  const handleAddSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newSkillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleAddCertification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCertTitle.trim()) return;

    const newCert: WorkerCertification = {
      title: newCertTitle.trim(),
      issuer: newCertIssuer.trim() || 'Cooperative Skill Assessment Cell',
      issueDate: newCertDate.trim() || new Date().getFullYear().toString(),
      verified: true,
      certificateNumber: newCertNumber.trim() || `CERT-${Date.now().toString().slice(-6)}`
    };

    setCertifications([...certifications, newCert]);
    setShowAddCertModal(false);
    setNewCertTitle('');
    setNewCertIssuer('');
    setNewCertDate('');
    setNewCertNumber('');
  };

  const handleRemoveCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    const updatedWorker: Worker = {
      ...worker,
      primarySkill,
      experienceYears: Number(experienceYears) || 1,
      skills,
      about,
      certifications,
    };

    if (onUpdateProfile) {
      await onUpdateProfile(updatedWorker);
    }

    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setIsEditing(false);
    }, 800);
  };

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
              Worker Member Profile & Skill Registry
            </h2>
            <p className="text-xs text-slate-500">
              SIH26-26089: Trade profiling, certifications & verification status
            </p>
          </div>
        </div>

        {!isEditing ? (
          <button
            onClick={() => {
              setPrimarySkill(worker.primarySkill || 'Electrician');
              setExperienceYears(worker.experienceYears || 5);
              setSkills(worker.skills || []);
              setAbout(worker.about || '');
              setCertifications(worker.certifications ? [...worker.certifications] : []);
              setIsEditing(true);
            }}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-2xl shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile & Skills</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-2xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-2xl shadow transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Identity Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <img
            src={worker.avatar}
            alt={worker.name}
            className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="text-lg font-bold text-slate-900">{worker.name}</h3>
              
              {/* Verification Lifecycle Badge */}
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                  status === 'Verified'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : status === 'Pending'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}
              >
                {status === 'Verified' ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                ) : status === 'Pending' ? (
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                ) : (
                  <XCircle className="w-3 h-3 text-rose-600" />
                )}
                Status: {status}
              </span>

              <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                {worker.verificationBadge}
              </span>
            </div>

            {!isEditing ? (
              <p className="text-xs font-semibold text-emerald-800 flex items-center justify-center sm:justify-start gap-2">
                <span>{getTranslatedServiceName(worker.primarySkill, currentLang)}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-600">{worker.experienceYears} Years Experience</span>
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">
                    Primary Trade Skill
                  </label>
                  <select
                    value={primarySkill}
                    onChange={(e) => setPrimarySkill(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {AVAILABLE_PRIMARY_SKILLS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600">🏛️ {worker.cooperativeSociety}</p>
            <p className="text-[11px] text-slate-400 font-mono">Society Reg No: {worker.societyRegNo}</p>
          </div>
        </div>

        {/* About Bio */}
        <div className="pt-3 border-t border-slate-100">
          <h4 className="font-bold text-xs text-slate-900 mb-1">About & Professional Background</h4>
          {!isEditing ? (
            <p className="text-xs text-slate-600 leading-relaxed">
              {worker.about || `Certified ${worker.primarySkill.toLowerCase()} with ${worker.experienceYears} years of cooperative service experience.`}
            </p>
          ) : (
            <textarea
              rows={2}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Describe your expertise, specialization, and background..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          )}
        </div>

        {/* Trade Skills Section */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
              Verified Trade Skills & Specializations
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold">
              {skills.length} skills listed
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {skills.map((s, i) => (
              <span
                key={i}
                className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 border border-slate-200"
              >
                <span>✓ {s}</span>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(s)}
                    className="text-slate-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                    title="Remove skill"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>

          {isEditing && (
            <form onSubmit={handleAddSkill} className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Add special skill (e.g., CPVC Pipe Welding, Solar Inverters)..."
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleAddSkill()}
                className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </form>
          )}
        </div>

        {/* National Skill Certifications */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              National Skill & Trade Certifications
            </h4>
            {isEditing && (
              <button
                type="button"
                onClick={() => setShowAddCertModal(true)}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Certificate</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            {certifications.map((c, i) => (
              <div
                key={i}
                className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-200 text-xs flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-emerald-950 text-xs">{c.title}</span>
                    <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.2 rounded font-bold">
                      Verified
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-2">
                    <span>🏛️ {c.issuer}</span>
                    <span>•</span>
                    <span>📅 Year: {c.issueDate}</span>
                    <span>•</span>
                    <span className="font-mono text-slate-500">ID: {c.certificateNumber}</span>
                  </div>
                </div>

                {isEditing && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCertification(i)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                    title="Remove certification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {certifications.length === 0 && (
              <p className="text-xs text-slate-400 italic">No certifications listed yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Certification Modal */}
      {showAddCertModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <form
            onSubmit={handleAddCertification}
            className="bg-white rounded-3xl p-5 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" />
                Add Skill Certification Detail
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCertModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Certification Title / Course</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NSQF Level-4 Master Craftsmanship"
                  value={newCertTitle}
                  onChange={(e) => setNewCertTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Issuing Authority / Institution</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Skill Development Corporation"
                  value={newCertIssuer}
                  onChange={(e) => setNewCertIssuer(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Issue Year / Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 2024"
                    value={newCertDate}
                    onChange={(e) => setNewCertDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Certificate / Roll No.</label>
                  <input
                    type="text"
                    placeholder="e.g. NSDC-2024-8891"
                    value={newCertNumber}
                    onChange={(e) => setNewCertNumber(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddCertModal(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
              >
                Save Certificate
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

