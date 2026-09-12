import React, { useState } from 'react';
import { 
  FileText, 
  X, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  HeartHandshake, 
  Building2, 
  Landmark, 
  HeartPulse, 
  Users,
  Sparkles
} from 'lucide-react';

interface PrototypeDocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrototypeDocumentationModal: React.FC<PrototypeDocumentationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeDocTab, setActiveDocTab] = useState<'differentiators' | 'flows' | 'architecture' | 'benefits' | 'standards'>('differentiators');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        {/* Modal Top Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-xs">
              <HeartHandshake className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300">
                Community Cooperative Platform
              </span>
              <h2 className="text-base sm:text-lg font-black text-white">
                Co-op Connect Architecture & Model Charter
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveDocTab('differentiators')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeDocTab === 'differentiators' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Cooperative vs Aggregators
          </button>

          <button
            onClick={() => setActiveDocTab('flows')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeDocTab === 'flows' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            6-Role Ecosystem Workflows
          </button>

          <button
            onClick={() => setActiveDocTab('architecture')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeDocTab === 'architecture' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Institutional & Apex Matrix
          </button>

          <button
            onClick={() => setActiveDocTab('benefits')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeDocTab === 'benefits' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Social Security & Welfare
          </button>

          <button
            onClick={() => setActiveDocTab('standards')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeDocTab === 'standards' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Fair Tariffs & Allocation
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-xs sm:text-sm flex-1 leading-relaxed">
          {activeDocTab === 'differentiators' && (
            <div className="space-y-5">
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4">
                <h3 className="font-extrabold text-emerald-950 text-sm sm:text-base flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  <span>Why Co-op Connect Leads in Fairness & Community Trust</span>
                </h3>
                <p className="text-xs text-emerald-800 mt-1">
                  A community-owned cooperative services ecosystem where workers receive fair compensation and households enjoy reliable, transparent pricing.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-rose-700 uppercase block">Conventional Gig Aggregators</span>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                    <li><strong>25% - 35% commission</strong> deducted from every service order.</li>
                    <li>Opaque algorithmic penalties and unannounced worker suspensions.</li>
                    <li>Zero social security, pension, or health coverage provided to service workers.</li>
                    <li>Arbitrary surge pricing inflated for customers.</li>
                    <li>No local cooperative accountability or institutional grievance desk.</li>
                  </ul>
                </div>

                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-300 space-y-2">
                  <span className="text-xs font-bold text-emerald-900 uppercase block">Co-op Connect Cooperative Platform</span>
                  <ul className="space-y-1.5 text-xs text-emerald-950 list-disc list-inside">
                    <li><strong>Zero Middleman Platform Cut:</strong> 75%+ goes straight to worker.</li>
                    <li><strong>Welfare & Insurance Pool (5%):</strong> Direct group term insurance and hospital cover.</li>
                    <li><strong>Verified Skill Certifications:</strong> Background verified, certified trade masters.</li>
                    <li><strong>Transparent Fair Price Floors:</strong> Standardized, honest wage rates.</li>
                    <li><strong>Democratic Governance:</strong> 1 Worker 1 Vote cooperative structure.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeDocTab === 'flows' && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">6-Role Coordinated Workflows</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-emerald-800 uppercase block">1. Customer</span>
                  <p className="text-slate-600">Service Discovery → Verified Worker Selection → Transparent Cost Breakdown → Safe-Start OTP → UPI / Card Pay → Direct Review.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-amber-800 uppercase block">2. Worker Member</span>
                  <p className="text-slate-600">Online Duty Switch → Incoming Job Alert with Guaranteed Take-Home → Safe Start OTP → Job Complete → Instant UPI Payout.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-blue-800 uppercase block">3. Primary Society Admin</span>
                  <p className="text-slate-600">Worker Document Onboarding → Physical Skill Inspection → Local Dispatch Audit → Base Tariff Calibration.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-indigo-800 uppercase block">4. Federation Apex Admin</span>
                  <p className="text-slate-600">Inter-Society Governance → State-wide AI Demand Forecasting → Capacity Redistribution → Vocational Academy Standards.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-teal-800 uppercase block">5. Institutional Customer</span>
                  <p className="text-slate-600">Multi-Unit Bulk RFPs → Annual Maintenance Contracts (AMC) → Guaranteed SLA Response → Consolidated Monthly GST Invoicing.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-rose-800 uppercase block">6. Welfare & Support Officer</span>
                  <p className="text-slate-600">Inpatient Medical Claims → Emergency Relief Grants → Child Education Scholarships → Mediate Grievances.</p>
                </div>
              </div>
            </div>
          )}

          {activeDocTab === 'architecture' && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Enterprise Multi-Tier Architecture</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-xs text-emerald-900 block flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-700" />
                    <span>Primary Cooperative Level</span>
                  </span>
                  <p className="text-xs text-slate-600">City & Ward level service guilds (Bengaluru Plumbers, Mysuru Electricians, Hubballi Carpenters) managing local trade artisans.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-xs text-blue-900 block flex items-center gap-1.5">
                    <Landmark className="w-4 h-4 text-blue-700" />
                    <span>Apex Federation Level</span>
                  </span>
                  <p className="text-xs text-slate-600">State-level coordination body providing AI prediction, collective procurement, legal representation, and standardized insurance negotiation.</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-bold text-xs text-rose-900 block flex items-center gap-1.5">
                    <HeartPulse className="w-4 h-4 text-rose-700" />
                    <span>Welfare Pool Trustee</span>
                  </span>
                  <p className="text-xs text-slate-600">Transparent escrow governance ensuring 5% of all transaction volume is audited and ring-fenced strictly for worker benefits.</p>
                </div>
              </div>
            </div>
          )}

          {activeDocTab === 'benefits' && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Worker Social Security & Welfare Ecosystem</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                  <span className="font-bold text-emerald-950 block">Comprehensive Health & Accidental Insurance</span>
                  <p className="text-slate-600">
                    Active cooperative workers receive group health coverage up to ₹5,00,000 and 24x7 accidental term protection.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
                  <span className="font-bold text-blue-950 block">Retirement & Pension Security</span>
                  <p className="text-slate-600">
                    A portion of the transaction welfare pool is matched and co-credited toward long-term pension funds for enrolled artisans.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                  <span className="font-bold text-amber-950 block">Children's Educational Scholarships</span>
                  <p className="text-slate-600">
                    Annual scholarship grants for school & college students of verified cooperative worker members.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
                  <span className="font-bold text-purple-950 block">Emergency Welfare Relief Fund</span>
                  <p className="text-slate-600">
                    Zero-interest contingency advances for medical emergencies or tool upgrades during seasonal disruptions.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeDocTab === 'standards' && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Fair Wage Tariffs & Algorithmic Parity</h3>
              <div className="space-y-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900">Democratic Floor Pricing:</span>
                  <p className="text-slate-600">Service rates are set collaboratively through fair wage standards ensuring workers earn dignified livable hourly wages without excessive markups.</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900">Non-Exploitative Dispatch:</span>
                  <p className="text-slate-600">Zero punitive cancellation metrics or shadow-banning. Jobs are allocated based on geographical proximity, skill certification, and fair rotation.</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900">Safe-Start Customer OTP:</span>
                  <p className="text-slate-600">Work orders only commence when the customer provides their private 4-digit code to the technician upon arrival at the premises.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between rounded-b-3xl">
          <span className="text-[11px] text-slate-500">
            Co-op Connect • Trusted Home & Community Services
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
