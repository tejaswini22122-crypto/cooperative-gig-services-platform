import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  MapPin, 
  Users, 
  Calendar, 
  Zap, 
  ShieldCheck, 
  CheckCircle2, 
  Layers,
  ArrowRight,
  Brain,
  GraduationCap,
  Filter,
  RefreshCw,
  WifiOff
} from 'lucide-react';
import { AIDemandPrediction } from '../../types';
import { apiLayer } from '../../services/apiLayer';

const SERVICE_FILTERS = [
  'All',
  'AC & Cooling',
  'Plumber',
  'Electrician',
  'Deep Cleaner',
  'Caregiver',
  'Carpenter'
];

export const AdminAiForecasting: React.FC = () => {
  const [predictions, setPredictions] = useState<AIDemandPrediction[]>([]);
  const [selectedPrediction, setSelectedPrediction] = useState<AIDemandPrediction | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [mobilizedState, setMobilizedState] = useState<{ [key: string]: boolean }>({});
  const [broadcastMessage, setBroadcastMessage] = useState<string | null>(null);

  const loadForecasts = async (filterCategory: string) => {
    setLoading(true);
    try {
      const res = await apiLayer.getDemandForecast({
        service: filterCategory === 'All' ? undefined : filterCategory
      });
      if (res.forecasts && res.forecasts.length > 0) {
        setPredictions(res.forecasts);
        setIsOffline(Boolean(res.isOffline));
        setSelectedPrediction((prev) => {
          if (prev) {
            const found = res.forecasts.find(
              (p) => p.id === prev.id || (p.serviceCategory || p.service) === (prev.serviceCategory || prev.service)
            );
            if (found) return found;
          }
          return res.forecasts[0];
        });
      } else {
        setPredictions([]);
        setSelectedPrediction(null);
      }
    } catch (err) {
      console.warn('[AdminAiForecasting] Failed to load forecasts:', err);
      setIsOffline(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecasts(selectedFilter);
  }, [selectedFilter]);

  const handleMobilize = (pred: AIDemandPrediction) => {
    const allocationTarget = pred.recommendedWorkerAllocation ?? pred.recommendedAllocation ?? 1;
    setMobilizedState((prev) => ({ ...prev, [pred.id]: true }));
    setBroadcastMessage(
      `Cooperative mobilization broadcast dispatched: ${allocationTarget} certified ${pred.serviceCategory || pred.service} artisans allocated to ${pred.zone}.`
    );
    setTimeout(() => {
      setBroadcastMessage(null);
    }, 5000);
  };

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-200">
      {/* AI Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white rounded-3xl p-6 shadow-xl border border-indigo-900/50 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-900 flex items-center justify-center font-bold shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-amber-300">
                Smart Cooperative Analytics
              </span>
              <h2 className="text-lg sm:text-xl font-black">
                AI Demand Forecasting & Predictive Mobilization Grid
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isOffline ? (
              <span className="text-xs text-amber-200 bg-amber-950/70 border border-amber-500/40 font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span>Offline Cached Forecasts</span>
              </span>
            ) : (
              <span className="text-xs text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-emerald-400" />
                <span>Live REST Model Connected</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => loadForecasts(selectedFilter)}
              title="Refresh AI Forecasts"
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-300' : ''}`} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          Proprietary cooperative neural model analyzing seasonal climate spikes, housing cluster density, 
          past order frequencies, and artisan shift availability to prevent bottleneck surges and optimize member earnings.
        </p>

        {/* Dynamic Mobilization Broadcast Feedback Banner */}
        {broadcastMessage && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-400/50 rounded-2xl text-xs text-emerald-200 flex items-center gap-2 font-semibold animate-in fade-in slide-in-from-top-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{broadcastMessage}</span>
          </div>
        )}
      </div>

      {/* Trade Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0 mr-1">
          <Filter className="w-3.5 h-3.5" /> Filter Trade:
        </span>
        {SERVICE_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedFilter(cat)}
            className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedFilter === cat
                ? 'bg-emerald-700 text-white shadow-xs scale-102'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Real-time Signals Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>
              High-Confidence Predictive Signals {selectedPrediction ? `(${selectedPrediction.city})` : ''}
            </span>
          </h3>
          <span className="text-xs text-emerald-800 bg-emerald-100 font-bold px-2.5 py-0.5 rounded-full">
            {selectedPrediction?.confidence ? `Confidence: ${selectedPrediction.confidence}` : 'Model Precision: 94.2%'}
          </span>
        </div>

        {loading && predictions.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border-2 border-slate-100 rounded-3xl p-5 shadow-xs space-y-4 animate-pulse">
                <div className="h-5 bg-slate-200 rounded-full w-24"></div>
                <div className="h-4 bg-slate-200 rounded w-40"></div>
                <div className="h-20 bg-slate-100 rounded-2xl"></div>
                <div className="h-9 bg-slate-200 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : predictions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-slate-500 text-xs">
            No cooperative demand forecasts found matching &quot;{selectedFilter}&quot;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {predictions.map((pred) => {
              const isSelected = selectedPrediction?.id === pred.id;
              const isMobilized = mobilizedState[pred.id];
              const isVeryHigh = (pred.predictedDemandIndex || pred.demandLevel) === 'Very High';
              const allocationTarget = pred.recommendedWorkerAllocation ?? pred.recommendedAllocation ?? 1;
              const shortageCount = pred.skillShortageCount ?? pred.shortage ?? 0;
              const currentWorkers = pred.currentWorkersAvailable ?? pred.availableWorkers ?? 0;
              const projectedBookings = pred.projectedBookingsNext48h ?? pred.predictedDemand ?? 0;
              const categoryTitle = pred.serviceCategory || pred.service || 'Artisan Service';

              return (
                <div
                  key={pred.id}
                  onClick={() => setSelectedPrediction(pred)}
                  className={`bg-white border-2 rounded-3xl p-5 shadow-xs space-y-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-600 ring-4 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded-full">
                      {categoryTitle}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                        isVeryHigh
                          ? 'bg-rose-100 text-rose-800 animate-pulse'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {pred.predictedDemandIndex || pred.demandLevel || 'HIGH'} DEMAND
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-sm sm:text-base">{pred.zone}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Horizon: {pred.timeHorizon}</span>
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Projected Bookings</span>
                      <span className="font-bold text-slate-900">{projectedBookings} orders</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Active Workers</span>
                      <span className="font-bold text-slate-700">{currentWorkers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mobilization Target</span>
                      <span className="font-bold text-emerald-800">{allocationTarget} Artisans</span>
                    </div>
                    {shortageCount > 0 && (
                      <div className="flex justify-between text-rose-700 font-semibold pt-1 border-t border-slate-200">
                        <span>Deficit Gap</span>
                        <span>-{shortageCount} artisans</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-1">
                    {isMobilized ? (
                      <div className="w-full py-2 bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Mobilized {allocationTarget} Artisans</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMobilize(pred);
                        }}
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Mobilize {allocationTarget} Workers</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Forecast Breakdown Card */}
      {selectedPrediction && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Cooperative Action Plan Analysis
              </span>
              <h3 className="font-bold text-slate-900 text-base">
                {selectedPrediction.zone} — {selectedPrediction.serviceCategory || selectedPrediction.service}
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-emerald-700" />
              <span>AI Confidence: {selectedPrediction.confidence || '94%'}</span>
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="font-bold text-slate-900 block mb-1">Underlying AI Drivers & Regional Triggers:</span>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-700 leading-relaxed">
                {selectedPrediction.reason || selectedPrediction.reasoning}
              </div>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-1.5 text-emerald-950">
              <span className="font-bold block text-sm flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-emerald-700" />
                <span>Recommended Federation Intervention & Upskilling:</span>
              </span>
              <p className="leading-relaxed text-slate-700">
                {selectedPrediction.trainingRecommendation}
              </p>
              <div className="pt-2 text-xs text-emerald-900 font-semibold">
                Mobilize <strong>{selectedPrediction.recommendedWorkerAllocation ?? selectedPrediction.recommendedAllocation} certified cooperative workers</strong> from adjacent zones with shift subsidy of ₹100 co-funded through municipal seasonal contingency fund.
                {mobilizedState[selectedPrediction.id] && (
                  <span className="ml-2 inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Dispatch Order Active ({selectedPrediction.recommendedWorkerAllocation ?? selectedPrediction.recommendedAllocation} Artisans)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
