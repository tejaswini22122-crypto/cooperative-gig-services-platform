import React, { useState, useEffect } from 'react';
import { Booking, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  MapPin, 
  Clock, 
  Calendar, 
  ShieldCheck, 
  Check, 
  X, 
  BadgePercent, 
  Navigation,
  FileText,
  AlertCircle
} from 'lucide-react';

interface JobRequestModalProps {
  request: Booking;
  currentLang: LanguageCode;
  onAccept: (booking: Booking) => void;
  onReject: (bookingId: string) => void;
}

export const JobRequestModal: React.FC<JobRequestModalProps> = ({
  request,
  currentLang,
  onAccept,
  onReject,
}) => {
  const [timeLeft, setTimeLeft] = useState(45);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4 border-2 border-emerald-500 animate-in zoom-in-95 duration-200">
        {/* Top Header with Timer */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <h3 className="font-extrabold text-slate-900 text-base">New Job Request Nearby!</h3>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5" />
            <span>{timeLeft}s to accept</span>
          </div>
        </div>

        {/* Guaranteed Net Earning Banner (Key Cooperative Benefit) */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-200 block">Your Guaranteed Take-Home</span>
            <span className="text-2xl font-black">₹{request.pricing.workerExpectedPayout}</span>
            <span className="text-[11px] text-emerald-100 block">Zero platform commission deduction</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
              ~1.4 km away
            </span>
          </div>
        </div>

        {/* Job Details Card */}
        <div className="space-y-2.5 text-xs text-slate-700">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Service Scope</span>
            <p className="font-bold text-slate-900 text-sm mt-0.5">{request.serviceName}</p>
            {request.subServices && request.subServices.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {request.subServices.map((sub, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded-md border border-emerald-200"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-800 font-semibold mt-0.5">{request.subService}</p>
            )}
          </div>

          <div className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Customer Location</span>
              <p className="font-semibold text-slate-900">{request.customerAddress}</p>
            </div>
          </div>

          <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Date & Slot</span>
                <span className="font-bold text-slate-900">{request.bookingDate} ({request.timeSlot})</span>
              </div>
            </div>
          </div>

          {request.instructions && (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Customer Notes</span>
              <p className="text-xs text-slate-600 italic">"{request.instructions}"</p>
            </div>
          )}
        </div>

        {/* Accept & Reject Action Buttons */}
        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => onReject(request.id)}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4 text-slate-500" />
            <span>Decline</span>
          </button>

          <button
            id="btn-accept-job-request"
            type="button"
            onClick={() => onAccept(request)}
            className="flex-2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Accept Booking & Go Online</span>
          </button>
        </div>
      </div>
    </div>
  );
};
