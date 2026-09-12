import React, { useState } from 'react';
import { ServiceCategory, LanguageCode } from '../../types';
import { TRANSLATIONS, getTranslatedServiceName } from '../../data/translations';
import { IconRenderer } from '../common/IconRenderer';
import { Search, ArrowLeft, ChevronRight } from 'lucide-react';

interface ServiceCatalogProps {
  services: ServiceCategory[];
  currentLang: LanguageCode;
  onBack: () => void;
  onSelectCategory: (service: ServiceCategory) => void;
}

export const ServiceCatalog: React.FC<ServiceCatalogProps> = ({
  services,
  currentLang,
  onBack,
  onSelectCategory,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = services.filter((s) => {
    const translatedName = getTranslatedServiceName(s.name, currentLang);
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      translatedName.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      s.subcategories.some((sub) => sub.toLowerCase().includes(search.toLowerCase()));
    
    if (filter === 'emergency') return matchesSearch && s.isEmergency;
    if (filter === 'popular') return matchesSearch && s.isPopular;
    return matchesSearch;
  });

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title={t.back || 'Back'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {t.service_categories || 'Cooperative Service Categories'}
            </h2>
            <p className="text-xs text-slate-500">
              {t.coop_tariffs_sub || 'Standardized fair cooperative tariffs & certified workers'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Chips & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.search_placeholder || 'Search service, repair, or sub-task...'}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.all_services || 'All Services'} ({services.length})
          </button>
          <button
            onClick={() => setFilter('popular')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              filter === 'popular'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.popular || 'Popular'}
          </button>
          <button
            onClick={() => setFilter('emergency')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              filter === 'emergency'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            ⚡ {t.urgent_tag || 'Urgent 30-min'}
          </button>
        </div>
      </div>

      {/* Services List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((service) => (
          <div
            key={service.id}
            onClick={() => onSelectCategory(service)}
            className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-inner">
                    <IconRenderer name={service.icon} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-800">
                      {getTranslatedServiceName(service.name, currentLang)}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {service.description}
                    </p>
                  </div>
                </div>
                {service.isEmergency && (
                  <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full shrink-0 border border-red-200">
                    {t.urgent_tag || 'Emergency'}
                  </span>
                )}
              </div>

              {/* Subcategories tags */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {service.subcategories.slice(0, 3).map((sub, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-md"
                  >
                    {sub}
                  </span>
                ))}
                {service.subcategories.length > 3 && (
                  <span className="text-[10px] text-slate-400 font-medium px-1 py-0.5">
                    +{service.subcategories.length - 3} more
                  </span>
                )}
              </div>
            </div>

            {/* Bottom pricing and workers availability */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">{t.base_tariff || 'Base Charge'}</span>
                <span className="text-sm font-bold text-emerald-900">
                  ₹{service.basePrice}{' '}
                  <span className="text-xs font-normal text-slate-500">/{service.priceUnit}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">
                  {service.workerCount} {t.verified_workers || 'verified workers'}
                </span>
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

