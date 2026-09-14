import React, { useState, useEffect } from 'react';
import { Booking, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  Info, 
  QrCode, 
  Smartphone, 
  Building, 
  Banknote, 
  ArrowRight,
  Sparkles,
  HeartHandshake,
  WifiOff,
  AlertTriangle,
  Printer,
  Download
} from 'lucide-react';
import { apiLayer } from '../../services/apiLayer';
import { syncManager } from '../../services/syncManager';
import { receiptService } from '../../services/receiptService';

interface PaymentViewProps {
  booking: Booking;
  currentLang: LanguageCode;
  onBack: () => void;
  onPaymentSuccess: (paymentMethod: 'UPI' | 'RuPay Card' | 'Net Banking' | 'Cash', txnId?: string) => void;
  onViewReceipt?: (booking: Booking) => void;
}

export const PaymentView: React.FC<PaymentViewProps> = ({
  booking,
  currentLang,
  onBack,
  onPaymentSuccess,
  onViewReceipt,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [selectedMethod, setSelectedMethod] = useState<'UPI' | 'RuPay Card' | 'Net Banking' | 'Cash'>('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOnline, setIsOnline] = useState(apiLayer.isOnline());
  const [offlineWarning, setOfflineWarning] = useState<string | null>(null);

  useEffect(() => {
    const unsub = syncManager.subscribeStatus(() => {
      const online = apiLayer.isOnline();
      setIsOnline(online);
      if (!online && selectedMethod !== 'Cash') {
        setSelectedMethod('Cash');
      }
    });
    return () => unsub();
  }, [selectedMethod]);

  const handlePay = async () => {
    setOfflineWarning(null);

    // Strict constraint check:
    // "Do not process real digital payments offline."
    // "Do not falsely show payment as completed if payment has not been processed online."
    if (!isOnline && selectedMethod !== 'Cash') {
      setOfflineWarning(
        'Digital UPI/Card payments cannot be processed offline. Please reconnect to the internet, or choose Cash on Completion.'
      );
      return;
    }

    setIsProcessing(true);

    try {
      if (selectedMethod === 'Cash') {
        // Record cash payment locally or online
        await apiLayer.recordCashPayment(booking.id, booking.pricing.total);
        onPaymentSuccess('Cash', `CASH-COOP-${Date.now().toString().slice(-6)}`);
      } else {
        // Online digital payment
        const res = await apiLayer.processOnlinePayment(booking.id, selectedMethod, booking.pricing.total);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch (err) {
          // confetti canvas fallback
        }
        onPaymentSuccess(selectedMethod, res?.txnId);
      }
    } catch (err: any) {
      setOfflineWarning(err.message || 'Payment processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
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
            Cooperative Invoice & Settlement
          </h2>
          <p className="text-xs text-slate-500">
            Booking ID: <span className="font-mono font-bold text-slate-700">{booking.bookingCode}</span>
          </p>
        </div>
      </div>

      {/* Offline Alert if disconnected */}
      {!isOnline && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-xs text-amber-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Device is Currently Offline</span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-800">
            Digital payment verification (UPI and Card gateways) requires an active internet connection. You can pay with <strong>Cash on Completion</strong> now, or reconnect to complete digital payment.
          </p>
        </div>
      )}

      {offlineWarning && (
        <div className="bg-rose-50 border border-rose-300 rounded-2xl p-3.5 text-xs text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{offlineWarning}</span>
        </div>
      )}

      {/* Invoice Breakdown Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">{booking.serviceName}</h3>
            {booking.subServices && booking.subServices.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {booking.subServices.map((sub, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded-md border border-emerald-200"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 mt-0.5">{booking.subService}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-payment-invoice-view"
              type="button"
              onClick={() => onViewReceipt ? onViewReceipt(booking) : receiptService.printReceipt(booking)}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
              title="Print or Download Receipt"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span>Receipt</span>
            </button>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
              Completed
            </span>
          </div>
        </div>

        {/* Itemized list */}
        <div className="space-y-2.5 text-xs text-slate-700">
          <div className="flex justify-between">
            <span className="text-slate-600">Base Labour ({booking.pricing.estimatedHours} hrs)</span>
            <span className="font-semibold text-slate-900">₹{booking.pricing.baseLabour}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-600">Consumables / Replacement Parts</span>
            <span className="font-semibold text-slate-900">₹{booking.pricing.materialEstimated}</span>
          </div>

          <div className="flex justify-between text-emerald-800">
            <span className="flex items-center gap-1">
              <span>Cooperative Welfare Cess (Health/Pension)</span>
              <Info className="w-3.5 h-3.5" />
            </span>
            <span className="font-bold text-emerald-900">₹{booking.pricing.cooperativeWelfareFund}</span>
          </div>

          <div className="flex justify-between text-slate-400">
            <span>Platform Commission / Middleman Surcharge</span>
            <span className="font-bold text-emerald-700">₹0.00</span>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
            <div>
              <span className="font-extrabold text-sm text-slate-900 block">Total Payable</span>
              <span className="text-[10px] text-emerald-700 font-semibold">
                Direct worker disbursement: ₹{booking.pricing.workerExpectedPayout}
              </span>
            </div>
            <span className="text-2xl font-black text-slate-900">₹{booking.pricing.total}</span>
          </div>
        </div>
      </div>

      {/* Payment Methods Selection */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center justify-between">
          <span>Select Payment Method</span>
          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
            Simulated Sandbox Mode
          </span>
        </h3>

        <div className="space-y-2">
          {/* UPI */}
          <button
            type="button"
            onClick={() => {
              if (!isOnline) {
                setOfflineWarning('UPI payment gateway requires active internet. Please connect or choose Cash.');
                return;
              }
              setSelectedMethod('UPI');
              setOfflineWarning(null);
            }}
            className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
              !isOnline ? 'opacity-50 bg-slate-50 border-slate-200' :
              selectedMethod === 'UPI'
                ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                UPI
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-xs text-slate-900">Instant UPI (GPay / PhonePe / Paytm / BHIM)</h4>
                  {!isOnline && (
                    <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                      Online Only
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">Simulated UPI Gateway (Demonstration Sandbox)</p>
              </div>
            </div>
            {selectedMethod === 'UPI' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
          </button>

          {/* RuPay / Debit Card */}
          <button
            type="button"
            onClick={() => {
              if (!isOnline) {
                setOfflineWarning('Card gateway requires active internet. Please connect or choose Cash.');
                return;
              }
              setSelectedMethod('RuPay Card');
              setOfflineWarning(null);
            }}
            className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
              !isOnline ? 'opacity-50 bg-slate-50 border-slate-200' :
              selectedMethod === 'RuPay Card'
                ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-xs text-slate-900">RuPay / Visa / MasterCard Debit Card</h4>
                  {!isOnline && (
                    <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                      Online Only
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">Simulated Card Settlement (Demonstration Sandbox)</p>
              </div>
            </div>
            {selectedMethod === 'RuPay Card' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
          </button>

          {/* Cash */}
          <button
            type="button"
            onClick={() => {
              setSelectedMethod('Cash');
              setOfflineWarning(null);
            }}
            className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
              selectedMethod === 'Cash'
                ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-xs text-slate-900">Cash on Completion</h4>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
                    Works 100% Offline
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Hand directly to worker after verification</p>
              </div>
            </div>
            {selectedMethod === 'Cash' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
          </button>
        </div>
      </div>

      {/* Pay CTA */}
      <button
        id="btn-confirm-settlement"
        onClick={handlePay}
        disabled={isProcessing}
        className={`w-full py-3.5 font-bold text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
          selectedMethod === 'Cash'
            ? 'bg-amber-600 hover:bg-amber-700 text-white'
            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
        }`}
      >
        {isProcessing ? (
          <span>Processing Cooperative Settlement...</span>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            <span>
              {selectedMethod === 'Cash' 
                ? `Confirm Cash Payment of ₹${booking.pricing.total}`
                : `Pay ₹${booking.pricing.total} via ${selectedMethod}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
};
