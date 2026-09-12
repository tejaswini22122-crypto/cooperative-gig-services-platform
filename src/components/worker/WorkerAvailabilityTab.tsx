import React, { useState } from 'react';
import { Worker, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  Clock, 
  MapPin, 
  Calendar, 
  Power, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldCheck,
  Sliders
} from 'lucide-react';

interface WorkerAvailabilityTabProps {
  worker: Worker;
  isOnline: boolean;
  currentLang: LanguageCode;
  onToggleOnline: () => void;
  onBack: () => void;
}

export const WorkerAvailabilityTab: React.FC<WorkerAvailabilityTabProps> = ({
  worker,
  isOnline,
  currentLang,
  onToggleOnline,
  onBack,
}) => {
  const [radiusKm, setRadiusKm] = useState(8);
  const [workingDays, setWorkingDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [timeStart, setTimeStart] = useState('08:00 AM');
  const [timeEnd, setTimeEnd] = useState('07:00 PM');

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day: string) => {
    if (workingDays.includes(day)) {
      setWorkingDays(workingDays.filter((d) => d !== day));
    } else {
      setWorkingDays([...workingDays, day]);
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
            Work Schedule & Service Area
          </h2>
          <p className="text-xs text-slate-500">
            Customize working hours and delivery radius
          </p>
        </div>
      </div>

      {/* Online Status Toggle */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <h4 className="font-bold text-slate-900 text-sm">Duty Status</h4>
          <p className="text-xs text-slate-500">
            {isOnline ? 'Active on map • Receiving nearby job alerts' : 'Offline • Not receiving new customer bookings'}
          </p>
        </div>
        <button
          onClick={onToggleOnline}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow cursor-pointer transition-all ${
            isOnline ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{isOnline ? 'Go Offline' : 'Go Online'}</span>
        </button>
      </div>

      {/* Service Radius Slider */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Service Area Radius</h4>
            <p className="text-xs text-slate-500">Maximum travel distance from your home society</p>
          </div>
          <span className="font-mono font-black text-emerald-900 text-base bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
            {radiusKm} km
          </span>
        </div>

        <input
          type="range"
          min={2}
          max={20}
          value={radiusKm}
          onChange={(e) => setRadiusKm(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
          <span>2 km (Local Colony)</span>
          <span>10 km (Ward)</span>
          <span>20 km (District Zone)</span>
        </div>
      </div>

      {/* Working Days */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <h4 className="font-bold text-slate-900 text-sm">Active Days of Week</h4>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => (
            <button
              type="button"
              key={day}
              onClick={() => toggleDay(day)}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                workingDays.includes(day)
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
