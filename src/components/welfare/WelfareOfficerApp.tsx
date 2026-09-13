import React, { useState, useEffect } from 'react';
import { 
  HeartPulse, 
  Clock, 
  CheckCircle2, 
  Users, 
  AlertTriangle, 
  Search, 
  ShieldCheck, 
  DollarSign 
} from 'lucide-react';
import { WelfareClaim, CooperativeGrievance, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { MOCK_WELFARE_CLAIMS, MOCK_GRIEVANCES, MOCK_WORKERS } from '../../data/mockData';
import { apiLayer } from '../../services/apiLayer';

interface WelfareOfficerAppProps {
  currentLang: LanguageCode;
}

export const WelfareOfficerApp: React.FC<WelfareOfficerAppProps> = ({ currentLang }) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [claims, setClaims] = useState<WelfareClaim[]>(MOCK_WELFARE_CLAIMS);
  const [grievances, setGrievances] = useState<CooperativeGrievance[]>(MOCK_GRIEVANCES);
  const [activeTab, setActiveTab] = useState<'claims' | 'emergency_loans' | 'grievances' | 'insurance_pool'>('claims');
  const [selectedClaim, setSelectedClaim] = useState<WelfareClaim | null>(MOCK_WELFARE_CLAIMS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    apiLayer.getWelfareClaims().then((liveClaims) => {
      if (liveClaims && liveClaims.length > 0) {
        setClaims(liveClaims);
        setSelectedClaim(liveClaims[0]);
      }
    });
    apiLayer.getGrievances().then((liveGrievances) => {
      if (liveGrievances && liveGrievances.length > 0) {
        setGrievances(liveGrievances);
      }
    });
  }, []);

  // Officer review action
  const handleApproveClaim = async (claimId: string) => {
    const claim = claims.find(c => c.id === claimId);
    if (!claim) return;
    const notes = `${claim.notes || ''} [Approved by Welfare Officer on ${new Date().toLocaleDateString('en-IN')}]`;
    const approvedAmount = claim.requestedAmount;
    const status: WelfareClaim['status'] = 'Approved & Disbursed';

    setClaims(prev => prev.map(c => {
      if (c.id === claimId) {
        return {
          ...c,
          status,
          approvedAmount,
          notes,
        };
      }
      return c;
    }));
    if (selectedClaim?.id === claimId) {
      setSelectedClaim(prev => prev ? {
        ...prev,
        status,
        approvedAmount,
        notes
      } : null);
    }

    try {
      await apiLayer.updateWelfareClaim(claimId, { status, approvedAmount, notes });
    } catch (err) {
      console.warn('[WelfareOfficerApp] Error persisting claim approval:', err);
    }
  };

  const handleResolveGrievance = async (grievanceId: string) => {
    const status: CooperativeGrievance['status'] = 'resolved';
    const resolutionNote = 'Resolved by Cooperative Grievance Officer with mutually agreeable solution.';

    setGrievances(prev => prev.map(g => {
      if (g.id === grievanceId) {
        return {
          ...g,
          status,
          resolutionNote,
        };
      }
      return g;
    }));

    try {
      await apiLayer.resolveGrievance(grievanceId, { status, resolutionNote });
    } catch (err) {
      console.warn('[WelfareOfficerApp] Error persisting grievance resolution:', err);
    }
  };

  const filteredClaims = claims.filter(c => {
    const matchesSearch = c.workerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.claimCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.cooperativeSociety.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalDisbursed = claims
    .filter(c => c.status === 'Approved & Disbursed')
    .reduce((sum, c) => sum + c.approvedAmount, 0);

  const pendingCount = claims.filter(c => c.status === 'Under Review' || c.status === 'Documents Verified').length;

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      {/* Top Header */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-amber-700 flex items-center justify-center text-white shadow-lg border border-rose-400/20">
                <HeartPulse className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {t.role_welfare_officer || 'Cooperative Welfare & Support Desk'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {t.social_security || 'Social Security Trustee'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {t.role_welfare_officer_desc || 'Worker health security, accident coverage, education grants & emergency hardship relief'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-right">
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Welfare Pool Balance</div>
                <div className="text-lg font-bold text-emerald-400">₹32,45,000</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 border-b border-slate-800 overflow-x-auto text-xs font-medium">
            <button
              id="welfare-tab-claims"
              onClick={() => setActiveTab('claims')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'claims'
                  ? 'border-rose-400 text-rose-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.nav_welfare || 'Health & Welfare Claims'} ({claims.length})
            </button>
            <button
              id="welfare-tab-grievances"
              onClick={() => setActiveTab('grievances')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'grievances'
                  ? 'border-rose-400 text-rose-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Grievances & Safety Redressal ({grievances.length})
            </button>
            <button
              id="welfare-tab-insurance"
              onClick={() => setActiveTab('insurance_pool')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'insurance_pool'
                  ? 'border-rose-400 text-rose-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.insurance_cover || 'Cooperative Group Insurance Policy'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Pending Claims Review</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{pendingCount} Cases</div>
            <div className="text-xs text-amber-600 font-medium mt-1">Average review time 24 hours</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Disbursed Benefit Grants</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">₹{totalDisbursed.toLocaleString('en-IN')}</div>
            <div className="text-xs text-emerald-600 font-medium mt-1">Direct to worker bank accounts</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Covered Worker Members</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">1,240 Members</div>
            <div className="text-xs text-slate-500 mt-1">100% active group term cover</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Active Grievances</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">
              {grievances.filter(g => g.status !== 'resolved').length} Cases
            </div>
            <div className="text-xs text-slate-500 mt-1">Zero pending over 48h</div>
          </div>
        </div>

        {/* Claims Tab */}
        {activeTab === 'claims' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Claims List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by worker name, claim code or cooperative..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 outline-hidden focus:bg-white focus:border-rose-400"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 font-medium"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Documents Verified">Documents Verified</option>
                    <option value="Approved & Disbursed">Approved & Disbursed</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {filteredClaims.map((claim) => (
                    <div
                      key={claim.id}
                      onClick={() => setSelectedClaim(claim)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedClaim?.id === claim.id
                          ? 'border-rose-500 bg-rose-50/20 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-slate-700">{claim.claimCode}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              claim.status === 'Approved & Disbursed' ? 'bg-emerald-100 text-emerald-800' :
                              claim.status === 'Documents Verified' ? 'bg-blue-100 text-blue-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {claim.status}
                            </span>
                            <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                              {claim.claimType}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">{claim.workerName}</h4>
                          <p className="text-xs text-slate-500">{claim.cooperativeSociety}</p>
                          <p className="text-xs text-slate-600 italic line-clamp-1">{claim.notes}</p>
                        </div>

                        <div className="text-right sm:self-center">
                          <div className="text-base font-extrabold text-slate-900">₹{claim.requestedAmount.toLocaleString('en-IN')}</div>
                          <div className="text-[11px] text-slate-400">{claim.submissionDate}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Col: Selected Claim Detail & Approval */}
            <div className="space-y-4">
              {selectedClaim ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Claim Dossier</span>
                    <h3 className="font-bold text-base text-slate-900 mt-0.5">{selectedClaim.workerName}</h3>
                    <p className="text-xs text-slate-500">{selectedClaim.claimCode} • {selectedClaim.cooperativeSociety}</p>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Benefit Type</span>
                      <span className="font-semibold text-slate-900">{selectedClaim.claimType}</span>
                    </div>

                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Requested Relief</span>
                      <span className="font-bold text-rose-600">₹{selectedClaim.requestedAmount.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Disbursed Amount</span>
                      <span className="font-bold text-emerald-600">₹{selectedClaim.approvedAmount.toLocaleString('en-IN')}</span>
                    </div>

                    {selectedClaim.hospitalName && (
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="text-slate-500">Hospital / Clinic</span>
                        <span className="font-semibold text-slate-900">{selectedClaim.hospitalName}</span>
                      </div>
                    )}

                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Assigned Trustee</span>
                      <span className="font-medium text-slate-700">{selectedClaim.assignedOfficer}</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs space-y-1">
                      <span className="font-bold text-slate-900 block">Case Officer Notes:</span>
                      <p>{selectedClaim.notes || 'Awaiting document verification.'}</p>
                    </div>

                    {selectedClaim.status !== 'Approved & Disbursed' && (
                      <div className="pt-2 space-y-2">
                        <button
                          id={`btn-approve-${selectedClaim.id}`}
                          onClick={() => handleApproveClaim(selectedClaim.id)}
                          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve & Disburse ₹{selectedClaim.requestedAmount.toLocaleString('en-IN')}</span>
                        </button>
                        <button
                          onClick={() => alert(`Requested supplementary bills from ${selectedClaim.workerName}`)}
                          className="w-full py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                        >
                          Request Additional Documents
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
                  Select a claim from the list to view medical certificates and disburse funds.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Grievances Tab */}
        {activeTab === 'grievances' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Cooperative Grievance & Dispute Redressal</h2>
                <p className="text-xs text-slate-500">Every customer, worker, and institutional issue handled with cooperative mediation</p>
              </div>
            </div>

            <div className="space-y-3">
              {grievances.map((g) => (
                <div
                  key={g.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-800">{g.bookingCode}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        g.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' :
                        g.status === 'under_review' ? 'bg-blue-100 text-blue-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {g.status.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {g.issueCategory}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase">
                        By {g.complainantType} ({g.complainantName})
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{g.createdAt}</span>
                  </div>

                  <p className="text-xs text-slate-800 font-medium">{g.description}</p>

                  {g.resolutionNote && (
                    <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900">
                      <span className="font-bold">Cooperative Resolution: </span>
                      <span>{g.resolutionNote}</span>
                    </div>
                  )}

                  {g.status !== 'resolved' && (
                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleResolveGrievance(g.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        Mark as Resolved
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Insurance Pool Tab */}
        {activeTab === 'insurance_pool' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Cooperative Collective Insurance Architecture</h2>
              <p className="text-xs text-slate-500">Zero out-of-pocket health coverage financed directly by the ₹30 welfare levy on each service transaction.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Accident & Disability</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ₹5,00,000 group term cover for accidental death or permanent disability while on active duty or traveling to customer locations.
                </p>
                <div className="text-xs font-semibold text-slate-900 pt-1">Premium: Fully cooperative funded</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                  <HeartPulse className="w-5 h-5" />
                  <span>Hospitalization Cashless</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Up to ₹1,50,000 annual inpatient hospitalization reimbursement across 180+ empanelled Karnataka hospitals.
                </p>
                <div className="text-xs font-semibold text-slate-900 pt-1">Coverage: Worker + Spouse + 2 Children</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
                  <DollarSign className="w-5 h-5" />
                  <span>Children Scholarship & Pension</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Annual educational scholarships for school & college students of verified workers, plus matched cooperative old-age savings pool.
                </p>
                <div className="text-xs font-semibold text-slate-900 pt-1">Disbursed: 64 scholarships this year</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
