import React, { useState, useEffect } from 'react';
import { Worker, ServiceCategory, Booking, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  ShieldCheck, 
  BadgePercent, 
  CheckCircle2, 
  Info, 
  ArrowRight,
  TrendingDown,
  CloudOff,
  Check,
  Layers,
  Sparkles
} from 'lucide-react';
import { apiLayer } from '../../services/apiLayer';
import { syncManager } from '../../services/syncManager';
import { locationService, Coordinates } from '../../services/locationService';
import { OfflineEmergencyHelp } from '../pwa/OfflineFallbackCard';

interface BookingFlowProps {
  worker: Worker;
  serviceCategory?: ServiceCategory;
  currentLang: LanguageCode;
  onBack: () => void;
  onConfirmBooking: (bookingDetails: Partial<Booking>) => void;
}

export const BookingFlow: React.FC<BookingFlowProps> = ({
  worker,
  serviceCategory,
  currentLang,
  onBack,
  onConfirmBooking,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [isOnline, setIsOnline] = useState(apiLayer.isOnline());
  const [customerCoords, setCustomerCoords] = useState<Coordinates | null>(locationService.getCachedLocation());

  useEffect(() => {
    const unsub = syncManager.subscribeStatus(() => {
      setIsOnline(apiLayer.isOnline());
    });
    // Auto-attach live GPS coordinates if available
    if (!customerCoords) {
      locationService.getCurrentPosition().then((res) => {
        if (res.coords) {
          setCustomerCoords(res.coords);
        }
      }).catch(() => {});
    }
    return () => unsub();
  }, []);

  const availableSubServices = 
    (serviceCategory?.subcategories && serviceCategory.subcategories.length > 0)
      ? serviceCategory.subcategories
      : (worker.skills && worker.skills.length > 0)
      ? worker.skills
      : ['Standard Inspection & Diagnostic Repair'];

  const [selectedSubServices, setSelectedSubServices] = useState<string[]>([
    availableSubServices[0] || 'Standard Inspection & Diagnostic Repair'
  ]);
  const [selectedDate, setSelectedDate] = useState('Today, 28 Aug 2026');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('02:30 PM - 04:00 PM');
  const [address, setAddress] = useState('Flat 402, Neelkanth Heights, Sector 12, New Delhi 110075');
  const [instructions, setInstructions] = useState('');

  // Duration scales transparently: 1.0 hr for 1 task, +0.5 hr per additional task
  const defaultHours = Math.max(1, 1 + (selectedSubServices.length - 1) * 0.5);
  const [customHours, setCustomHours] = useState<number | null>(null);
  const estimatedHours = customHours !== null ? customHours : defaultHours;

  const toggleSubService = (sub: string) => {
    setSelectedSubServices((prev) => {
      if (prev.includes(sub)) {
        if (prev.length <= 1) {
          return prev; // keep at least one selected
        }
        return prev.filter((item) => item !== sub);
      } else {
        return [...prev, sub];
      }
    });
    // Reset custom hours when task count changes so it recalculates based on new scope
    setCustomHours(null);
  };

  const handleSelectAll = () => {
    setSelectedSubServices([...availableSubServices]);
    setCustomHours(null);
  };

  const handleSelectOnly = (sub: string) => {
    setSelectedSubServices([sub]);
    setCustomHours(null);
  };

  // Price calculations
  const baseLabour = Math.round(worker.baseRatePerHour * estimatedHours);
  const estimatedMaterial = 80 + (selectedSubServices.length - 1) * 35;
  const cooperativeWelfare = 15; // ₹15 goes to worker health & pension fund
  const platformFee = 0; // ₹0 cooperative public digital infrastructure
  const totalAmount = baseLabour + estimatedMaterial + cooperativeWelfare + platformFee;
  // Private apps charge separate callout fees per task plus ~45% middleman commission
  const privateAppCost = Math.round(
    (worker.baseRatePerHour * 1.5 * selectedSubServices.length + estimatedMaterial) * 1.25
  );
  const savings = Math.max(0, privateAppCost - totalAmount);

  const dateOptions = [
    'Today, 28 Aug 2026',
    'Tomorrow, 29 Aug 2026',
    'Sat, 30 Aug 2026',
    'Sun, 31 Aug 2026',
  ];

  const timeOptions = [
    '09:00 AM - 10:30 AM',
    '11:00 AM - 12:30 PM',
    '02:30 PM - 04:00 PM',
    '04:30 PM - 06:00 PM',
    '06:30 PM - 08:00 PM',
  ];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isOffline = !apiLayer.isOnline();
    const bookingCode = isOffline 
      ? `OFFLINE-COOP-2026-${Math.floor(1000 + Math.random() * 9000)}`
      : `COOP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const bookingId = `b-${Date.now()}`;

    const newBookingData: Partial<Booking> = {
      id: bookingId,
      bookingCode,
      customerId: 'c-101',
      customerName: 'Aarav Gupta',
      customerPhone: '+91 98111 88290',
      customerAddress: address,
      customerLatitude: customerCoords?.latitude,
      customerLongitude: customerCoords?.longitude,
      workerId: isOffline ? 'pending_offline_sync' : worker.id,
      workerName: isOffline ? 'Assigning Upon Sync' : worker.name,
      workerPhone: isOffline ? '—' : worker.phone,
      workerAvatar: worker.avatar,
      cooperativeSociety: worker.cooperativeSociety,
      serviceId: serviceCategory?.id || 'srv-custom',
      serviceName: serviceCategory?.name || worker.primarySkill,
      subService: selectedSubServices.join(', '),
      subServices: selectedSubServices,
      bookingDate: selectedDate,
      timeSlot: selectedTimeSlot,
      instructions: instructions || 'Standard cooperative service protocol requested.',
      status: 'confirmed',
      otp: `${Math.floor(1000 + Math.random() * 9000)}`,
      pricing: {
        baseLabour,
        estimatedHours,
        materialEstimated: estimatedMaterial,
        cooperativeWelfareFund: cooperativeWelfare,
        platformGovtFee: platformFee,
        gstTax: 0,
        total: totalAmount,
        workerExpectedPayout: baseLabour + estimatedMaterial,
        privateAppComparisonTotal: privateAppCost,
      },
      paymentStatus: 'pending',
      timeline: {
        confirmedAt: 'Just Now',
        assignedAt: isOffline ? undefined : 'Just Now',
      },
    };

    (newBookingData as any).syncStatus = isOffline ? 'pending' : 'synced';

    onConfirmBooking(newBookingData);
  };

  return (
    <form onSubmit={handleBookingSubmit} className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
          title="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Book Cooperative Service
          </h2>
          <p className="text-xs text-slate-500">
            Transparent Pricing • Multi-Task Selection • Verified Worker Assigned Immediately
          </p>
        </div>
      </div>

      {/* Worker Summary Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <img
            src={worker.avatar}
            alt={worker.name}
            className="w-12 h-12 rounded-xl object-cover border border-slate-200"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-sm text-slate-900">{worker.name}</h4>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <p className="text-xs text-emerald-800 font-semibold">{worker.primarySkill}</p>
            <p className="text-[11px] text-slate-500 truncate max-w-xs">🏛️ {worker.cooperativeSociety}</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Standard Rate</span>
          <span className="text-sm font-bold text-slate-900">₹{worker.baseRatePerHour}/hr</span>
        </div>
      </div>

      {/* Step 1: Multiple Sub-Headings / Service Tasks Selection */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-900 block">
                1. Select Required Service Tasks & Scope
              </label>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded-full">
                Multi-Select
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Select one or multiple tasks below to bundle into this single cooperative visit.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
              {selectedSubServices.length} of {availableSubServices.length} selected
            </span>
            {availableSubServices.length > 1 && (
              <button
                type="button"
                onClick={
                  selectedSubServices.length === availableSubServices.length
                    ? () => handleSelectOnly(availableSubServices[0])
                    : handleSelectAll
                }
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
              >
                {selectedSubServices.length === availableSubServices.length ? 'Clear to 1' : 'Select All'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {availableSubServices.map((sub, i) => {
            const isSelected = selectedSubServices.includes(sub);
            return (
              <button
                type="button"
                key={i}
                onClick={() => toggleSubService(sub)}
                className={`p-3 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/90 text-emerald-950 font-semibold shadow-xs ring-1 ring-emerald-600/30'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'border-2 border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span className="leading-snug">{sub}</span>
                </div>
                {isSelected ? (
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full shrink-0">
                    Selected
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-slate-400 shrink-0">
                    + Add
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Tasks summary strip */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 min-w-0">
            <Layers className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="font-semibold text-slate-800 shrink-0">
              Bundled Scope:
            </span>
            <span className="text-slate-600 truncate">
              {selectedSubServices.join(', ')}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-slate-500 font-medium">Estimated Time:</span>
            <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-0.5">
              <button
                type="button"
                onClick={() => setCustomHours(Math.max(0.5, estimatedHours - 0.5))}
                className="text-slate-500 hover:text-slate-800 font-bold px-1 cursor-pointer"
                title="Decrease estimated hours"
              >
                -
              </button>
              <span className="font-bold text-emerald-900 text-xs">
                {estimatedHours} {estimatedHours === 1 ? 'hr' : 'hrs'}
              </span>
              <button
                type="button"
                onClick={() => setCustomHours(estimatedHours + 0.5)}
                className="text-slate-500 hover:text-slate-800 font-bold px-1 cursor-pointer"
                title="Increase estimated hours"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Date & Time Slot Selection */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <label className="text-xs font-bold text-slate-900 block">
          2. Preferred Date & Time Window
        </label>

        {/* Date Selector */}
        <div>
          <span className="text-[11px] text-slate-500 font-semibold block mb-1.5">Select Date</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {dateOptions.map((date) => (
              <button
                type="button"
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-center ${
                  selectedDate === date
                    ? 'border-emerald-600 bg-emerald-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {date}
              </button>
            ))}
          </div>
        </div>

        {/* Time Slot Selector */}
        <div>
          <span className="text-[11px] text-slate-500 font-semibold block mb-1.5">Select Arrival Slot</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {timeOptions.map((slot) => (
              <button
                type="button"
                key={slot}
                onClick={() => setSelectedTimeSlot(slot)}
                className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                  selectedTimeSlot === slot
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{slot}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step 3: Address & Instructions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
        <label className="text-xs font-bold text-slate-900 block">
          3. Service Address & Instructions
        </label>
        <div>
          <span className="text-[11px] text-slate-500 font-semibold block mb-1">Household / Institution Address</span>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {customerCoords && (
              <p className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1 font-medium">
                <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>GPS coordinates attached: {customerCoords.latitude.toFixed(4)}° N, {customerCoords.longitude.toFixed(4)}° E</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <span className="text-[11px] text-slate-500 font-semibold block mb-1">Additional Issue Notes / Instructions (Optional)</span>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={2}
            placeholder="e.g. Please bring extra 1/2 inch washers, building has security intercom code 402."
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Step 4: Transparent Cooperative Price Breakdown */}
      <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white border border-emerald-300 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BadgePercent className="w-4 h-4 text-emerald-700" />
            <h4 className="font-bold text-sm text-slate-900">
              Transparent Cooperative Price Breakdown
            </h4>
          </div>
          <span className="text-[10px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded-full">
            Zero Platform Surcharge
          </span>
        </div>

        {/* Selected Tasks List preview */}
        <div className="bg-emerald-100/60 rounded-xl p-2.5 border border-emerald-200/80 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900">
            <span>Selected Service Scope ({selectedSubServices.length} {selectedSubServices.length === 1 ? 'task' : 'tasks'}):</span>
            <span className="text-[10px] bg-emerald-200/80 text-emerald-950 px-1.5 py-0.2 rounded font-semibold">Single Callout Visit</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedSubServices.map((task, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white text-emerald-900 px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>{task}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-2 text-xs pt-2 border-t border-emerald-200 text-slate-700">
          <div className="flex justify-between">
            <span>Base Labour ({estimatedHours} hrs @ ₹{worker.baseRatePerHour}/hr)</span>
            <span className="font-semibold text-slate-900">₹{baseLabour}</span>
          </div>
          <div className="flex justify-between">
            <span>Estimated Consumable / Material Buffer ({selectedSubServices.length} tasks)</span>
            <span className="font-semibold text-slate-900">₹{estimatedMaterial}</span>
          </div>
          <div className="flex justify-between text-emerald-800">
            <span className="flex items-center gap-1">
              <span>Cooperative Worker Welfare Fund Contribution</span>
              <Info className="w-3 h-3" title="Supports worker medical insurance & pension" />
            </span>
            <span className="font-bold text-emerald-900">₹{cooperativeWelfare}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Platform Service Fee</span>
            <span className="font-bold text-emerald-700">₹0 (Cooperative Public Infrastructure)</span>
          </div>
          <div className="pt-2 border-t border-emerald-300 flex justify-between items-baseline text-slate-900">
            <span className="font-bold text-sm">Total Estimated Payable</span>
            <span className="font-extrabold text-xl text-emerald-900">₹{totalAmount}</span>
          </div>
        </div>

        {/* Private App Comparison Callout */}
        <div className="bg-emerald-100/70 border border-emerald-300 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-950">
            <TrendingDown className="w-4 h-4 text-emerald-800 shrink-0" />
            <div>
              <span className="font-bold">Private Aggregator equivalent: ~₹{privateAppCost}</span>
              <p className="text-[11px] text-emerald-800">
                You save <strong>₹{savings}</strong> by bundling tasks into one cooperative visit, while the worker receives <strong>₹{baseLabour + estimatedMaterial}</strong> directly!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Offline Notice if Disconnected */}
      {!isOnline && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-2 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-bold">
            <CloudOff className="w-4 h-4 text-amber-700" />
            <span>Working in Offline Mode</span>
          </div>
          <p className="text-amber-800 text-[11px] leading-relaxed">
            Your booking will be saved locally on this device. Once you regain internet access, it will automatically sync to the cooperative network and notify available nearby workers.
          </p>
        </div>
      )}

      {/* Submit Button */}
      <button
        id="btn-confirm-booking-submit"
        type="submit"
        className={`w-full py-3.5 font-bold text-sm rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
          isOnline 
            ? 'bg-emerald-700 hover:bg-emerald-800 text-white' 
            : 'bg-amber-600 hover:bg-amber-700 text-white'
        }`}
      >
        <ShieldCheck className="w-4 h-4" />
        <span>
          {isOnline 
            ? `Confirm Booking (${selectedSubServices.length} ${selectedSubServices.length === 1 ? 'Task' : 'Tasks'}) with Cooperative Worker` 
            : `Save Offline Booking (${selectedSubServices.length} Tasks)`}
        </span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};

