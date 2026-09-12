import React from 'react';
import { 
  CloudOff, 
  PhoneCall, 
  MessageSquare, 
  MapPin, 
  ExternalLink, 
  Clock, 
  AlertTriangle,
  Lightbulb
} from 'lucide-react';

interface OfflineEmergencyHelpProps {
  className?: string;
}

export const OfflineEmergencyHelp: React.FC<OfflineEmergencyHelpProps> = ({ className = '' }) => {
  return (
    <div className={`p-4 rounded-xl border border-rose-200 bg-rose-50/90 text-rose-950 space-y-3 ${className}`}>
      <div className="flex items-start gap-2.5">
        <div className="p-2 rounded-lg bg-rose-600 text-white shrink-0">
          <PhoneCall className="w-4 h-4" />
        </div>
        <div>
          <h4 className="font-bold text-xs text-rose-950 flex items-center gap-1.5">
            <span>Offline 24/7 Cooperative Emergency Dispatch</span>
            <span className="px-1.5 py-0.2 rounded-full bg-rose-200 text-rose-800 text-[10px] font-bold">
              Cellular Active
            </span>
          </h4>
          <p className="text-[11px] text-rose-800 mt-0.5 leading-relaxed">
            Internet data is currently unavailable. Live GPS matching is paused, but direct telephone calling and SMS dispatch remain fully operational:
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <a
          href="tel:18002667000"
          id="offline-emergency-call-btn"
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shadow-xs transition"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Call 1800-266-7000</span>
        </a>

        <a
          href="sms:+918002667000?body=Emergency%20Cooperative%20Home%20Service%20Needed%20-%20Please%20Dispatch%20Nearest%20Worker"
          id="offline-emergency-sms-btn"
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-xs transition"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Send SMS Dispatch</span>
        </a>
      </div>

      <div className="text-[10px] text-rose-700 pt-1 border-t border-rose-200/60 flex items-center justify-between">
        <span>South Hub: +91 80 2678 4321</span>
        <span>Central Hub: +91 80 2234 5678</span>
      </div>
    </div>
  );
};

interface OfflineStaticRouteCardProps {
  address: string;
  landmark?: string;
  city?: string;
  distanceKm?: number;
}

export const OfflineStaticRouteCard: React.FC<OfflineStaticRouteCardProps> = ({
  address,
  landmark,
  city = 'Bengaluru',
  distanceKm = 2.4
}) => {
  const openDeviceMaps = () => {
    const encoded = encodeURIComponent(`${address}, ${landmark ? landmark + ', ' : ''}${city}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, '_blank');
  };

  return (
    <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>Cached Location & Static Route</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
          Live map requires internet
        </span>
      </div>

      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
        <div className="font-semibold text-slate-900 text-xs">{address}</div>
        {landmark && <div className="text-[11px] text-slate-500 mt-0.5">Landmark: {landmark}</div>}
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 pt-1.5 border-t border-slate-100">
          <span>Est. Distance: ~{distanceKm} km</span>
          <span className="font-medium">Zone: {city} South Cooperative</span>
        </div>
      </div>

      <button
        onClick={openDeviceMaps}
        className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs transition cursor-pointer"
      >
        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        <span>Open in Native Device Map App</span>
      </button>
    </div>
  );
};

interface OfflineRuleSuggestionBannerProps {
  categoryName: string;
  subServiceName: string;
  matchedKeywords: string[];
}

export const OfflineRuleSuggestionBanner: React.FC<OfflineRuleSuggestionBannerProps> = ({
  categoryName,
  subServiceName,
  matchedKeywords
}) => {
  return (
    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2">
      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <div className="font-bold text-[11px] text-amber-900 flex items-center gap-1.5">
          <span>Offline basic suggestion (Rule-based)</span>
          <span className="text-[10px] font-normal text-amber-700">
            Matched keywords: {matchedKeywords.join(', ')}
          </span>
        </div>
        <p className="text-[11px] text-amber-800 mt-0.5">
          Suggested: <strong>{categoryName}</strong> → {subServiceName}. Connect to the internet for AI-assisted classification.
        </p>
      </div>
    </div>
  );
};
