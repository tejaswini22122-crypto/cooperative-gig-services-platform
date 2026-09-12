import React, { useState } from 'react';
import { Worker, ServiceCategory, LanguageCode } from '../../types';
import { TRANSLATIONS, getTranslatedServiceName } from '../../data/translations';
import { 
  ArrowLeft, 
  Search, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  ArrowRight,
  Filter
} from 'lucide-react';

interface WorkerListProps {
  workers: Worker[];
  selectedCategory?: ServiceCategory;
  currentLang: LanguageCode;
  onBack: () => void;
  onSelectWorker: (worker: Worker) => void;
}

export const WorkerList: React.FC<WorkerListProps> = ({
  workers,
  selectedCategory,
  currentLang,
  onBack,
  onSelectWorker,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [maxDistance, setMaxDistance] = useState(5);
  const [minRating, setMinRating] = useState(4.5);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'price' | 'experience'>('distance');

  // Filter workers based on selected category skill or general match
  let filtered = workers.filter((w) => {
    if (selectedCategory) {
      const matchPrimary = w.primarySkill.toLowerCase().includes(selectedCategory.name.toLowerCase()) ||
        selectedCategory.name.toLowerCase().includes(w.primarySkill.toLowerCase());
      const matchSub = w.skills.some((sk) => 
        selectedCategory.subcategories.some((sub) => sub.toLowerCase().includes(sk.toLowerCase()))
      );
      if (!matchPrimary && !matchSub) return false;
    }
    if (w.distanceKm > maxDistance) return false;
    if (w.rating < minRating) return false;
    if (onlyAvailable && !w.isAvailable) return false;
    if (searchQuery) {
      const matchName = w.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSkill = w.skills.some((sk) => sk.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchSociety = w.cooperativeSociety.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchName && !matchSkill && !matchSociety) return false;
    }
    return true;
  });

  // Sort workers
  filtered.sort((a, b) => {
    if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'price') return a.baseRatePerHour - b.baseRatePerHour;
    if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
    return 0;
  });

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title={t.back || 'Back'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>{selectedCategory ? getTranslatedServiceName(selectedCategory.name, currentLang) : (t.verified_cooperative_workers || 'Verified Cooperative Workers')}</span>
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                {filtered.length} found
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Direct cooperative member matching • Transparent minimum wage tariffs
            </p>
          </div>
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <span className="text-xs font-semibold text-slate-500">{t.sort_by || 'Sort by'}:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="distance">{t.nearest_distance || 'Nearest Distance'}</option>
            <option value="rating">{t.top_rated || 'Top Rated'}</option>
            <option value="price">{t.lowest_rate || 'Lowest Rate'}</option>
            <option value="experience">{t.most_experienced || 'Most Experienced'}</option>
          </select>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            {t.matching_filters || 'Matching Filters'}
          </span>
          <button
            onClick={() => {
              setMaxDistance(10);
              setMinRating(4.0);
              setOnlyAvailable(false);
              setSearchQuery('');
            }}
            className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            {t.reset_filters || 'Reset Filters'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Distance slider */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500 font-medium">{t.max_distance || 'Max Distance'}</span>
              <span className="font-bold text-slate-900">{maxDistance} km</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Rating filter */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500 font-medium">{t.min_rating || 'Min Rating'}</span>
              <span className="font-bold text-slate-900">{minRating} ★</span>
            </div>
            <div className="flex gap-1">
              {[4.0, 4.5, 4.8].map((r) => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`flex-1 py-0.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    minRating === r
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r}+
                </button>
              ))}
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-900 block">{t.immediate_availability || 'Immediate Availability'}</span>
              <span className="text-[10px] text-slate-500">{t.only_online_workers || 'Only online workers'}</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600" />
            </label>
          </div>
        </div>
      </div>

      {/* Worker Results List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">{t.no_matching_workers || 'No matching workers found'}</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try expanding your distance radius or lowering the rating filter to see more cooperative society workers in your area.
          </p>
          <button
            onClick={() => {
              setMaxDistance(15);
              setMinRating(4.0);
              setOnlyAvailable(false);
            }}
            className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl shadow cursor-pointer"
          >
            Show All Available Workers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((worker) => (
            <div
              key={worker.id}
              className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={worker.avatar}
                      alt={worker.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-bold text-slate-900 text-sm truncate">
                        {worker.name}
                      </h4>
                      <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                        {worker.distanceKm} km {t.away || 'away'}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-emerald-800">
                      {getTranslatedServiceName(worker.primarySkill, currentLang)}
                    </p>

                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      🏛️ {worker.cooperativeSociety}
                    </p>

                    <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-600">
                      <span className="flex items-center gap-0.5 font-bold text-slate-900 bg-amber-50 text-amber-900 px-1.5 py-0.5 rounded border border-amber-200">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        {worker.rating}
                      </span>
                      <span>({worker.totalReviews} {t.reviews || 'reviews'})</span>
                      <span>•</span>
                      <span>{worker.experienceYears} {t.years_exp || 'yrs exp'}</span>
                    </div>
                  </div>
                </div>

                {/* Badges / Certs Preview */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {worker.verificationBadge}
                  </span>
                  <span className="text-[10px] font-semibold bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-md">
                    🛡️ Ayushman Health Covered
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">{t.base_tariff || 'Standard Rate'}</span>
                  <span className="text-sm font-bold text-slate-900">
                    ₹{worker.baseRatePerHour}
                    <span className="text-xs font-normal text-slate-500">/{t.hour || 'hour'}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectWorker(worker)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    {t.view_details || 'Profile & Reviews'}
                  </button>
                  <button
                    onClick={() => onSelectWorker(worker)}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                  >
                    <span>{t.book_worker || 'Book Service'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
