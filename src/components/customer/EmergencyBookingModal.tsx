import React, { useState, useEffect } from 'react';
import { 
  X, 
  Zap, 
  AlertTriangle, 
  MapPin, 
  Navigation, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Phone, 
  ArrowRight, 
  Sparkles, 
  Check,
  Radio,
  Loader2
} from 'lucide-react';
import { ServiceCategory, Worker, Booking, LanguageCode } from '../../types';
import { locationService, Coordinates } from '../../services/locationService';
import { apiLayer, CreateBookingParams } from '../../services/apiLayer';
import { TRANSLATIONS } from '../../data/translations';

interface EmergencyBookingModalProps {
  isOpen: boolean;
  services: ServiceCategory[];
  workers: Worker[];
  currentLang: LanguageCode;
  onClose: () => void;
  onConfirmEmergencyBooking: (booking: Partial<Booking>) => void;
}

const PRESET_ISSUES: Record<string, string[]> = {
  'srv-electrician': [
    'Short Circuit & Sparking',
    'Total Power Outage / MCB Trip',
    'Burnt Wire Smell from Switchboard',
    'Main Meter Fuse Blown'
  ],
  'srv-plumber': [
    'Major Pipe Burst / Flooding',
    'Main Line Overhead Tank Overflow',
    'Severe Drainage Backflow',
    'Broken Ball Valve Under Sink'
  ],
  'srv-acrepair': [
    'Compressor Overheating & Smoke',
    'Water Dripping into Electrical Socket',
    'Complete AC Failure during High Heat'
  ],
  'srv-caregiver': [
    'Urgent Elderly Attendant Support',
    'Immediate Post-Discharge Mobility Care',
    'Emergency Night Attendant Shift'
  ]
};

export const EmergencyBookingModal: React.FC<EmergencyBookingModalProps> = ({
  isOpen,
  services,
  workers,
  currentLang,
  onClose,
  onConfirmEmergencyBooking,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  // Filter emergency-capable services
  const emergencyServices = services.filter(
    (s) => s.isEmergency || ['srv-electrician', 'srv-plumber', 'srv-acrepair', 'srv-caregiver'].includes(s.id)
  );

  const [selectedService, setSelectedService] = useState<ServiceCategory>(
    emergencyServices[0] || services[0]
  );
  const [selectedIssue, setSelectedIssue] = useState<string>('');
  const [customDescription, setCustomDescription] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>(
    'Flat 402, Neelkanth Heights, Sector 12, Bengaluru 560001'
  );
  const [customerCoords, setCustomerCoords] = useState<Coordinates | null>(
    locationService.getCachedLocation()
  );
  const [gpsStatus, setGpsStatus] = useState<'loading' | 'granted' | 'unavailable' | 'denied' | 'timeout'>('loading');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Auto-fetch GPS on modal opening
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setGpsStatus('loading');

    locationService.getCurrentPosition().then((res) => {
      if (!isMounted) return;
      if (res.coords) {
        setCustomerCoords(res.coords);
        setGpsStatus(res.status);
      } else {
        setGpsStatus(res.status);
      }
    }).catch(() => {
      if (isMounted) setGpsStatus('unavailable');
    });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Find nearest available worker for chosen emergency service
  const matchedWorkers = workers.filter((w) => {
    const sName = selectedService.name.toLowerCase();
    const skill = (w.primarySkill || '').toLowerCase();
    const matchesSkill = skill.includes(sName) || 
      (w.skills && w.skills.some((sk) => sName.includes(sk.toLowerCase()) || sk.toLowerCase().includes(sName))) ||
      (selectedService.id === 'srv-electrician' && skill.includes('electri')) ||
      (selectedService.id === 'srv-plumber' && skill.includes('plumb')) ||
      (selectedService.id === 'srv-acrepair' && (skill.includes('ac') || skill.includes('cool'))) ||
      (selectedService.id === 'srv-caregiver' && (skill.includes('care') || skill.includes('nurse')));

    return matchesSkill && (w.isAvailable !== false);
  });

  const availablePool = matchedWorkers.length > 0 ? matchedWorkers : workers.slice(0, 3);

  // Calculate distance for each worker relative to current user coords
  const workersWithDistance = availablePool.map((w) => {
    const dist = locationService.calculateWorkerDistance(w, customerCoords);
    const eta = locationService.calculateETA(dist);
    return { ...w, computedDistanceKm: dist, computedEtaMins: eta };
  });

  workersWithDistance.sort((a, b) => a.computedDistanceKm - b.computedDistanceKm);
  const nearestWorker = workersWithDistance[0] || workers[0];

  if (!isOpen) return null;

  const currentPresetIssues = PRESET_ISSUES[selectedService.id] || [
    'Emergency Inspection Required',
    'Immediate Repair Dispatch Needed',
    'Critical System Failure'
  ];

  const handleDispatchConfirm = async () => {
    setIsSubmitting(true);
    try {
      const issueText = selectedIssue || customDescription || 'Urgent repair assistance requested.';
      const newBookingDetails: CreateBookingParams = {
        customerId: 'c-101',
        customerName: 'Aarav Gupta',
        customerPhone: '+91 98111 88290',
        customerAddress,
        customerLatitude: customerCoords?.latitude,
        customerLongitude: customerCoords?.longitude,
        city: 'Bengaluru',
        workerId: nearestWorker.id,
        workerName: nearestWorker.name,
        workerPhone: nearestWorker.phone,
        workerAvatar: nearestWorker.avatar,
        cooperativeSociety: nearestWorker.cooperativeSociety,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        subService: issueText,
        subServices: [issueText],
        bookingDate: 'Today (Immediate)',
        timeSlot: 'Immediate (Emergency)',
        instructions: `[EMERGENCY_DISPATCH] Priority response SLA: 30 minutes. Details: ${issueText}`,
        problemDescription: issueText,
        isEmergency: true,
        baseLabour: 250,
        total: 280,
        paymentMethod: 'UPI'
      };

      // Call Unified API layer (creates online booking or queues offline draft)
      const res = await apiLayer.createBooking(newBookingDetails);
      onConfirmEmergencyBooking(res.booking);
      onClose();
    } catch (err) {
      console.warn('[EmergencyBookingModal] Error creating emergency booking:', err);
      // Fallback local creation so app never crashes
      const localFallback: Partial<Booking> = {
        id: `b-emergency-${Date.now()}`,
        bookingCode: `EMERGENCY-COOP-${Math.floor(1000 + Math.random() * 9000)}`,
        customerId: 'c-101',
        customerName: 'Aarav Gupta',
        customerPhone: '+91 98111 88290',
        customerAddress,
        customerLatitude: customerCoords?.latitude,
        customerLongitude: customerCoords?.longitude,
        city: 'Bengaluru',
        workerId: nearestWorker.id,
        workerName: nearestWorker.name,
        workerPhone: nearestWorker.phone,
        workerAvatar: nearestWorker.avatar,
        cooperativeSociety: nearestWorker.cooperativeSociety,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        subService: selectedIssue || 'Emergency Repair',
        subServices: [selectedIssue || 'Emergency Repair'],
        bookingDate: 'Today (Immediate)',
        timeSlot: 'Immediate (Emergency)',
        instructions: '[EMERGENCY_DISPATCH] Priority 30-min SLA dispatch',
        problemDescription: selectedIssue || customDescription || 'Emergency Repair',
        isEmergency: true,
        status: 'confirmed',
        otp: `${Math.floor(1000 + Math.random() * 9000)}`,
        pricing: {
          baseLabour: 250,
          estimatedHours: 1,
          materialEstimated: 0,
          cooperativeWelfareFund: 15,
          emergencyReserve: 30,
          platformGovtFee: 0,
          gstTax: 0,
          total: 280,
          workerExpectedPayout: 250,
          privateAppComparisonTotal: 650
        },
        paymentStatus: 'pending',
        timeline: {
          confirmedAt: 'Just Now',
          assignedAt: 'Just Now'
        }
      };
      onConfirmEmergencyBooking(localFallback);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="modal-emergency-booking"
        className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-rose-200 overflow-hidden"
      >
        {/* Urgent Top Header Banner */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 p-4 sm:p-5 text-white flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              <Zap className="w-5 h-5 text-amber-200 fill-amber-200 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-black/40 px-2 py-0.5 rounded-full text-amber-200">
                  Priority Response SLA: ~30 Mins
                </span>
                <span className="text-xs font-semibold text-rose-100">0% Surge Guarantee</span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                Emergency On-Demand Dispatch
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5 text-slate-800">
          {/* Step 1: Select Emergency Service Category */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>1. Select Emergency Service Trade</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {emergencyServices.map((srv) => {
                const isSelected = selectedService.id === srv.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      setSelectedService(srv);
                      setSelectedIssue('');
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-red-600 bg-red-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{srv.name}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-red-600" />}
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                        Floor: ₹{srv.basePrice}
                      </span>
                    </div>
                    <span className="text-[9px] text-emerald-800 font-bold mt-2 bg-emerald-100/80 px-1.5 py-0.5 rounded self-start">
                      Available Now
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Specific Urgent Hazard / Issue */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              2. Nature of Emergency Issue
            </label>
            <div className="flex flex-wrap gap-1.5">
              {currentPresetIssues.map((issue) => {
                const isSelected = selectedIssue === issue;
                return (
                  <button
                    key={issue}
                    type="button"
                    onClick={() => setSelectedIssue(issue)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-rose-600 text-white font-bold shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/80'
                    }`}
                  >
                    {issue}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
              placeholder="Additional details (e.g., apartment number, valve location, safety risk)..."
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-hidden bg-slate-50/50"
            />
          </div>

          {/* Step 3: Real GPS Location & Address */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-600" />
                <span>Customer GPS Location</span>
              </span>
              {gpsStatus === 'loading' ? (
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin text-rose-600" /> Detecting GPS...
                </span>
              ) : customerCoords ? (
                <span className="text-[10px] text-emerald-800 bg-emerald-100 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-emerald-700" />
                  Live GPS Attached ({customerCoords.latitude.toFixed(4)}°, {customerCoords.longitude.toFixed(4)}°)
                </span>
              ) : (
                <span className="text-[10px] text-amber-800 bg-amber-100 font-bold px-2 py-0.5 rounded-full">
                  GPS Unavailable (Using Address)
                </span>
              )}
            </div>
            <input
              type="text"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 font-medium"
              placeholder="Confirm dispatch address..."
            />
          </div>

          {/* Step 4: Nearest Available Worker Distance Matching */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span>3. Nearest Available Cooperative Artisan</span>
              </label>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Matched via Real Haversine Proximity
              </span>
            </div>

            <div className="bg-white border-2 border-emerald-500/30 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <img
                  src={nearestWorker.avatar}
                  alt={nearestWorker.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-slate-900 text-sm">{nearestWorker.name}</h4>
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-xs text-slate-500">{nearestWorker.primarySkill} • {nearestWorker.rating} ★</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">🏛️ {nearestWorker.cooperativeSociety}</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xs font-black text-rose-600">
                  {nearestWorker.computedDistanceKm || nearestWorker.distanceKm || 1.8} km away
                </div>
                <div className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md mt-1">
                  ETA ~{nearestWorker.computedEtaMins || nearestWorker.etaMins || 12} mins
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Cooperative Floor Price Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2.5 text-xs shadow-md">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div>
                <span className="text-[10px] text-amber-300 font-extrabold uppercase tracking-wider block">
                  Fair Floor Tariff Standard
                </span>
                <span className="font-bold text-sm">Emergency Priority Dispatch Fee</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-black text-emerald-400">₹280</span>
                <span className="text-[10px] text-slate-400 block line-through">₹650 private surge</span>
              </div>
            </div>
            <div className="space-y-1 text-slate-300 text-[11px]">
              <div className="flex justify-between">
                <span>Base Rapid Labour Tariff</span>
                <span className="font-bold text-white">₹250</span>
              </div>
              <div className="flex justify-between">
                <span>Contingency Reserve & Insurance Pool</span>
                <span className="font-bold text-white">₹30</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Private Middleman Commission</span>
                <span>₹0 (100% Public Infra)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-emergency-dispatch"
            type="button"
            disabled={isSubmitting}
            onClick={handleDispatchConfirm}
            className="flex-1 px-5 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white text-xs font-bold rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Broadcasting Urgent Dispatch...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-200 fill-amber-200" />
                <span>Confirm Priority Dispatch (30-Min SLA)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
