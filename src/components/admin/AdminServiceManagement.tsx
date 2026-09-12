import React, { useState } from 'react';
import { ServiceCategory } from '../../types';
import { IconRenderer } from '../common/IconRenderer';
import { 
  Grid, 
  ShieldCheck, 
  CheckCircle2, 
  Edit3, 
  Plus, 
  Sparkles,
  BadgePercent
} from 'lucide-react';

interface AdminServiceManagementProps {
  services: ServiceCategory[];
  onUpdateServiceRate: (serviceId: string, newRate: number) => void;
}

export const AdminServiceManagement: React.FC<AdminServiceManagementProps> = ({
  services,
  onUpdateServiceRate,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempRate, setTempRate] = useState<number>(0);

  const startEdit = (srv: ServiceCategory) => {
    setEditingId(srv.id);
    setTempRate(srv.basePrice);
  };

  const saveEdit = (id: string) => {
    onUpdateServiceRate(id, tempRate);
    setEditingId(null);
  };

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Cooperative Tariff & Service Catalog Governance
          </h2>
          <p className="text-xs text-slate-500">
            Standardized wage floors established by Cooperative Federation Board
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 px-3 py-1.5 rounded-2xl text-xs font-bold text-emerald-900">
          <BadgePercent className="w-4 h-4 text-emerald-700" />
          <span>Platform Commission: 0.00% (Cooperative Model)</span>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                  <IconRenderer name={srv.icon} className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{srv.name}</h3>
                  <p className="text-xs text-slate-500">{srv.workerCount} Certified Workers Active</p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{srv.description}</p>

            {/* Subcategories tags */}
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Standardized Task Modules</span>
              <div className="flex flex-wrap gap-1">
                {srv.subcategories.map((sub, i) => (
                  <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-medium rounded-md">
                    {sub}
                  </span>
                ))}
              </div>
            </div>

            {/* Tariff pricing floor */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Standard Base Hourly Rate</span>
                {editingId === srv.id ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="number"
                      value={tempRate}
                      onChange={(e) => setTempRate(Number(e.target.value))}
                      className="w-20 px-2 py-1 bg-slate-50 border border-slate-300 rounded font-bold text-slate-900"
                    />
                    <button
                      onClick={() => saveEdit(srv.id)}
                      className="px-2 py-1 bg-emerald-700 text-white rounded font-bold text-xs cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <span className="text-base font-extrabold text-slate-900">₹{srv.basePrice}/hr</span>
                )}
              </div>

              {editingId !== srv.id && (
                <button
                  onClick={() => startEdit(srv)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Update Tariff</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
