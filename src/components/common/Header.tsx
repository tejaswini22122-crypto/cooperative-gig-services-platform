import React, { useState } from 'react';
import { UserRole, LanguageCode } from '../../types';
import { TRANSLATIONS, SUPPORTED_LANGUAGES } from '../../data/translations';
import { NetworkStatusBadge } from '../pwa/NetworkStatusBadge';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { 
  Users, 
  HardHat, 
  ShieldCheck, 
  Globe, 
  ChevronDown, 
  HeartHandshake, 
  Building2, 
  HeartPulse, 
  Landmark, 
  Bell, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  onOpenDocs: () => void;
  unreadNotificationsCount?: number;
  onOpenNotifications?: () => void;
  highContrast?: boolean;
  onToggleContrast?: () => void;
  onOpenConnectionDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  currentLang,
  onLangChange,
  onOpenDocs,
  unreadNotificationsCount = 2,
  onOpenNotifications,
  highContrast,
  onToggleContrast,
  onOpenConnectionDrawer,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const languages: { code: LanguageCode; label: string; nativeName: string }[] = [
    { code: 'en', label: 'English', nativeName: 'English' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', nativeName: 'ಕನ್ನಡ' },
    { code: 'hi', label: 'हिन्दी (Hindi)', nativeName: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు (Telugu)', nativeName: 'తెలుగు' },
    { code: 'ta', label: 'தமிழ் (Tamil)', nativeName: 'தமிழ்' },
    { code: 'ml', label: 'മലയാളം (Malayalam)', nativeName: 'മലയാളം' },
    { code: 'mr', label: 'मराठी (Marathi)', nativeName: 'मराठी' },
    { code: 'bn', label: 'বাংলা (Bengali)', nativeName: 'বাংলা' },
  ];

  const rolesList: { id: UserRole; label: string; desc: string; icon: any }[] = [
    { id: 'customer', label: t.role_customer || 'Customer', desc: t.role_customer_desc || 'Browse, book & track home services', icon: Users },
    { id: 'worker', label: t.role_worker || 'Worker Member', desc: t.role_worker_desc || 'Jobs, earnings & welfare benefits', icon: HardHat },
    { id: 'society_admin', label: t.role_society_admin || 'Society Admin', desc: t.role_society_admin_desc || 'Manage local workers & allocations', icon: ShieldCheck },
    { id: 'federation_admin', label: t.role_federation_admin || 'Federation Admin', desc: t.role_federation_admin_desc || 'Inter-society demand, map & finance', icon: Landmark },
    { id: 'institutional', label: t.role_institutional || 'Institutional Portal', desc: t.role_institutional_desc || 'Bulk orders, AMCs & SLA monitoring', icon: Building2 },
    { id: 'welfare_officer', label: t.role_welfare_officer || 'Welfare & Support', desc: t.role_welfare_officer_desc || 'Insurance claims & emergency relief', icon: HeartPulse },
  ];

  const currentRoleObj = rolesList.find(r => r.id === currentRole) || rolesList[0];
  const activeLangObj = languages.find((l) => l.code === currentLang) || languages[0];

  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white shadow-md select-none">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-xs px-3 sm:px-6 py-1.5 flex items-center justify-between border-b border-slate-800 text-slate-300 font-medium overflow-hidden">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 truncate max-w-[210px] xs:max-w-[270px] sm:max-w-none">
            <HeartHandshake className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{t.top_header_msg || 'Co-op Connect – Trusted Services, Powered by Community'}</span>
          </span>
          <span className="hidden md:inline text-slate-500">•</span>
          <span className="text-slate-300 text-[11px] hidden md:inline">
            {t.zero_commission_badge || '0% Middleman Commission • 100% Transparent Welfare'}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="text-[11px] text-emerald-300 italic hidden lg:inline">
            "{t.tagline_hindi || 'सहकार से समृद्धि'}"
          </span>
          <button
            id="btn-platform-guide"
            onClick={onOpenDocs}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-md bg-emerald-700/80 hover:bg-emerald-600 text-white text-[10px] sm:text-[11px] font-semibold transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-200" />
            <span>{t.role_docs || 'Platform Guide & Model'}</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2 sm:gap-4">
        {/* Mobile Line 1 / Desktop Brand & Role Group */}
        <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-6 w-full md:w-auto">
          {/* Brand Logo & Name */}
          <div 
            id="coop-connect-logo"
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0" 
            onClick={() => onRoleChange('customer')}
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md border border-emerald-400/30 group-hover:scale-105 transition-transform shrink-0">
              <span className="font-extrabold text-base sm:text-lg tracking-tight">CC</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="font-bold text-base sm:text-xl tracking-tight text-white flex items-center gap-1.5 whitespace-nowrap">
                  <span>{t.app_name || 'Co-op Connect'}</span>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1 sm:px-1.5 py-0.5 rounded">
                    Cooperative
                  </span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block truncate max-w-sm">
                {t.app_tagline}
              </p>
            </div>
          </div>

          {/* Multi-Role Switcher */}
          <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 shrink-0">
            {/* Primary Quick Tabs on Desktop */}
            <div className="hidden lg:flex items-center gap-1">
              {rolesList.slice(0, 4).map((role) => {
                const Icon = role.icon;
                const isActive = currentRole === role.id || (role.id === 'society_admin' && currentRole === 'admin');
                return (
                  <button
                    key={role.id}
                    id={`role-tab-${role.id}`}
                    onClick={() => onRoleChange(role.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Role Dropdown (for remaining roles or mobile) */}
            <div className="relative">
              <button
                id="btn-all-roles-dropdown"
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-700/70 hover:bg-slate-700 text-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <currentRoleObj.icon className="w-3.5 h-3.5 text-emerald-400 lg:hidden" />
                <span className="lg:hidden">{currentRoleObj.label}</span>
                <span className="hidden lg:inline text-slate-300">{t.more_roles || 'More Roles'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${roleDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {roleDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 z-50"
                  onClick={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                    {t.switch_active_role || 'Switch Active Role'}
                  </div>
                  {rolesList.map((role) => {
                    const Icon = role.icon;
                    const isActive = currentRole === role.id || (role.id === 'society_admin' && currentRole === 'admin');
                    return (
                      <button
                        key={role.id}
                        id={`dropdown-role-${role.id}`}
                        onClick={() => onRoleChange(role.id)}
                        className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                          isActive ? 'bg-emerald-600/20 text-emerald-300 font-bold' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <Icon className={`w-4 h-4 mt-0.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{role.label}</span>
                            {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                          </div>
                          <p className="text-[10px] text-slate-400 font-normal leading-snug mt-0.5">{role.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Line 2 (Line by Line to Edge) / Desktop Right Tools */}
        <div className="flex items-center justify-between md:justify-end gap-2 w-full md:w-auto pt-1.5 md:pt-0 border-t border-slate-800/80 md:border-t-0">
          {/* Network Status Header Pill (pinned to left edge on mobile, inline on desktop) */}
          <div className="flex items-center">
            <NetworkStatusBadge isHeaderPill onOpenDrawer={onOpenConnectionDrawer} />
          </div>

          {/* Right Tools: PWA Install, Notifications, Language Selector (pinned to right edge on mobile) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* PWA In-App Install Button */}
            <PWAInstallButton variant="header" />

            {/* Notifications Trigger */}
            {onOpenNotifications && (
              <button
                id="btn-header-notifications"
                onClick={onOpenNotifications}
                className="relative p-1.5 sm:p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white cursor-pointer transition-colors"
                title={t.notifications || 'Notifications'}
              >
                <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 font-bold text-[10px] rounded-full flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            )}

            {/* Language Selector */}
            <div className="relative">
              <button
                id="btn-language-selector"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1 sm:gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs px-2 sm:px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-xs whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold text-xs">{activeLangObj.nativeName}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${langDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {langDropdownOpen && (
                <div 
                  className="absolute right-0 mt-1 w-52 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl py-1 z-50 animate-in fade-in slide-in-from-top-1"
                  onClick={() => setLangDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800 flex items-center justify-between">
                    <span>{t.select_language || 'Select Language'}</span>
                    <Globe className="w-3 h-3 text-emerald-400" />
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        id={`lang-option-${lang.code}`}
                        onClick={() => {
                          onLangChange(lang.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                          currentLang === lang.code
                            ? 'bg-emerald-600/25 text-emerald-300 font-bold'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div>
                          <span className="block font-medium">{lang.label}</span>
                        </div>
                        {currentLang === lang.code && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

