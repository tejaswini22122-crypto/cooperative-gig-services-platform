import React, { useState, useEffect, useCallback } from 'react';
import { 
  Building2, 
  Plus, 
  MapPin, 
  CalendarCheck, 
  CreditCard, 
  Users, 
  Clock, 
  ArrowUpRight, 
  ShieldCheck, 
  Download, 
  CheckCircle2 
} from 'lucide-react';
import { InstitutionalWorkOrder, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { MOCK_INSTITUTIONS } from '../../data/mockData';
import { apiLayer } from '../../services/apiLayer';
import { syncManager } from '../../services/syncManager';

interface InstitutionalAppProps {
  currentLang: LanguageCode;
}

export const InstitutionalApp: React.FC<InstitutionalAppProps> = ({ currentLang }) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [workOrders, setWorkOrders] = useState<InstitutionalWorkOrder[]>(MOCK_INSTITUTIONS);
  const [activeTab, setActiveTab] = useState<'overview' | 'work_orders' | 'amc' | 'invoices' | 'slas'>('overview');
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [newRequestSuccess, setNewRequestSuccess] = useState(false);

  // New Request Form State
  const [newCategory, setNewCategory] = useState('Plumbing & Water Supply');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newContractType, setNewContractType] = useState<'Bulk One-Time' | 'Monthly Recurring' | 'AMC Annual'>('Bulk One-Time');
  const [newWorkersNeeded, setNewWorkersNeeded] = useState(2);

  const loadWorkOrders = useCallback(async () => {
    try {
      const orders = await apiLayer.getInstitutionalOrders();
      if (orders && orders.length > 0) {
        setWorkOrders(orders);
      }
    } catch (err) {
      console.warn('[InstitutionalApp] Error loading orders from apiLayer:', err);
    }
  }, []);

  useEffect(() => {
    loadWorkOrders();

    const unsubQueue = syncManager.subscribeQueue(() => {
      loadWorkOrders();
    });

    const unsubStatus = syncManager.subscribeStatus((status) => {
      if (status === 'sync_complete' || status === 'online') {
        loadWorkOrders();
      }
    });

    return () => {
      unsubQueue();
      unsubStatus();
    };
  }, [loadWorkOrders]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder: InstitutionalWorkOrder = {
      id: `inst-wo-${Date.now()}`,
      workOrderCode: `WO-GF-2026-00${workOrders.length + 1}`,
      institutionId: 'inst-greenfield',
      institutionName: 'Greenfield Apartment Association',
      facilityType: 'Apartment Complex',
      city: 'Bengaluru',
      locationAddress: 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
      serviceCategory: newCategory,
      title: newTitle || 'Facility Maintenance Callout',
      description: newDesc || 'Scheduled multi-unit trade crew dispatch.',
      contractType: newContractType,
      assignedSocietyId: 'soc-blr-plumb',
      assignedSocietyName: 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
      assignedWorkerCount: Number(newWorkersNeeded),
      slaResponseTimeHours: 4,
      status: 'In Progress',
      billingAmount: 12500,
      startDate: 'Today',
      nextScheduledDate: 'Tomorrow, 09:00 AM',
    };

    try {
      const result = await apiLayer.createInstitutionalOrder(newOrder);
      setWorkOrders((prev) => {
        const existingIdx = prev.findIndex(
          (o) => o.id === result.order.id || o.workOrderCode === result.order.workOrderCode
        );
        if (existingIdx !== -1) {
          const updated = [...prev];
          updated[existingIdx] = result.order;
          return updated;
        }
        return [result.order, ...prev];
      });
    } catch (err) {
      console.warn('[InstitutionalApp] Error creating institutional order:', err);
      setWorkOrders((prev) => [newOrder, ...prev]);
    }

    setNewRequestSuccess(true);
    setTimeout(() => {
      setNewRequestSuccess(false);
      setShowNewRequestModal(false);
      setNewTitle('');
      setNewDesc('');
    }, 1200);
  };

  const totalMonthlySpend = workOrders.reduce((sum, w) => sum + w.billingAmount, 0);
  const activeCount = workOrders.filter(w => w.status === 'Active' || w.status === 'In Progress').length;
  const pendingInvoiceCount = workOrders.filter(w => w.status === 'Pending Invoice').length;

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      {/* Top Banner / Org Context */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-lg border border-emerald-400/20">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    Greenfield Apartment Association
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {t.role_institutional || 'Institutional Portal'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    340 Residential Units
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sarjapur Road, Bengaluru 560035 • Primary Partner: Bengaluru Labour Cooperatives Federation</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                id="btn-create-work-order"
                onClick={() => setShowNewRequestModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ New Work Order / Request</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 border-b border-slate-800 overflow-x-auto text-xs font-medium">
            <button
              id="inst-tab-overview"
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-emerald-400 text-emerald-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.nav_overview || 'Overview'}
            </button>
            <button
              id="inst-tab-work-orders"
              onClick={() => setActiveTab('work_orders')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'work_orders'
                  ? 'border-emerald-400 text-emerald-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Active Work Orders ({workOrders.length})
            </button>
            <button
              id="inst-tab-amc"
              onClick={() => setActiveTab('amc')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'amc'
                  ? 'border-emerald-400 text-emerald-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Annual Maintenance Contracts (AMC)
            </button>
            <button
              id="inst-tab-slas"
              onClick={() => setActiveTab('slas')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'slas'
                  ? 'border-emerald-400 text-emerald-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              SLA Compliance & Response
            </button>
            <button
              id="inst-tab-invoices"
              onClick={() => setActiveTab('invoices')}
              className={`pb-3 px-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'invoices'
                  ? 'border-emerald-400 text-emerald-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Consolidated Invoices & GST
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Active Work Orders</span>
              <CalendarCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{activeCount} Tasks</div>
            <div className="text-xs text-emerald-600 font-medium mt-1">100% On-Track to SLA</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Monthly Contract Billing</span>
              <CreditCard className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">₹{totalMonthlySpend.toLocaleString('en-IN')}</div>
            <div className="text-xs text-slate-500 mt-1">5 Active Maintenance Lines</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Deployable Trade Workers</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">18 Technicians</div>
            <div className="text-xs text-slate-500 mt-1">All Police & Health Verified</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Average Emergency SLA</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">1.8 Hours</div>
            <div className="text-xs text-emerald-600 font-medium mt-1">Faster than 4h target</div>
          </div>
        </div>

        {/* Overview Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Active Orders Table */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Current Facility Maintenance Orders</h2>
                    <p className="text-xs text-slate-500">Live work order statuses across Sarjapur residential complex</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('work_orders')}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  {workOrders.map((wo) => (
                    <div
                      key={wo.id}
                      className="p-4 rounded-xl border border-slate-200 hover:border-emerald-300 transition-all bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {wo.workOrderCode}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            wo.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                            wo.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                            wo.status === 'Scheduled' ? 'bg-amber-100 text-amber-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {wo.status}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{wo.contractType}</span>
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm">{wo.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-1">{wo.description}</p>
                        <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                          <span className="font-medium text-slate-700">{wo.assignedSocietyName}</span>
                          <span>•</span>
                          <span>{wo.assignedWorkerCount} Workers</span>
                          <span>•</span>
                          <span>Target SLA: {wo.slaResponseTimeHours}h</span>
                        </div>
                      </div>

                      <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                        <div className="text-sm font-bold text-slate-900">₹{wo.billingAmount.toLocaleString('en-IN')}</div>
                        <div className="text-[11px] text-slate-500">{wo.nextScheduledDate}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Col: Cooperative Partners & SLA Health */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Assigned Cooperative Societies</h3>
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-emerald-950">Household & Cleaners Society</span>
                      <span className="text-[11px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">99% SLA</span>
                    </div>
                    <p className="text-[11px] text-slate-600">6 permanent sanitation personnel for common area upkeep.</p>
                  </div>

                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-blue-950">Plumbers Guild Cooperative</span>
                      <span className="text-[11px] font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">2h Response</span>
                    </div>
                    <p className="text-[11px] text-slate-600">Pump room overhaul, water tank disinfection & sump drainage.</p>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-amber-950">Electrical Labour Society</span>
                      <span className="text-[11px] font-bold text-amber-700 bg-white px-2 py-0.5 rounded border border-amber-200">Certified</span>
                    </div>
                    <p className="text-[11px] text-slate-600">Transformer load auditing and diesel generator backup inspection.</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Institutional Escalation Desk</span>
                    <span className="font-bold text-emerald-700">+91 80 2843 9900</span>
                  </div>
                </div>
              </div>

              {/* Cooperative Advantage for Institutions */}
              <div className="bg-gradient-to-br from-slate-900 to-teal-950 rounded-2xl p-5 text-white space-y-3 shadow-md">
                <div className="flex items-center gap-2 text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="font-bold text-xs uppercase tracking-wider">Cooperative Assurance</span>
                </div>
                <h4 className="font-bold text-sm">Transparent Institutional Procurement</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Unlike unregulated contractors who sub-lease labour with zero safety guarantees, all cooperative workers deployed at your facility carry verified accident cover, standardized wage protection, and direct supervisor accountability.
                </p>
                <div className="pt-2 flex items-center justify-between text-xs text-emerald-300 font-medium">
                  <span>GST Compliant Invoicing</span>
                  <span>100% Statutory Compliance</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Work Orders Tab */}
        {activeTab === 'work_orders' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">All Institutional Maintenance Orders</h2>
                <p className="text-xs text-slate-500">Filter, track, and download completion reports for your facility</p>
              </div>
              <button
                onClick={() => setShowNewRequestModal(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Order</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <th className="py-3 px-3">Order Code</th>
                    <th className="py-3 px-3">Category & Title</th>
                    <th className="py-3 px-3">Assigned Cooperative</th>
                    <th className="py-3 px-3">Crew Size</th>
                    <th className="py-3 px-3">Contract Type</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Amount</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {workOrders.map((wo) => (
                    <tr key={wo.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">{wo.workOrderCode}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{wo.title}</div>
                        <div className="text-[11px] text-slate-500">{wo.serviceCategory}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{wo.assignedSocietyName}</td>
                      <td className="py-3 px-3">{wo.assignedWorkerCount} verified staff</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {wo.contractType}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          wo.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                          wo.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                          wo.status === 'Scheduled' ? 'bg-amber-100 text-amber-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {wo.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        ₹{wo.billingAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => alert(`Downloading Work Order Summary & Timesheet for ${wo.workOrderCode}`)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 cursor-pointer"
                          title="Download Work Order Summary"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AMC Tab */}
        {activeTab === 'amc' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Annual Maintenance Contracts (AMC)</h2>
            <p className="text-xs text-slate-500">Fixed rate cooperative contracts covering routine preventative maintenance with guaranteed SLA uptime.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-emerald-950">Pump Room & Plumbing AMC</span>
                  <span className="text-xs font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">Active</span>
                </div>
                <p className="text-xs text-slate-600">Quarterly booster pump overhauls, monthly pressure vessel nitrogen recharge, 2-hour emergency leakage burst callout SLA.</p>
                <div className="flex items-center justify-between text-xs pt-2 font-medium">
                  <span className="text-slate-500">Annual Fee: ₹96,000 / year</span>
                  <span className="text-emerald-800 font-bold">Valid till Dec 2026</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-teal-950">Campus Greenery & Horticulture AMC</span>
                  <span className="text-xs font-bold text-teal-700 bg-white px-2 py-0.5 rounded border border-teal-200">Active</span>
                </div>
                <p className="text-xs text-slate-600">Daily lawn mowing, weekly tree trimming, organic vermicompost feeding, zero chemical pesticides.</p>
                <div className="flex items-center justify-between text-xs pt-2 font-medium">
                  <span className="text-slate-500">Annual Fee: ₹1,44,000 / year</span>
                  <span className="text-teal-800 font-bold">Valid till Dec 2026</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLA Tab */}
        {activeTab === 'slas' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Service Level Agreement (SLA) Performance</h2>
            <p className="text-xs text-slate-500">Real-time resolution metrics tracked under the Cooperative Federation institutional charter.</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="text-2xl font-extrabold text-emerald-600">99.4%</div>
                <div className="text-xs font-semibold text-slate-800">First-Time Resolution</div>
                <div className="text-[11px] text-slate-500">Within committed work window</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="text-2xl font-extrabold text-blue-600">42 mins</div>
                <div className="text-xs font-semibold text-slate-800">Emergency Callout Arrival</div>
                <div className="text-[11px] text-slate-500">Target was under 120 mins</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="text-2xl font-extrabold text-teal-600">4.94 / 5.0</div>
                <div className="text-xs font-semibold text-slate-800">Facility Manager Rating</div>
                <div className="text-[11px] text-slate-500">Based on 48 completed tasks</div>
              </div>
            </div>
          </div>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Consolidated Monthly Billing & GST Invoices</h2>
                <p className="text-xs text-slate-500">100% tax compliant invoices with direct worker wage declaration</p>
              </div>
              <button
                onClick={() => alert('Downloading consolidated GST summary report for Greenfield Apartment Association')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Tax Statement</span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-800">INV-2026-GF-03</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Paid</span>
                  </div>
                  <div className="font-semibold text-xs text-slate-900 mt-1">March 2026 Multi-Trade Sanitation & Plumbing Services</div>
                  <div className="text-[11px] text-slate-500">GSTIN: 29AABCU9603R1ZM • Paid via NEFT / RTGS on 05 Mar 2026</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900">₹72,000</div>
                    <div className="text-[11px] text-slate-500">Incl. 18% GST</div>
                  </div>
                  <button
                    onClick={() => alert('Downloading official GST Tax Invoice INV-2026-GF-03.pdf')}
                    className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New Request Modal */}
      {showNewRequestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">New Institutional Work Order</h3>
                <p className="text-xs text-slate-500">Deploy verified cooperative trade crew for Greenfield complex</p>
              </div>
              <button
                onClick={() => setShowNewRequestModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {newRequestSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-slate-900">Work Order Dispatched Successfully!</h4>
                <p className="text-xs text-slate-500">Cooperative supervisor notified. Crew scheduled for assignment.</p>
              </div>
            ) : (
              <form onSubmit={handleCreateRequest} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Service Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  >
                    <option value="Plumbing & Water Supply">Plumbing & Water Supply</option>
                    <option value="Electrical Utility">Electrical Utility & Substation</option>
                    <option value="Community Maintenance">Deep Sanitation & Common Areas</option>
                    <option value="Landscape & Greenery">Horticulture & Landscape</option>
                    <option value="Security & Facility Guard">Security Personnel Shift</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Work Title / Scope</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lift lobby DG backup testing & bulb overhaul"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Detailed Description & Unit Locations</label>
                  <textarea
                    rows={3}
                    placeholder="Specify exact block numbers, meter rooms, or contact security guard at gate #2..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Contract Type</label>
                    <select
                      value={newContractType}
                      onChange={(e) => setNewContractType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                    >
                      <option value="Bulk One-Time">Bulk One-Time</option>
                      <option value="Monthly Recurring">Monthly Recurring</option>
                      <option value="AMC Annual">AMC Annual</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Workers Required</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={newWorkersNeeded}
                      onChange={(e) => setNewWorkersNeeded(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-[11px] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Assigned workers are insured under cooperative group accident policy with statutory wage compliance.</span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewRequestModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer shadow-xs"
                  >
                    Submit Work Order
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
