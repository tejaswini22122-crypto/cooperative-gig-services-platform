import React from 'react';
import { 
  X, 
  Printer, 
  Download, 
  ShieldCheck, 
  FileText, 
  Zap, 
  CheckCircle2, 
  Clock, 
  User, 
  HardHat, 
  MapPin, 
  CreditCard 
} from 'lucide-react';
import { Booking } from '../../types';
import { receiptService } from '../../services/receiptService';

interface BookingReceiptModalProps {
  isOpen: boolean;
  booking: Booking | null;
  onClose: () => void;
}

export const BookingReceiptModal: React.FC<BookingReceiptModalProps> = ({
  isOpen,
  booking,
  onClose,
}) => {
  if (!isOpen || !booking) return null;

  const isEmergency = Boolean(
    booking.isEmergency ||
    booking.bookingCode?.startsWith('EMERGENCY') ||
    booking.instructions?.includes('[EMERGENCY')
  );

  const txnId = receiptService.getTransactionId(booking);
  const paymentStatusLabel = receiptService.getPaymentStatusLabel(booking);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="modal-booking-receipt"
        className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className={`p-4 sm:p-5 text-white flex items-center justify-between shrink-0 shadow-sm ${
          isEmergency 
            ? 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-600' 
            : 'bg-gradient-to-r from-emerald-800 to-teal-700'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              {isEmergency ? (
                <Zap className="w-5 h-5 text-amber-200 fill-amber-200 animate-pulse" />
              ) : (
                <FileText className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-black/40 px-2 py-0.5 rounded-full text-emerald-200">
                  {isEmergency ? 'Emergency Priority SLA' : 'Cooperative Verified'}
                </span>
                <span className="text-xs font-mono font-bold text-white">
                  {booking.bookingCode}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                Service Receipt & Invoice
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

        {/* Scrollable Receipt Preview Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-4 text-slate-800 text-xs">
          {/* Institution & Cooperative Title */}
          <div className="text-center pb-3 border-b border-slate-200">
            <h3 className="font-extrabold text-sm text-emerald-800">
              🏛️ Karnataka Labour & Artisans Cooperative Federation
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Co-op Connect Digital Public Infrastructure • Registered Govt Society
            </p>
          </div>

          {/* Customer & Worker Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <User className="w-3 h-3 text-slate-500" /> Customer
              </span>
              <p className="font-bold text-slate-900 text-xs">{booking.customerName}</p>
              <p className="text-[11px] text-slate-600">{booking.customerPhone}</p>
              <p className="text-[10px] text-slate-500 leading-tight">📍 {booking.customerAddress}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <HardHat className="w-3 h-3 text-emerald-600" /> Cooperative Artisan
              </span>
              <p className="font-bold text-slate-900 text-xs">{booking.workerName}</p>
              <p className="text-[11px] text-slate-600">{booking.workerPhone}</p>
              <p className="text-[10px] text-slate-500 leading-tight">🏛️ {booking.cooperativeSociety || 'Labour Cooperative Society'}</p>
            </div>
          </div>

          {/* Service & Slot */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-1.5">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Service Rendered
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-0.5">{booking.serviceName}</h4>
                <p className="text-[11px] text-slate-600">
                  {booking.subServices && booking.subServices.length > 0
                    ? booking.subServices.join(', ')
                    : booking.subService}
                </p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                booking.status === 'completed' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {booking.status}
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                {booking.bookingDate} ({booking.timeSlot})
              </span>
              <span>City: <strong>{booking.city}</strong></span>
            </div>
          </div>

          {/* Itemized Price Breakdown Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <div className="bg-slate-100 px-3.5 py-2 font-bold text-[11px] text-slate-700 uppercase tracking-wider border-b border-slate-200">
              Cooperative Tariff Breakdown
            </div>
            <div className="p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">
                  Base Labour Tariff ({booking.pricing?.estimatedHours || 1.5} hrs)
                </span>
                <span className="font-semibold text-slate-900">₹{booking.pricing?.baseLabour || 250}</span>
              </div>
              {booking.pricing?.materialEstimated ? (
                <div className="flex justify-between">
                  <span className="text-slate-600">Consumables / Materials</span>
                  <span className="font-semibold text-slate-900">₹{booking.pricing.materialEstimated}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-emerald-700">
                <span>Cooperative Worker Welfare Cess</span>
                <span className="font-semibold">₹{booking.pricing?.cooperativeWelfareFund || 15}</span>
              </div>
              {isEmergency && booking.pricing?.emergencyReserve ? (
                <div className="flex justify-between text-rose-700">
                  <span>Emergency Rapid SLA Reserve</span>
                  <span className="font-semibold">₹{booking.pricing.emergencyReserve}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-slate-400">
                <span>Private Platform Commission</span>
                <span className="font-bold text-emerald-600">₹0.00 (Zero Cut)</span>
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-sm text-slate-900 block">Total Amount</span>
                  <span className="text-[10px] text-emerald-700 font-semibold">
                    100% Floor Wage Protected
                  </span>
                </div>
                <span className="text-xl font-black text-slate-900">₹{booking.pricing?.total || 280}</span>
              </div>
            </div>
          </div>

          {/* Settlement Details */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                Settlement Status
              </span>
              <div className="font-bold text-xs text-emerald-950 flex items-center gap-1.5 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{paymentStatusLabel}</span>
              </div>
              <p className="text-[10px] text-emerald-700 mt-0.5">
                Method: <strong>{booking.paymentMethod || 'UPI'}</strong>
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Transaction Ref
              </span>
              <span className="font-mono text-xs font-bold text-slate-800">{txnId}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions: Print and Download */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <button
              id="btn-print-receipt"
              type="button"
              onClick={() => receiptService.printReceipt(booking)}
              className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer active:scale-95"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span>Print / PDF</span>
            </button>

            <button
              id="btn-download-receipt"
              type="button"
              onClick={() => receiptService.downloadReceipt(booking)}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
