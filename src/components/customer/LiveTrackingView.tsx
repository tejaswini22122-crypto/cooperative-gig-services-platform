import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Navigation, 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  CreditCard, 
  ArrowRight, 
  MessageSquare, 
  Sparkles, 
  QrCode,
  Zap,
  FileDown,
  Printer
} from 'lucide-react';
import { receiptService } from '../../services/receiptService';

interface LiveTrackingViewProps {
  booking: Booking;
  currentLang: LanguageCode;
  onBack: () => void;
  onUpdateStatus: (newStatus: BookingStatus) => void;
  onProceedToPayment: () => void;
  onCancelBooking: () => void;
  onViewReceipt?: (booking: Booking) => void;
}

export const LiveTrackingView: React.FC<LiveTrackingViewProps> = ({
  booking,
  currentLang,
  onBack,
  onUpdateStatus,
  onProceedToPayment,
  onCancelBooking,
  onViewReceipt,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [showCancelModal, setShowCancelModal] = useState(false);

  const isEmergency = Boolean(
    booking.isEmergency ||
    booking.bookingCode?.startsWith('EMERGENCY') ||
    booking.timeSlot?.includes('Emergency') ||
    booking.instructions?.includes('[EMERGENCY')
  );

  // 30-minute priority dispatch SLA timer
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);

  useEffect(() => {
    if (!isEmergency || booking.status === 'completed' || booking.status === 'cancelled') {
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isEmergency, booking.status]);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const steps: { key: BookingStatus; label: string; time?: string }[] = isEmergency ? [
    { key: 'confirmed', label: 'Emergency Alert Broadcasted', time: booking.timeline.confirmedAt || 'Instant' },
    { key: 'assigned', label: `Nearest Artisan Assigned (${booking.workerName})`, time: booking.timeline.assignedAt || 'Target: <5 mins' },
    { key: 'on_the_way', label: 'Artisan En Route (GPS Live Track)', time: booking.timeline.onTheWayAt || '~12 Mins' },
    { key: 'service_started', label: 'Safe-Start OTP Verified & Work In Progress', time: booking.timeline.startedAt || 'In Progress' },
    { key: 'completed', label: 'Emergency Resolved & Safety Certified', time: booking.timeline.completedAt || 'Resolved' },
  ] : [
    { key: 'confirmed', label: 'Booking Confirmed', time: booking.timeline.confirmedAt },
    { key: 'assigned', label: 'Worker Assigned', time: booking.timeline.assignedAt || '01:50 PM' },
    { key: 'on_the_way', label: 'Worker On The Way', time: booking.timeline.onTheWayAt || '02:15 PM' },
    { key: 'service_started', label: 'Service Started', time: booking.timeline.startedAt || 'In Progress' },
    { key: 'completed', label: 'Service Completed', time: booking.timeline.completedAt || 'Completed' },
  ];

  const statusOrder: BookingStatus[] = ['confirmed', 'assigned', 'on_the_way', 'service_started', 'completed'];
  const currentIndex = statusOrder.indexOf(booking.status);

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {isEmergency ? 'Emergency Priority Dispatch' : 'Live Service Status'}
              </h2>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full font-mono ${
                isEmergency 
                  ? 'bg-rose-100 text-rose-800 border border-rose-300' 
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {booking.bookingCode}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isEmergency 
                ? 'Cooperative Rapid Response Grid • 30-Min Priority SLA'
                : 'Cooperative Real-time Tracking & Safety Verification'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-live-header-receipt"
            type="button"
            onClick={() => onViewReceipt ? onViewReceipt(booking) : receiptService.printReceipt(booking)}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold px-2.5 py-1 rounded-xl hover:bg-emerald-50 cursor-pointer flex items-center gap-1 border border-emerald-200 bg-white"
            title="View & Download Official Receipt"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Receipt</span>
          </button>
          {booking.status !== 'completed' && booking.status !== 'cancelled' && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="text-xs text-red-600 hover:text-red-700 font-semibold px-2 py-1 rounded hover:bg-red-50 cursor-pointer"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>

      {/* Emergency Priority SLA Countdown Banner */}
      {isEmergency && (
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-3xl p-4 sm:p-5 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-rose-400/40 animate-in fade-in">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold shrink-0 border border-white/30 shadow-inner">
              <Zap className="w-6 h-6 text-amber-200 fill-amber-200 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-black/40 px-2.5 py-0.5 rounded-full text-amber-200">
                  Priority SLA Guaranteed
                </span>
                <span className="text-xs text-rose-100 font-semibold">Nearest Verified Artisan</span>
              </div>
              <h3 className="font-bold text-sm sm:text-base mt-0.5">
                {booking.status === 'completed'
                  ? 'Emergency Successfully Resolved'
                  : 'Artisan Dispatched Under 30-Min Rapid Protocol'}
              </h3>
              <p className="text-xs text-rose-100/90 leading-tight">
                Floor tariff protected • Zero surge pricing • Municipal cooperative safety guarantee.
              </p>
            </div>
          </div>

          {booking.status !== 'completed' && (
            <div className="bg-black/35 border border-white/20 rounded-2xl px-5 py-3 text-center shrink-0 w-full sm:w-auto">
              <span className="text-[10px] uppercase font-extrabold text-amber-300 tracking-wider block">
                Target SLA Countdown
              </span>
              <span className="text-3xl font-black font-mono tracking-wider text-white">
                {formatCountdown(secondsRemaining)}
              </span>
              <span className="text-[10px] text-rose-200 block font-medium">Target: Under 30 Mins</span>
            </div>
          )}
        </div>
      )}

      {/* Safety OTP Card for Customer */}
      {booking.status !== 'completed' && booking.status !== 'cancelled' && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-700 rounded-2xl p-4 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-mono font-bold text-xl border border-white/30">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-wider bg-black/30 px-2 py-0.5 rounded-full">
                Safe Start Security Code
              </span>
              <p className="text-xs text-amber-100 mt-0.5">
                Share this 4-digit OTP with the worker upon their arrival to authorize service start:
              </p>
            </div>
          </div>
          <div className="bg-white text-slate-900 px-4 py-2 rounded-xl text-center shadow-inner">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Start OTP</span>
            <span className="text-2xl font-black tracking-widest font-mono text-emerald-900">
              {booking.otp}
            </span>
          </div>
        </div>
      )}

      {/* Worker Card & Quick Call */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={booking.workerAvatar}
            alt={booking.workerName}
            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-sm"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">{booking.workerName}</h3>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xs font-semibold text-emerald-800">{booking.serviceName} Specialist</p>
            <p className="text-[11px] text-slate-500">🏛️ {booking.cooperativeSociety}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <a
            href={`tel:${booking.workerPhone}`}
            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-200 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Worker</span>
          </a>
          <button
            onClick={() => alert(`Cooperative Emergency Helpline: 1800-COOP-SEVA connected.`)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Support</span>
          </button>
        </div>
      </div>

      {/* Interactive 5-Step Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Service Milestones</h3>
          <span className="text-xs text-slate-500 font-medium">Estimated Arrival: ~12 Mins</span>
        </div>

        <div className="space-y-4 pt-2">
          {steps.map((s, idx) => {
            const isPast = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const isFuture = idx > currentIndex;

            return (
              <div key={s.key} className="flex items-start gap-3 relative">
                {/* Connecting vertical line */}
                {idx < steps.length - 1 && (
                  <div
                    className={`absolute left-3.5 top-7 bottom-0 w-0.5 ${
                      idx < currentIndex ? 'bg-emerald-600' : 'bg-slate-200'
                    }`}
                  />
                )}

                {/* Circle Icon */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 font-bold text-xs ${
                    isPast
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-amber-500 text-white animate-pulse ring-4 ring-amber-100'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isPast ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>

                {/* Step Text */}
                <div className="flex-1 pb-2">
                  <div className="flex items-center justify-between">
                    <h4
                      className={`text-xs font-bold ${
                        isCurrent
                          ? 'text-amber-900 font-extrabold text-sm'
                          : isPast
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </h4>
                    <span className="text-[11px] text-slate-400">{s.time}</span>
                  </div>
                  {isCurrent && (
                    <p className="text-xs text-amber-700 mt-0.5">
                      {isEmergency ? (
                        <>
                          {s.key === 'confirmed' && 'Priority dispatch alert active. Finding and notifying the closest verified artisan.'}
                          {s.key === 'assigned' && 'Nearest artisan assigned and preparing emergency tools for immediate travel.'}
                          {s.key === 'on_the_way' && 'Artisan is en route via fastest route under 30-minute cooperative SLA.'}
                          {s.key === 'service_started' && 'Safe-start OTP verified. Priority emergency repair actively underway.'}
                          {s.key === 'completed' && 'Emergency hazard secured and verified by cooperative standard.'}
                        </>
                      ) : (
                        <>
                          {s.key === 'on_the_way' && 'Worker is en route with verified cooperative toolkit.'}
                          {s.key === 'service_started' && 'Worker verified OTP and is currently executing service task.'}
                          {s.key === 'confirmed' && 'Booking received; worker is reviewing address.'}
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Status Simulation Control Box */}
      <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            Interactive Status Simulator
          </span>
          <span className="text-[10px] text-slate-400">Advance Timeline Instantly</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => onUpdateStatus('assigned')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              booking.status === 'assigned' ? 'bg-amber-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            1. Assign
          </button>
          <button
            onClick={() => onUpdateStatus('on_the_way')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              booking.status === 'on_the_way' ? 'bg-amber-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            2. On The Way
          </button>
          <button
            onClick={() => onUpdateStatus('service_started')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              booking.status === 'service_started' ? 'bg-amber-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            3. Start (OTP)
          </button>
          <button
            onClick={() => onUpdateStatus('completed')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              booking.status === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            4. Mark Done
          </button>
        </div>
      </div>

      {/* Action CTA when Completed */}
      {booking.status === 'completed' && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Service Successfully Completed!</h4>
              <p className="text-xs text-slate-600">
                Total Payable: <strong>₹{booking.pricing.total}</strong> (Zero middleman deductions)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-live-receipt"
              type="button"
              onClick={() => onViewReceipt ? onViewReceipt(booking) : receiptService.printReceipt(booking)}
              className="px-3.5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              title="Print or Download Receipt"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>Receipt</span>
            </button>
            <button
              id="btn-proceed-payment"
              onClick={onProceedToPayment}
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Proceed to Payment & Review</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-3 shadow-2xl">
            <h3 className="font-bold text-base text-slate-900">Cancel Booking?</h3>
            <p className="text-xs text-slate-600">
              Cooperative policy allows 100% free cancellation before worker arrives at premise.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  onCancelBooking();
                }}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
