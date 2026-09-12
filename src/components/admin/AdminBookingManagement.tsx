import React, { useState } from 'react';
import { Booking, BookingStatus, Worker } from '../../types';
import { 
  CalendarCheck, 
  Search, 
  Filter, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ArrowRight, 
  UserCheck, 
  FileText
} from 'lucide-react';

interface AdminBookingManagementProps {
  bookings: Booking[];
  workers: Worker[];
  onUpdateStatus: (bookingId: string, status: BookingStatus) => void;
}

export const AdminBookingManagement: React.FC<AdminBookingManagementProps> = ({
  bookings,
  workers,
  onUpdateStatus,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBookingForAction, setSelectedBookingForAction] = useState<Booking | null>(null);

  const filtered = bookings.filter((b) => {
    const matchSearch = b.bookingCode.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.workerName.toLowerCase().includes(search.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Work Order & Dispute Oversight Console
          </h2>
          <p className="text-xs text-slate-500">
            Live lifecycle control, audit trails, and automatic grievance dispatch
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-white border border-slate-200 rounded-2xl p-1 gap-1 overflow-x-auto">
        {['all', 'confirmed', 'assigned', 'service_started', 'completed', 'cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-colors cursor-pointer ${
              statusFilter === st ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Bookings Table List */}
      <div className="space-y-3">
        {filtered.map((b) => (
          <div
            key={b.id}
            className="bg-white border border-slate-200 hover:border-emerald-400 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3 transition-all"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {b.bookingCode}
                </span>
                <span className="text-[10px] uppercase font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                  {b.status.replace('_', ' ')}
                </span>
                <span className="text-xs text-slate-400">📅 {b.bookingDate} ({b.timeSlot})</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-slate-900">₹{b.pricing.total}</span>
                <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
                  Welfare: +₹{b.pricing.cooperativeWelfareFund}
                </span>
              </div>
            </div>

            {/* Parties Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Customer</span>
                <p className="font-bold text-slate-900 mt-0.5">{b.customerName} ({b.customerPhone})</p>
                <p className="text-[11px] text-slate-500 truncate">📍 {b.customerAddress}</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Assigned Cooperative Worker</span>
                <p className="font-bold text-slate-900 mt-0.5">{b.workerName} ({b.workerPhone})</p>
                <p className="text-[11px] text-slate-500">🏛️ {b.cooperativeSociety}</p>
              </div>
            </div>

            {/* Quick Admin Actions */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 font-mono text-[11px]">
                Safe OTP: <strong>{b.otp}</strong>
              </span>

              <div className="flex items-center gap-2">
                {b.status !== 'completed' && (
                  <button
                    onClick={() => onUpdateStatus(b.id, 'completed')}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 cursor-pointer"
                  >
                    Force Complete & Disburse
                  </button>
                )}

                <button
                  onClick={() => alert(`Grievance audit report exported for Booking: ${b.bookingCode}`)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Audit Trail</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
