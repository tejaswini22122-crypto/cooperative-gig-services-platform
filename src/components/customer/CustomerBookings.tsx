import React, { useState } from 'react';
import { Booking, BookingStatus, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Star, 
  ArrowRight, 
  FileDown, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Search,
  Filter
} from 'lucide-react';

import { receiptService } from '../../services/receiptService';

interface CustomerBookingsProps {
  bookings: Booking[];
  currentLang: LanguageCode;
  onBack: () => void;
  onSelectBooking: (booking: Booking) => void;
  onBookNew: () => void;
  onViewReceipt?: (booking: Booking) => void;
}

export const CustomerBookings: React.FC<CustomerBookingsProps> = ({
  bookings,
  currentLang,
  onBack,
  onSelectBooking,
  onBookNew,
  onViewReceipt,
}) => {
  const [tab, setTab] = useState<'all' | 'ongoing' | 'completed' | 'cancelled'>('all');

  const filtered = bookings.filter((b) => {
    if (tab === 'ongoing') return b.status === 'confirmed' || b.status === 'assigned' || b.status === 'on_the_way' || b.status === 'service_started';
    if (tab === 'completed') return b.status === 'completed';
    if (tab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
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
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              My Cooperative Bookings
            </h2>
            <p className="text-xs text-slate-500">
              Complete history & official digital receipts
            </p>
          </div>
        </div>

        <button
          onClick={onBookNew}
          className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow transition-all cursor-pointer"
        >
          + Book Service
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button
          onClick={() => setTab('all')}
          className={`pb-3 px-3 text-xs font-bold transition-colors border-b-2 cursor-pointer whitespace-nowrap ${
            tab === 'all' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          All ({bookings.length})
        </button>
        <button
          onClick={() => setTab('ongoing')}
          className={`pb-3 px-3 text-xs font-bold transition-colors border-b-2 cursor-pointer whitespace-nowrap ${
            tab === 'ongoing' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Ongoing ({bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled').length})
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`pb-3 px-3 text-xs font-bold transition-colors border-b-2 cursor-pointer whitespace-nowrap ${
            tab === 'completed' ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Completed ({bookings.filter((b) => b.status === 'completed').length})
        </button>
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-sm text-slate-900">No bookings found in this tab</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            You can book a verified cooperative worker anytime with transparent pricing.
          </p>
          <button
            onClick={onBookNew}
            className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl shadow cursor-pointer"
          >
            Explore Services
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((b) => {
            const isOngoing = b.status !== 'completed' && b.status !== 'cancelled';
            return (
              <div
                key={b.id}
                className="bg-white border border-slate-200 hover:border-emerald-500 rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {b.bookingCode}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                          b.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-900 animate-pulse'
                        }`}
                      >
                        {b.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base mt-1">
                        {b.serviceName}
                      </h3>
                      {b.subServices && b.subServices.length > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {b.subServices.map((sub, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-semibold bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded-md border border-emerald-200"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 mt-0.5 font-medium">{b.subService}</p>
                      )}
                    </div>
                  </div>

                  <span className="text-base font-black text-slate-900">
                    ₹{b.pricing.total}
                  </span>
                </div>

                {/* Worker info */}
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={b.workerAvatar}
                      alt={b.workerName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900">{b.workerName}</h4>
                      <p className="text-[11px] text-slate-500">🏛️ {b.cooperativeSociety}</p>
                    </div>
                  </div>

                  <div className="text-right text-slate-500">
                    <p className="font-semibold text-slate-700">{b.bookingDate}</p>
                    <p className="text-[11px]">{b.timeSlot}</p>
                  </div>
                </div>

                {/* Footer action */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate max-w-xs">
                    📍 {b.customerAddress}
                  </span>

                  <div className="flex items-center gap-2">
                    {isOngoing && (
                      <button
                        onClick={() => onSelectBooking(b)}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Live Track</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      id={`btn-receipt-${b.id || b.bookingCode}`}
                      onClick={() => {
                        if (onViewReceipt) {
                          onViewReceipt(b);
                        } else {
                          receiptService.downloadReceipt(b);
                        }
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                      title="View & Download Official Receipt"
                    >
                      <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Receipt</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
