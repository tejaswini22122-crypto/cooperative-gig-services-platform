import React, { useState, useEffect } from 'react';
import { 
  Landmark, 
  Sparkles, 
  Building2, 
  Users, 
  ShieldCheck, 
  TrendingUp, 
  CheckCircle2, 
  MapPin 
} from 'lucide-react';
import { 
  CooperativeSociety, 
  AIDemandPrediction, 
  TrainingCourse, 
  LanguageCode 
} from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  MOCK_COOPERATIVE_SOCIETIES, 
  MOCK_TRAINING_COURSES 
} from '../../data/mockData';
import { apiLayer } from '../../services/apiLayer';

interface FederationAdminAppProps {
  currentLang: LanguageCode;
}

export const FederationAdminApp: React.FC<FederationAdminAppProps> = ({ currentLang }) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [societies, setSocieties] = useState<CooperativeSociety[]>(MOCK_COOPERATIVE_SOCIETIES);
  const [predictions, setPredictions] = useState<AIDemandPrediction[]>([]);
  const [courses, setCourses] = useState<TrainingCourse[]>(MOCK_TRAINING_COURSES);
  const [activeTab, setActiveTab] = useState<'overview' | 'societies' | 'demand_ai' | 'service_map' | 'training' | 'governance'>('overview');
  const [selectedCity, setSelectedCity] = useState<'All' | 'Bengaluru' | 'Mysuru' | 'Hubballi' | 'Belagavi'>('All');

  useEffect(() => {
    let isMounted = true;

    apiLayer.getCooperativeSocieties().then(data => {
      if (isMounted && data && data.length > 0) {
        setSocieties(data);
      }
    }).catch(err => {
      console.warn('[FederationAdminApp] Failed to load societies:', err);
    });

    apiLayer.getTrainingCourses().then(data => {
      if (isMounted && data && data.length > 0) {
        setCourses(data);
      }
    }).catch(err => {
      console.warn('[FederationAdminApp] Failed to load courses:', err);
    });

    apiLayer.getDemandForecast().then(res => {
      if (isMounted && res.forecasts && res.forecasts.length > 0) {
        setPredictions(res.forecasts);
      }
    }).catch(err => {
      console.warn('[FederationAdminApp] Failed to load forecasts:', err);
    });

    return () => { isMounted = false; };
  }, []);

  const [rebalancingIds, setRebalancingIds] = useState<Record<string, boolean>>({});

  // Handle AI allocation action
  const handleTriggerRebalance = async (predId: string) => {
    const pred = predictions.find(p => p.id === predId);
    if (!pred) return;

    setRebalancingIds(prev => ({ ...prev, [predId]: true }));
    const count = pred.recommendedWorkerAllocation ?? pred.recommendedAllocation ?? 1;
    const destSociety = societies.find(s => s.city === pred.city) || societies[0];
    const sourceSociety = societies.find(s => s.id !== destSociety?.id) || societies[1] || societies[0];

    try {
      await apiLayer.createWorkforceRedistribution({
        predictionId: pred.id,
        sourceSocietyId: sourceSociety?.id,
        sourceSocietyName: sourceSociety?.name || 'Karnataka Apex Federation Labour Pool',
        destinationSocietyId: destSociety?.id,
        destinationSocietyName: destSociety?.name || `${pred.city || 'Regional'} Trade Cooperative Society`,
        destinationZone: pred.zone,
        destinationCity: pred.city,
        serviceCategory: pred.serviceCategory || pred.service || 'General Trade',
        workerCount: count,
        allocationDetails: {
          timeHorizon: pred.timeHorizon,
          actionRecommendation: pred.trainingRecommendation,
          originCity: sourceSociety?.city || 'Karnataka Federation Hub'
        },
        reason: pred.reason || pred.reasoning || 'AI Demand Surge Redistribution',
        demandContext: pred.predictedDemandIndex || pred.demandLevel || 'High Demand',
        status: 'balanced'
      });
    } catch (err) {
      console.warn('[FederationAdminApp] Redistribution persistence error:', err);
    } finally {
      setRebalancingIds(prev => ({ ...prev, [predId]: false }));
      setPredictions(prev => prev.map(p => {
        if (p.id === predId) {
          return {
            ...p,
            actionStatus: 'balanced',
            reason: `${p.reason || p.reasoning} [Federation dynamic rebalancing order dispatched: ${count} certified artisans mobilized to ${p.zone}]`,
          };
        }
        return p;
      }));
    }
  };

  const filteredSocieties = societies.filter(s => selectedCity === 'All' || s.city === selectedCity);

  const totalWorkers = societies.reduce((sum, s) => sum + s.totalWorkers, 0);
  const totalMonthlyRevenue = societies.reduce((sum, s) => sum + s.monthlyRevenue, 0);
  const totalWelfareFund = societies.reduce((sum, s) => sum + s.welfarePoolBalance, 0);
  const avgSatisfaction = (societies.reduce((sum, s) => sum + s.avgRating, 0) / societies.length).toFixed(2);

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white shadow-lg border border-blue-400/20">
                <Landmark className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {t.role_federation_admin || 'Karnataka Federation of Labour Cooperatives'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    Apex Federation
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {t.role_federation_admin_desc || 'Inter-society governance, state-wide AI demand forecasting, welfare auditing & ethical workforce standards'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-right">
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Federation Volume</div>
                <div className="text-lg font-bold text-emerald-400">₹{totalMonthlyRevenue.toLocaleString('en-IN')} / mo</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 border-b border-slate-800 overflow-x-auto text-xs font-medium">
            <button
              id="fed-tab-overview"
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-blue-400 text-blue-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.nav_overview || 'Overview'}
            </button>
            <button
              id="fed-tab-societies"
              onClick={() => setActiveTab('societies')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'societies'
                  ? 'border-blue-400 text-blue-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Member Societies ({societies.length})
            </button>
            <button
              id="fed-tab-demand"
              onClick={() => setActiveTab('demand_ai')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'demand_ai'
                  ? 'border-blue-400 text-blue-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.nav_forecasting || 'AI Demand Forecasting'}</span>
            </button>
            <button
              id="fed-tab-map"
              onClick={() => setActiveTab('service_map')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'service_map'
                  ? 'border-blue-400 text-blue-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Service Map & Heatmaps
            </button>
            <button
              id="fed-tab-training"
              onClick={() => setActiveTab('training')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'training'
                  ? 'border-blue-400 text-blue-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Skill Academy & Certification
            </button>
            <button
              id="fed-tab-governance"
              onClick={() => setActiveTab('governance')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'governance'
                  ? 'border-blue-400 text-blue-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Democratic Governance & Audit
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Affiliated Societies</span>
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{societies.length} Societies</div>
            <div className="text-xs text-slate-500 mt-1">Bengaluru, Mysuru, Hubballi, Belagavi</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Total Worker Members</span>
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{totalWorkers} Workers</div>
            <div className="text-xs text-emerald-600 font-medium mt-1">98.4% verified credentials</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Cumulative Welfare Pool</span>
              <ShieldCheck className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">₹{(totalWelfareFund / 100000).toFixed(1)} Lakhs</div>
            <div className="text-xs text-slate-500 mt-1">Fully solvent social security</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Federation Avg Rating</span>
              <TrendingUp className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{avgSatisfaction} ★</div>
            <div className="text-xs text-slate-500 mt-1">Across 5,800+ monthly bookings</div>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Regional Performance Overview</h2>
                    <p className="text-xs text-slate-500">Cooperative service hubs by district</p>
                  </div>
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
                    {(['All', 'Bengaluru', 'Mysuru', 'Hubballi', 'Belagavi'] as const).map(city => (
                      <button
                        key={city}
                        onClick={() => setSelectedCity(city)}
                        className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                          selectedCity === city ? 'bg-white font-bold text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredSocieties.map(soc => (
                    <div
                      key={soc.id}
                      className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition-all bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {soc.city}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {soc.verificationRate}% Verified
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-900">{soc.name}</h4>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span>President: {soc.presidentName}</span>
                          <span>•</span>
                          <span>{soc.totalWorkers} Workers</span>
                          <span>•</span>
                          <span>{soc.monthlyRevenue.toLocaleString('en-IN')} Vol</span>
                        </div>
                      </div>

                      <div className="text-right sm:self-center">
                        <div className="text-sm font-bold text-slate-900">₹{soc.welfarePoolBalance.toLocaleString('en-IN')}</div>
                        <div className="text-[11px] text-slate-400">Welfare Pool</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Col: AI Summary & Health */}
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-5 text-white shadow-md space-y-3">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>Apex AI Dispatch Engine</span>
                </div>
                <h3 className="font-bold text-sm">Real-time Cross-Cooperative Load Balancing</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The federation machine intelligence models predict hyper-local service spikes 48 hours in advance, giving member cooperatives lead time to mobilize technicians and prevent customer turnaround delays.
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-emerald-300">
                  <span>Current Imbalance Index: 12% (Low)</span>
                  <button
                    onClick={() => setActiveTab('demand_ai')}
                    className="font-bold underline hover:text-white cursor-pointer"
                  >
                    View {predictions.length} Forecasts
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">State Federation Governance Pillars</h3>
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>One Worker, One Vote cooperative board elections</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Standard minimum floor wage tariffs enforced state-wide</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>100% transparent algorithmic dispatch audit trails</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Demand Forecasting Tab */}
        {activeTab === 'demand_ai' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span>AI Predictive Demand & Workforce Redistribution</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Projections synthesized from weather radar, calendar events, housing density & historical cooperative request velocity
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {predictions.map(pred => {
                const isVeryHigh = (pred.predictedDemandIndex || pred.demandLevel) === 'Very High';
                const isHigh = (pred.predictedDemandIndex || pred.demandLevel) === 'High';
                const demandLabel = pred.predictedDemandIndex || pred.demandLevel || 'Normal';
                const currentWorkers = pred.currentWorkersAvailable ?? pred.availableWorkers ?? 0;
                const neededWorkers = pred.recommendedWorkerAllocation ?? pred.recommendedAllocation ?? 0;
                const shortage = pred.skillShortageCount ?? pred.shortage ?? 0;

                return (
                  <div
                    key={pred.id}
                    className={`p-5 rounded-2xl border transition-all space-y-3 ${
                      isVeryHigh
                        ? 'border-amber-300 bg-amber-50/40'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono">
                          {pred.timeHorizon}
                        </span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isVeryHigh ? 'bg-rose-100 text-rose-800' :
                          isHigh ? 'bg-amber-100 text-amber-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {demandLabel} Demand
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{pred.city}</span>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{pred.serviceCategory || pred.service}</h3>
                      <p className="text-xs text-slate-500 font-medium">{pred.zone}</p>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{pred.reason || pred.reasoning}</p>

                    <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-xl border border-slate-200 text-center text-xs">
                      <div>
                        <div className="text-slate-400 text-[10px] uppercase font-bold">Current Supply</div>
                        <div className="text-sm font-bold text-slate-800">{currentWorkers}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[10px] uppercase font-bold">Predicted Need</div>
                        <div className="text-sm font-bold text-amber-600">{neededWorkers}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[10px] uppercase font-bold">Shortage</div>
                        <div className="text-sm font-bold text-rose-600">
                          {shortage > 0 ? `+${shortage}` : 'Balanced'}
                        </div>
                      </div>
                    </div>

                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 space-y-1">
                    <span className="font-bold block">Action Recommendation:</span>
                    <p>{pred.trainingRecommendation}</p>
                  </div>

                  <div className="pt-1 flex items-center justify-end">
                    {pred.actionStatus === 'balanced' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Workforce Rebalanced</span>
                      </span>
                    ) : (
                      <button
                        disabled={Boolean(rebalancingIds[pred.id])}
                        onClick={() => handleTriggerRebalance(pred.id)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                      >
                        {rebalancingIds[pred.id] ? 'Authorizing...' : 'Authorize Inter-Society Redistribution'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}

        {/* Member Societies Tab */}
        {activeTab === 'societies' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Registered Primary Cooperative Societies</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <th className="py-3 px-3">Society Name</th>
                    <th className="py-3 px-3">Reg. Number</th>
                    <th className="py-3 px-3">City</th>
                    <th className="py-3 px-3">President</th>
                    <th className="py-3 px-3">Members</th>
                    <th className="py-3 px-3">Monthly Vol</th>
                    <th className="py-3 px-3">Welfare Pool</th>
                    <th className="py-3 px-3 text-right">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {societies.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 font-semibold text-slate-900">{s.name}</td>
                      <td className="py-3 px-3 font-mono text-slate-500">{s.registrationNumber}</td>
                      <td className="py-3 px-3 font-bold text-blue-700">{s.city}</td>
                      <td className="py-3 px-3">{s.presidentName}</td>
                      <td className="py-3 px-3">{s.totalWorkers} workers</td>
                      <td className="py-3 px-3">₹{s.monthlyRevenue.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 font-bold text-emerald-700">₹{s.welfarePoolBalance.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-right font-bold text-amber-600">{s.avgRating} ★</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Service Map Tab */}
        {activeTab === 'service_map' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Geographic Density & Service Hubs</h2>
            <p className="text-xs text-slate-500">Live operational heatmaps across Karnataka cooperative clusters</p>
            
            <div className="h-80 bg-slate-900 rounded-2xl relative overflow-hidden flex items-center justify-center p-6 text-center border border-slate-800">
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
              
              {/* Simulated Map Markers */}
              <div className="absolute top-1/4 left-1/3 p-2 bg-emerald-500/20 border border-emerald-400 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Bengaluru Hub (1,240 workers)</span>
              </div>
              <div className="absolute bottom-1/3 left-1/4 p-2 bg-blue-500/20 border border-blue-400 text-blue-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span>Mysuru Hub (340 workers)</span>
              </div>
              <div className="absolute top-1/3 right-1/4 p-2 bg-amber-500/20 border border-amber-400 text-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Hubballi Hub (280 workers)</span>
              </div>
              <div className="absolute top-1/4 right-1/3 p-2 bg-purple-500/20 border border-purple-400 text-purple-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg">
                <MapPin className="w-4 h-4 text-purple-400" />
                <span>Belagavi Hub (210 workers)</span>
              </div>

              <div className="relative z-10 max-w-md bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-slate-700 text-white">
                <div className="text-xs font-bold uppercase text-emerald-400 tracking-wider">Live Federation Grid</div>
                <div className="text-sm font-bold mt-1">12 Cooperative Dispatch Hubs Active</div>
                <p className="text-xs text-slate-300 mt-1">
                  Target response radius: 3-5 km per cluster. Zero surge fees. 100% standardized rates across all Karnataka zones.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Training Tab */}
        {activeTab === 'training' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Cooperative Skill Academy & Upskilling</h2>
            <p className="text-xs text-slate-500">Government recognized vocational curriculum upgrading informal workers into certified masters</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {courses.map(course => (
                <div key={course.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      {course.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{course.durationHours} Hours</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{course.title}</h3>
                    <p className="text-xs text-slate-500">{course.level} • {course.modulesCount} Video Modules</p>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 mb-1">
                      <span>Worker Completion</span>
                      <span className="font-bold text-emerald-700">{course.completionRatePercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${course.completionRatePercent}%` }}></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span>{course.enrolledWorkers} Members Enrolled</span>
                    <span className="font-semibold text-slate-700">Valid for {course.validityYears} Years</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Governance Tab */}
        {activeTab === 'governance' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Democratic Governance & Statutory Audits</h2>
            <p className="text-xs text-slate-500">Transparency protocols safeguarding cooperative autonomy and worker welfare</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-bold text-xs text-slate-900">Worker Board Representation</h3>
                <p className="text-xs text-slate-600">
                  45% of Federation Steering Committee seats are democratically elected by active blue-collar worker members every 3 years.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-bold text-xs text-slate-900">Audited Welfare Solvency</h3>
                <p className="text-xs text-slate-600">
                  Independent actuarial audit verified 100% solvency for the ₹32+ Lakh health and insurance reserve funds.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-bold text-xs text-slate-900">Anti-Monopoly Fair Dispatch</h3>
                <p className="text-xs text-slate-600">
                  Strict capping prevents preferential job allocation or rating penalty algorithms that exploit worker availability.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
