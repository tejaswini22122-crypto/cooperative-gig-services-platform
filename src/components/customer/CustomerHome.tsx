import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ServiceCategory, Worker, Booking, LanguageCode } from '../../types';
import { TRANSLATIONS, getTranslatedServiceName, getTranslatedStatus } from '../../data/translations';
import { locationService, Coordinates } from '../../services/locationService';
import { IconRenderer } from '../common/IconRenderer';
import { 
  Search, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  Star, 
  Zap, 
  ArrowRight, 
  HeartHandshake, 
  Sparkles, 
  CheckCircle,
  ChevronRight,
  X,
  SearchX,
  Wrench,
} from 'lucide-react';

interface CustomerHomeProps {
  services: ServiceCategory[];
  workers: Worker[];
  activeBooking?: Booking;
  currentLang: LanguageCode;
  onSelectService: (service: ServiceCategory) => void;
  onSelectWorker: (worker: Worker) => void;
  onViewAllServices: () => void;
  onViewActiveBooking: (booking: Booking) => void;
  onEmergencyRequest: (category: ServiceCategory) => void;
  onOpenAiDiagnostic?: () => void;
}

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  services,
  workers,
  activeBooking,
  currentLang,
  onSelectService,
  onSelectWorker,
  onViewAllServices,
  onViewActiveBooking,
  onEmergencyRequest,
  onOpenAiDiagnostic,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('Rajajinagar 4th Block, Bengaluru');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const popularServices = services.filter((s) => s.isPopular).slice(0, 8);
  const emergencyService = services.find((s) => s.id === 'srv-electrician') || services[0];

  const [userCoords, setUserCoords] = useState<Coordinates | null>(locationService.getCachedLocation());

  useEffect(() => {
    locationService.getCurrentPosition().then((res) => {
      if (res.coords) {
        setUserCoords(res.coords);
      }
    }).catch(() => {});
  }, []);

  const sortedWorkers = useMemo(() => {
    return workers.map((w) => {
      const dynamicDist = locationService.calculateWorkerDistance(w, userCoords);
      const dynamicEta = userCoords ? locationService.calculateETA(dynamicDist) : w.etaMins;
      return {
        ...w,
        distanceKm: dynamicDist,
        etaMins: dynamicEta,
      };
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [workers, userCoords]);

  const nearbyWorkers = sortedWorkers.slice(0, 6);

  const cleanQuery = searchQuery.trim().toLowerCase();

  const matchedServices = cleanQuery
    ? services.filter((s) => {
        const translated = getTranslatedServiceName(s.name, currentLang).toLowerCase();
        return (
          s.name.toLowerCase().includes(cleanQuery) ||
          translated.includes(cleanQuery) ||
          s.description.toLowerCase().includes(cleanQuery) ||
          s.subcategories.some((sub) => sub.toLowerCase().includes(cleanQuery)) ||
          (s.commonTasks && s.commonTasks.some((task) => task.toLowerCase().includes(cleanQuery)))
        );
      })
    : [];

  // Find specific subcategories or common tasks matching search query
  const matchedTasks = cleanQuery
    ? services.flatMap((s) => {
        const matchedSubs = s.subcategories
          .filter((sub) => sub.toLowerCase().includes(cleanQuery))
          .map((taskName) => ({ taskName, service: s }));
        const matchedCommon = (s.commonTasks || [])
          .filter((task) => task.toLowerCase().includes(cleanQuery))
          .map((taskName) => ({ taskName, service: s }));
        return [...matchedSubs, ...matchedCommon];
      }).slice(0, 5)
    : [];

  // Find certified workers matching query
  const matchedWorkers = cleanQuery
    ? workers
        .filter(
          (w) =>
            w.name.toLowerCase().includes(cleanQuery) ||
            w.primarySkill.toLowerCase().includes(cleanQuery) ||
            getTranslatedServiceName(w.primarySkill, currentLang).toLowerCase().includes(cleanQuery)
        )
        .slice(0, 3)
    : [];

  const filteredServices = cleanQuery ? matchedServices : popularServices;

  const handleSelectSearchService = (service: ServiceCategory) => {
    setIsDropdownOpen(false);
    onSelectService(service);
  };

  const handleSelectSearchWorker = (worker: Worker) => {
    setIsDropdownOpen(false);
    onSelectWorker(worker);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsDropdownOpen(false);
    searchInputRef.current?.blur();
    const resultsEl = document.getElementById('customer-services-grid');
    resultsEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Search & Location Header Card */}
      <div className="bg-gradient-to-br from-emerald-800 via-emerald-950 to-slate-900 text-white rounded-2xl p-4 sm:p-6 shadow-xl border border-emerald-700/40 relative z-20">
        {/* Subtle Decorative Pattern */}
        <div className="absolute right-0 top-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none overflow-hidden" />

        {/* Location Selector Bar */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="relative flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-slate-200 font-medium truncate max-w-[220px] sm:max-w-xs">
              {selectedLocation}
            </span>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="opacity-0 absolute inset-0 w-full cursor-pointer"
              title={t.select_location || 'Change Service Location'}
            >
              <option value="Rajajinagar 4th Block, Bengaluru">Rajajinagar 4th Block, Bengaluru</option>
              <option value="Koramangala 5th Block, Bengaluru">Koramangala 5th Block, Bengaluru</option>
              <option value="Indiranagar 100ft Road, Bengaluru">Indiranagar 100ft Road, Bengaluru</option>
              <option value="Whitefield Palm Meadows, Bengaluru">Whitefield Palm Meadows, Bengaluru</option>
              <option value="Saraswathipuram, Mysuru">Saraswathipuram, Mysuru</option>
              <option value="Vidyanagar, Hubballi">Vidyanagar, Hubballi</option>
              <option value="Tilakwadi, Belagavi">Tilakwadi, Belagavi</option>
            </select>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>248 {t.workers_count ? t.workers_count.replace('{count}', '248') : 'Cooperative Workers Active'}</span>
          </span>
        </div>

        {/* Hero Welcome Message */}
        <div className="mb-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {t.app_title || 'Co-op Connect – Cooperative Home & Community Services'}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-200/90 mt-0.5">
            {t.fair_wage_desc || 'Fair wages • Verified skill certifications • 0% predatory aggregator commissions'}
          </p>
        </div>

        {/* Search Bar with Autocomplete Dropdown & AI Assist Button */}
        <div className="relative" ref={searchContainerRef}>
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                id="input-customer-service-search"
                type="text"
                value={searchQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (matchedServices.length === 1) {
                      handleSelectSearchService(matchedServices[0]);
                    } else {
                      handleSearchSubmit();
                    }
                  } else if (e.key === 'Escape') {
                    setIsDropdownOpen(false);
                  }
                }}
                placeholder={t.search_placeholder || 'What service do you need today?'}
                className="w-full pl-11 pr-24 py-3 bg-white text-slate-900 placeholder:text-slate-500 rounded-xl text-sm font-medium shadow-inner focus:outline-hidden focus:ring-2 focus:ring-emerald-400 transition-all"
                autoComplete="off"
              />

              {/* Input Action Controls (Clear and Search button) */}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="submit"
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                  title="Search Services"
                >
                  <span>Search</span>
                </button>
              </div>
            </div>

            <button
              id="btn-ai-diagnostic"
              type="button"
              onClick={onOpenAiDiagnostic || onViewAllServices}
              className="w-full sm:w-auto px-4 py-3 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{t.ai_diagnostic_btn || 'AI Smart Diagnostic'}</span>
            </button>

            <button
              id="btn-emergency-sos"
              type="button"
              onClick={() => onEmergencyRequest(emergencyService)}
              className="w-full sm:w-auto px-4 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-4 h-4 text-amber-200 fill-amber-200 animate-pulse" />
              <span>Emergency SOS (30m)</span>
            </button>
          </form>

          {/* Interactive Search Autocomplete Dropdown Popover */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 animate-in fade-in slide-in-from-top-2 duration-150 max-h-[460px] overflow-y-auto">
              {/* Dropdown Header */}
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
                <span className="font-bold flex items-center gap-1.5 text-slate-800">
                  <Search className="w-3.5 h-3.5 text-emerald-600" />
                  {cleanQuery ? (
                    <span>
                      Results for <strong className="text-emerald-800">"{searchQuery}"</strong> ({matchedServices.length + matchedTasks.length} found)
                    </span>
                  ) : (
                    <span>Popular Services & Quick Searches</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(false)}
                  className="text-slate-400 hover:text-slate-700 p-0.5 rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Dropdown Body */}
              <div className="p-2 space-y-3">
                {cleanQuery ? (
                  <>
                    {/* Matching Main Categories */}
                    {matchedServices.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Cooperative Service Categories ({matchedServices.length})
                        </div>
                        <div className="space-y-1">
                          {matchedServices.map((service) => (
                            <button
                              key={service.id}
                              type="button"
                              onClick={() => handleSelectSearchService(service)}
                              className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50/80 flex items-center justify-between gap-3 group transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                  <IconRenderer name={service.icon} className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-xs text-slate-900 group-hover:text-emerald-800 truncate">
                                      {getTranslatedServiceName(service.name, currentLang)}
                                    </span>
                                    {service.isEmergency && (
                                      <span className="px-1.5 py-0.2 bg-red-100 text-red-700 text-[10px] font-bold rounded-full">
                                        Urgent
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 truncate max-w-xs sm:max-w-md">
                                    {service.description}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-xs font-bold text-emerald-700">₹{service.basePrice}</span>
                                <span className="text-[10px] text-slate-400 block">{service.avgRating} ★</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Matching Specific Sub-Tasks or Work Items */}
                    {matchedTasks.length > 0 && (
                      <div className="border-t border-slate-100 pt-2">
                        <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Specific Work & Repairs
                        </div>
                        <div className="space-y-1">
                          {matchedTasks.map((task, idx) => (
                            <button
                              key={`${task.service.id}-${task.taskName}-${idx}`}
                              type="button"
                              onClick={() => handleSelectSearchService(task.service)}
                              className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-slate-100 flex items-center justify-between text-xs text-slate-700 hover:text-slate-900 group cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <Wrench className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span className="font-semibold truncate">{task.taskName}</span>
                                <span className="text-[11px] text-slate-400">in {getTranslatedServiceName(task.service.name, currentLang)}</span>
                              </div>
                              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 shrink-0 group-hover:translate-x-0.5 transition-transform">
                                <span>Book</span>
                                <ChevronRight className="w-3 h-3" />
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Matching Certified Cooperative Workers */}
                    {matchedWorkers.length > 0 && (
                      <div className="border-t border-slate-100 pt-2">
                        <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Certified Cooperative Workers
                        </div>
                        <div className="space-y-1">
                          {matchedWorkers.map((worker) => (
                            <button
                              key={worker.id}
                              type="button"
                              onClick={() => handleSelectSearchWorker(worker)}
                              className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-slate-100 flex items-center justify-between gap-2 group cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={worker.avatar}
                                  alt={worker.name}
                                  className="w-7 h-7 rounded-lg object-cover border border-slate-200 shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="truncate">
                                  <span className="font-bold text-xs text-slate-900 block truncate">{worker.name}</span>
                                  <span className="text-[10px] text-emerald-700 font-semibold">{getTranslatedServiceName(worker.primarySkill, currentLang)} • {worker.rating} ★</span>
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-emerald-700 group-hover:underline shrink-0">
                                View Profile
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No matches */}
                    {matchedServices.length === 0 && matchedTasks.length === 0 && matchedWorkers.length === 0 && (
                      <div className="py-6 px-4 text-center space-y-2">
                        <SearchX className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-xs font-bold text-slate-800">
                          No direct services found for "{searchQuery}"
                        </p>
                        <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                          Check your spelling or use the AI Smart Diagnostic tool to find the right cooperative service.
                        </p>
                        <div className="pt-1 flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              if (onOpenAiDiagnostic) onOpenAiDiagnostic();
                              else onViewAllServices();
                            }}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                          >
                            AI Diagnostic
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              onViewAllServices();
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                          >
                            All Services
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  /* Empty query: Show Popular Direct Services */
                  <div>
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Popular Cooperative Services
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {popularServices.slice(0, 6).map((service) => (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => handleSelectSearchService(service)}
                          className="text-left p-2 rounded-xl hover:bg-emerald-50/70 border border-slate-100 hover:border-emerald-200 flex items-center gap-2.5 group transition-all cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-emerald-100/70 text-emerald-800 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <IconRenderer name={service.icon} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-xs text-slate-900 block truncate group-hover:text-emerald-800">
                              {getTranslatedServiceName(service.name, currentLang)}
                            </span>
                            <span className="text-[10px] text-emerald-700 font-semibold">
                              Starts ₹{service.basePrice}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown Footer */}
              <div className="p-2.5 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    onViewAllServices();
                  }}
                  className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>Browse Full Service Catalog ({services.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] text-slate-400">Press Enter to search</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Ongoing Booking Alert (If Exists) */}
      {activeBooking && (
        <div className="bg-amber-50 border border-amber-300/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
              <Clock className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                  {t.active_booking_title || 'Active Booking'} • {activeBooking.bookingCode}
                </span>
                <span className="text-[10px] bg-amber-200/80 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                  {t.worker_on_the_way || 'Worker On The Way'}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {getTranslatedServiceName(activeBooking.serviceName, currentLang)} with {activeBooking.workerName}
              </p>
              <p className="text-xs text-slate-600">
                {t.start_otp || 'Start OTP'}: <span className="font-mono font-bold text-amber-900 bg-amber-200/60 px-1.5 py-0.5 rounded">{activeBooking.otp}</span> • {t.eta_mins ? t.eta_mins.replace('{mins}', '14') : 'ETA ~14 mins'}
              </p>
            </div>
          </div>
          <button
            id="btn-track-active-booking"
            onClick={() => onViewActiveBooking(activeBooking)}
            className="w-full sm:w-auto px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{t.live_track_btn || 'Live Track & Manage'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Emergency Urgent Service Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-2xl p-4 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30">
            <Zap className="w-6 h-6 text-amber-200 fill-amber-200 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-black/30 px-2 py-0.5 rounded-full">
                Target Response: ~30 Mins
              </span>
              <span className="text-xs text-amber-100 font-semibold">{t.urgent_tag}</span>
            </div>
            <h3 className="font-bold text-sm sm:text-base leading-tight mt-0.5">
              {t.urgent_service_title}
            </h3>
            <p className="text-xs text-red-100/90 leading-tight">
              {t.urgent_service_desc}
            </p>
          </div>
        </div>
        <button
          id="btn-emergency-request"
          onClick={() => onEmergencyRequest(emergencyService)}
          className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-amber-50 text-red-700 text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95 whitespace-nowrap cursor-pointer flex items-center justify-center gap-1"
        >
          <span>{t.emergency_btn_text || 'Emergency Plumber / Electrician'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Services Grid or Search Results Section */}
      <div id="customer-services-grid" className="scroll-mt-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg tracking-tight flex items-center gap-2">
              {cleanQuery ? (
                <>
                  <span>Services Matching "{searchQuery}"</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                    {filteredServices.length} found
                  </span>
                </>
              ) : (
                <span>{t.popular_services}</span>
              )}
            </h3>
            <p className="text-xs text-slate-500">
              {cleanQuery
                ? `Showing verified cooperative service categories matching your search query`
                : (t.coop_tariffs_sub || 'Cooperative approved base tariffs & transparent service warranties')}
            </p>
          </div>

          {cleanQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Search</span>
            </button>
          ) : (
            <button
              id="btn-view-all-services"
              onClick={onViewAllServices}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{t.view_all_count ? t.view_all_count.replace('{count}', String(services.length)) : `View All (${services.length})`}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Empty State when no services match */}
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <SearchX className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                No cooperative services found matching "{searchQuery}"
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try searching for broader terms or select one of the popular service categories below.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {popularServices.slice(0, 5).map((service) => (
                <button
                  key={service.id}
                  onClick={() => onSelectService(service)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-slate-200 rounded-full text-xs font-medium text-slate-700 cursor-pointer transition-all flex items-center gap-1"
                >
                  <span>{getTranslatedServiceName(service.name, currentLang)}</span>
                </button>
              ))}
            </div>
            <div className="pt-2 flex justify-center gap-2">
              <button
                onClick={() => setSearchQuery('')}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Reset Search
              </button>
              <button
                onClick={onViewAllServices}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Browse All Services
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
            {filteredServices.map((service) => {
              const matchingSub = cleanQuery
                ? service.subcategories.find((sub) => sub.toLowerCase().includes(cleanQuery)) ||
                  (service.commonTasks && service.commonTasks.find((task) => task.toLowerCase().includes(cleanQuery)))
                : undefined;

              return (
                <button
                  key={service.id}
                  id={`service-card-${service.id}`}
                  onClick={() => onSelectService(service)}
                  className="bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-400 rounded-2xl p-4 flex flex-col items-center text-center group transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer relative"
                >
                  {service.isEmergency && (
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-red-500" title="Emergency response available" />
                  )}
                  <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-all duration-200 shadow-inner mb-2.5">
                    <IconRenderer name={service.icon} className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-emerald-800 line-clamp-1">
                    {getTranslatedServiceName(service.name, currentLang)}
                  </h4>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-1">
                    ₹{service.basePrice}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">{t.base || 'base'}</span>
                  </p>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{service.avgRating}</span>
                    <span>•</span>
                    <span>{t.workers_count ? t.workers_count.replace('{count}', String(service.workerCount)) : `${service.workerCount} workers`}</span>
                  </div>

                  {matchingSub && (
                    <span className="mt-2 text-[10px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md truncate max-w-full">
                      ✓ {matchingSub}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Section: How Co-op Connect Works (5 Steps) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Cooperative Transparency
          </span>
          <h3 className="font-bold text-slate-900 text-base sm:text-lg mt-1.5">
            {t.how_it_works_title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.how_it_works_subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          {/* Step 1 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shadow-xs">
              1
            </div>
            <h4 className="font-bold text-xs text-slate-900">{t.step_1}</h4>
            <p className="text-[11px] text-slate-500 leading-snug">{t.step_1_desc}</p>
          </div>

          {/* Step 2 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shadow-xs">
              2
            </div>
            <h4 className="font-bold text-xs text-slate-900">{t.step_2}</h4>
            <p className="text-[11px] text-slate-500 leading-snug">{t.step_2_desc}</p>
          </div>

          {/* Step 3 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shadow-xs">
              3
            </div>
            <h4 className="font-bold text-xs text-slate-900">{t.step_3}</h4>
            <p className="text-[11px] text-slate-500 leading-snug">{t.step_3_desc}</p>
          </div>

          {/* Step 4 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shadow-xs">
              4
            </div>
            <h4 className="font-bold text-xs text-slate-900">{t.step_4}</h4>
            <p className="text-[11px] text-slate-500 leading-snug">{t.step_4_desc}</p>
          </div>

          {/* Step 5 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shadow-xs">
              5
            </div>
            <h4 className="font-bold text-xs text-slate-900">{t.step_5}</h4>
            <p className="text-[11px] text-slate-500 leading-snug">{t.step_5_desc}</p>
          </div>
        </div>
      </div>

      {/* Cooperative Payment Model Card: Every Booking Supports the Community */}
      <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-emerald-800/60">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 text-emerald-400">
              <HeartHandshake className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">{t.zero_commission_badge || 'Social Impact & Dignity of Labour'}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight">
              {t.coop_payment_title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t.fair_wage_desc || 'When you book through Co-op Connect, there is zero middleman exploitation. 75%+ goes straight to the worker member, with complete social security.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.coop_benefit_1}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.coop_benefit_2}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.coop_benefit_3}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.coop_benefit_4}</span>
              </div>
            </div>
          </div>

          {/* Visual Transparent Fee Example Box */}
          <div className="w-full lg:w-72 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-xs space-y-2">
            <div className="flex justify-between font-bold text-sm border-b border-white/20 pb-2">
              <span>Standard ₹600 Service</span>
              <span className="text-emerald-300">₹600.00</span>
            </div>
            <div className="flex justify-between text-slate-200">
              <span>{t.worker_wage_direct || 'Worker Direct Wage (75%)'}</span>
              <span className="font-bold text-white">₹450</span>
            </div>
            <div className="flex justify-between text-slate-200">
              <span>{t.society_reserve_fund || 'Local Society Reserve (10%)'}</span>
              <span>₹60</span>
            </div>
            <div className="flex justify-between text-slate-200">
              <span>{t.welfare_fund_pct || 'Welfare & Health (10%)'}</span>
              <span className="text-emerald-300 font-bold">₹60</span>
            </div>
            <div className="flex justify-between text-slate-200">
              <span>{t.platform_tech_cost || 'Technology & Ops (5%)'}</span>
              <span>₹30</span>
            </div>
            <div className="pt-2 border-t border-white/20 text-[10px] text-emerald-200 text-center">
              0% Aggregator Cut • 100% Cooperative Trust
            </div>
          </div>
        </div>
      </div>

      {/* Nearby Verified Cooperative Workers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
              {t.nearby_workers}
            </h3>
            <p className="text-xs text-slate-500">
              {t.fair_wage_guarantee || 'Skill certified • Police verified • Fair algorithmic allocation'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {nearbyWorkers.map((worker) => (
            <div
              key={worker.id}
              className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-start gap-3.5">
                {/* Worker Avatar & Badge */}
                <div className="relative shrink-0">
                  <img
                    src={worker.avatar}
                    alt={worker.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-xs"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Cooperative Verified">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Worker Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {worker.name}
                    </h4>
                    <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                      {worker.distanceKm} {t.distance}
                    </span>
                  </div>

                  {/* Primary Skill & Society */}
                  <p className="text-xs font-semibold text-emerald-800">
                    {getTranslatedServiceName(worker.primarySkill, currentLang)}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate" title={worker.cooperativeSociety}>
                    🏛️ {worker.cooperativeSociety}
                  </p>

                  {/* Rating & Experience */}
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-600">
                    <span className="flex items-center gap-1 font-bold text-slate-900">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {worker.rating}
                    </span>
                    <span>•</span>
                    <span>{worker.completedJobs} {t.nav_jobs || 'jobs'}</span>
                    <span>•</span>
                    <span>{worker.experienceYears} {t.experience}</span>
                  </div>
                </div>
              </div>

              {/* Action Strip */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">{t.base || 'Standard Tariff'}</span>
                  <span className="text-sm font-bold text-slate-900">
                    ₹{worker.baseRatePerHour}
                    <span className="text-xs font-normal text-slate-500">/hr</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id={`btn-view-profile-${worker.id}`}
                    onClick={() => onSelectWorker(worker)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                  >
                    {t.view_profile}
                  </button>
                  <button
                    id={`btn-book-worker-${worker.id}`}
                    onClick={() => onSelectWorker(worker)}
                    className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    {t.book_now}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

