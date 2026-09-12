import React, { useState } from 'react';
import { MOCK_DEMAND_PREDICTIONS } from '../../data/mockData';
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
  GraduationCap
} from 'lucide-react';
import { AIDemandPrediction } from '../../types';

export const AdminAiForecasting: React.FC = () => {
  const [selectedPrediction, setSelectedPrediction] = useState<AIDemandPrediction>(MOCK_DEMAND_PREDICTIONS[0]);
  const [mobilizedState, setMobilizedState] = useState<{ [key: string]: boolean }>({});

  const handleMobilize = (id: string) => {
    setMobilizedState((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-200">
      {/* AI Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white rounded-3xl p-6 shadow-xl border border-indigo-900/50 space-y-3">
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
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          Proprietary cooperative neural model analyzing seasonal climate spikes, housing cluster density, 
          past order frequencies, and artisan shift availability to prevent bottleneck surges and optimize member earnings.
        </p>
      </div>

      {/* Real-time Signals Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>High-Confidence Predictive Signals ({selectedPrediction.city})</span>
          </h3>
          <span className="text-xs text-emerald-800 bg-emerald-100 font-bold px-2.5 py-0.5 rounded-full">
            Model Precision: 94.2%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_DEMAND_PREDICTIONS.map((pred) => {
            const isSelected = selectedPrediction.id === pred.id;
            const isMobilized = mobilizedState[pred.id];
            const isVeryHigh = pred.predictedDemandIndex === 'Very High';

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
                    {pred.serviceCategory}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                      isVeryHigh
                        ? 'bg-rose-100 text-rose-800 animate-pulse'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {pred.predictedDemandIndex} DEMAND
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
                    <span className="font-bold text-slate-900">{pred.projectedBookingsNext48h} orders</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Active Workers</span>
                    <span className="font-bold text-slate-700">{pred.currentWorkersAvailable}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mobilization Target</span>
                    <span className="font-bold text-emerald-800">{pred.recommendedWorkerAllocation} Artisans</span>
                  </div>
                  {pred.skillShortageCount > 0 && (
                    <div className="flex justify-between text-rose-700 font-semibold pt-1 border-t border-slate-200">
                      <span>Deficit Gap</span>
                      <span>-{pred.skillShortageCount} artisans</span>
                    </div>
                  )}
                </div>

                <div className="pt-1">
                  {isMobilized ? (
                    <div className="w-full py-2 bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Mobilization Broadcasted</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMobilize(pred.id);
                      }}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Mobilize Workers</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Forecast Breakdown Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Cooperative Action Plan Analysis
            </span>
            <h3 className="font-bold text-slate-900 text-base">
              {selectedPrediction.zone} — {selectedPrediction.serviceCategory}
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-emerald-700" />
            <span>AI Confidence: 96%</span>
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <span className="font-bold text-slate-900 block mb-1">Underlying AI Drivers & Regional Triggers:</span>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-700 leading-relaxed">
              {selectedPrediction.reason}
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
              Mobilize <strong>{selectedPrediction.recommendedWorkerAllocation} certified cooperative workers</strong> from adjacent zones with shift subsidy of ₹100 co-funded through municipal seasonal contingency fund.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
