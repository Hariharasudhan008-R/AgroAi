import { useMemo, useState } from 'react';
import { Download, FileJson, Lock, Plus, Search, Trash2, Edit3, X } from 'lucide-react';
import { formatINR, INDIAN_STATES, SOIL_TYPES, WATER_SOURCES } from '../data/agriOptions';
import { isValidTimestampDisplay } from '../constants/validation';
import type {
  ActivityLogRecord,
  FarmPlanRecord,
  InquiryRecord,
  InquiryStatus,
  PlanStatus,
  RiskLevel,
} from '../types';

type DbTab = 'farm_plans' | 'inquiries' | 'activity_logs';

interface DatabaseViewProps {
  signedIn: boolean;
  loading: boolean;
  farmPlans: FarmPlanRecord[];
  inquiries: InquiryRecord[];
  activityLogs: ActivityLogRecord[];
  vaultLocked: boolean;
  onOpenAuth: () => void;
  onNavigatePlanner: () => void;
  onCyclePlanStatus: (plan: FarmPlanRecord) => Promise<void>;
  onUpdatePlan: (plan: FarmPlanRecord, patch: Partial<FarmPlanRecord>) => Promise<void>;
  onDeletePlan: (plan: FarmPlanRecord) => Promise<void>;
  onCycleInquiryStatus: (inq: InquiryRecord) => Promise<void>;
  onDeleteInquiry: (inq: InquiryRecord) => Promise<void>;
  onClearTable: (tab: DbTab) => Promise<void>;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function nextPlanStatus(current: PlanStatus): PlanStatus {
  if (current === 'Planned') return 'Active';
  if (current === 'Active') return 'Harvested';
  return 'Harvested';
}

function nextInquiryStatus(current: InquiryStatus): InquiryStatus {
  if (current === 'New') return 'Scheduled';
  if (current === 'Scheduled') return 'Completed';
  return 'Completed';
}

export function DatabaseView({
  signedIn,
  loading,
  farmPlans,
  inquiries,
  activityLogs,
  vaultLocked,
  onOpenAuth,
  onNavigatePlanner,
  onCyclePlanStatus,
  onUpdatePlan,
  onDeletePlan,
  onCycleInquiryStatus,
  onDeleteInquiry,
  onClearTable,
}: DatabaseViewProps) {
  const [activeTab, setActiveTab] = useState<DbTab>('farm_plans');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingPlan, setEditingPlan] = useState<FarmPlanRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'plan' | 'inquiry'; id: string; label: string } | null>(null);
  const [clearConfirm, setClearConfirm] = useState(false);

  const totalProfit = useMemo(
    () => farmPlans.reduce((sum, p) => sum + (Number(p.netProfit) || 0), 0),
    [farmPlans],
  );

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return farmPlans.filter((p) => {
      if (filterStatus !== 'all' && p.status !== filterStatus) return false;
      if (!q) return true;
      return `${p.farmName} ${p.cropName} ${p.state} ${p.soil}`.toLowerCase().includes(q);
    });
  }, [farmPlans, searchQuery, filterStatus]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (filterStatus !== 'all' && i.status !== filterStatus) return false;
      if (!q) return true;
      return `${i.name} ${i.location} ${i.type} ${i.details}`.toLowerCase().includes(q);
    });
  }, [inquiries, searchQuery, filterStatus]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activityLogs.filter((l) => {
      if (filterStatus !== 'all' && l.severity !== filterStatus) return false;
      if (!q) return true;
      return `${l.eventType} ${l.details} ${l.severity}`.toLowerCase().includes(q);
    });
  }, [activityLogs, searchQuery, filterStatus]);

  function handleExportJSON() {
    downloadFile(
      'agriprofit-cloud-backup.json',
      JSON.stringify({ exportedAt: new Date().toISOString(), farmPlans, inquiries, activityLogs }, null, 2),
      'application/json',
    );
  }

  function handleExportCSV() {
    const headers = ['Farm Name', 'State', 'Acres', 'Crop', 'Investment', 'Expenses', 'Net Profit', 'ROI %', 'Risk', 'Status'];
    const rows = farmPlans.map((p) => [
      `"${p.farmName.replace(/"/g, '""')}"`,
      p.state,
      p.acres,
      `"${p.cropName.replace(/"/g, '""')}"`,
      p.investment,
      p.expenses,
      p.netProfit,
      p.roi,
      p.risk,
      p.status,
    ]);
    downloadFile('agriprofit-farm-plans.csv', [headers.join(','), ...rows.map((r) => r.join(','))].join('\n'), 'text/csv');
  }

  if (!signedIn) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-lg bg-emerald-50 text-[#14532D] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900">Your private cloud farm database</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Sign in with Google or your mobile number to save, edit, export, and track your farm profit plans securely in Firebase Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuth}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
        >
          Sign in to access saved plans
        </button>
      </section>
    );
  }

  const filterChoices =
    activeTab === 'farm_plans'
      ? ['all', 'Planned', 'Active', 'Harvested']
      : activeTab === 'inquiries'
        ? ['all', 'New', 'Scheduled', 'Completed']
        : ['all', 'Info', 'Warning', 'Blocked'];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Cloud Workspace · Firebase Firestore</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">My Farm Database</h2>
          <p className="text-sm text-slate-600 mt-1">
            Private records isolated strictly to your signed-in account. Harvested plans and completed inquiries lock automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onNavigatePlanner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New Plan
          </button>
        </div>
      </div>

      {/* Clean KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs text-slate-500">Saved Farm Plans</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">{farmPlans.length}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Projected Net Profit</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#15803D] mt-1">
            {vaultLocked ? 'Locked' : formatINR(totalProfit)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Consultation Requests</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">{inquiries.length}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Audit Events</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">{activityLogs.length}</p>
        </div>
      </div>

      {/* Console container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full">
            {(
              [
                { id: 'farm_plans', label: `Farm Plans (${farmPlans.length})` },
                { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
                { id: 'activity_logs', label: `Audit Logs (${activityLogs.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setFilterStatus('all');
                  setSearchQuery('');
                }}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search records..."
                className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-xs text-slate-900 focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter records"
              className="h-9 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-xs font-medium text-slate-800 focus:outline-none focus:border-[#14532D]"
            >
              {filterChoices.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? 'All statuses' : opt}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setClearConfirm(true)}
              className="h-9 px-3 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium transition-colors whitespace-nowrap"
            >
              Clear Tab
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : activeTab === 'farm_plans' ? (
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Farm &amp; Region</th>
                  <th className="py-3 px-4">Crop / Venture</th>
                  <th className="py-3 px-4 text-right">Budget</th>
                  <th className="py-3 px-4 text-right">Net Profit</th>
                  <th className="py-3 px-4 text-right">ROI</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredPlans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-4 text-center text-slate-500">
                      No saved farm plans yet. Run the profit simulator and click <strong>Save Plan</strong> to store one here.
                    </td>
                  </tr>
                ) : (
                  filteredPlans.map((plan) => {
                    const locked = plan.status === 'Harvested';
                    return (
                      <tr key={plan.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">{plan.farmName}</p>
                          <p className="text-xs text-slate-500">
                            {plan.state} · {plan.acres} ac · {plan.soil}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-slate-800 font-medium">{plan.cropName}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                          {vaultLocked ? '—' : formatINR(plan.budget)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#15803D]">
                          {vaultLocked ? '—' : formatINR(plan.netProfit)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-slate-800">
                          {vaultLocked ? '—' : `${plan.roi}%`}
                        </td>
                        <td className="py-3 px-4">
                          {locked ? (
                            <span className="text-xs font-semibold text-slate-500">Harvested (Locked)</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void onCyclePlanStatus(plan)}
                              title={`Click to mark as ${nextPlanStatus(plan.status)}`}
                              className={`text-xs font-semibold hover:underline underline-offset-2 ${
                                plan.status === 'Active' ? 'text-[#15803D]' : 'text-[#B45309]'
                              }`}
                            >
                              {plan.status} →
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            disabled={locked}
                            onClick={() => setEditingPlan(plan)}
                            aria-label="Edit plan"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ kind: 'plan', id: plan.id, label: plan.cropName })}
                            aria-label="Delete plan"
                            className="inline-flex items-center p-1.5 rounded-md text-red-700 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : activeTab === 'inquiries' ? (
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredInquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                      No bookings or consultation requests submitted yet. Visit Account to book a walkthrough.
                    </td>
                  </tr>
                ) : (
                  filteredInquiries.map((inq) => {
                    const locked = inq.status === 'Completed';
                    return (
                      <tr key={inq.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 text-xs font-semibold text-slate-800 whitespace-nowrap">{inq.type}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">{inq.name}</p>
                          <p className="font-mono text-xs text-slate-500">{inq.phone}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">{inq.location}</td>
                        <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">{inq.details}</td>
                        <td className="py-3 px-4">
                          {locked ? (
                            <span className="text-xs font-semibold text-slate-500">Completed (Locked)</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void onCycleInquiryStatus(inq)}
                              title={`Click to mark as ${nextInquiryStatus(inq.status)}`}
                              className="text-xs font-semibold text-[#14532D] hover:underline underline-offset-2"
                            >
                              {inq.status} →
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ kind: 'inquiry', id: inq.id, label: inq.name })}
                            aria-label="Delete inquiry"
                            className="inline-flex items-center p-1.5 rounded-md text-red-700 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 px-4 text-center text-slate-500">
                      No audit events recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">{log.eventType}</td>
                      <td className="py-3 px-4 text-xs font-medium text-slate-700">{log.severity}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{log.details}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {isValidTimestampDisplay(log.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Edit Farm Plan Modal */}
      {editingPlan && (
        <EditPlanModal
          plan={editingPlan}
          onClose={() => setEditingPlan(null)}
          onSave={async (patch) => {
            await onUpdatePlan(editingPlan, patch);
            setEditingPlan(null);
          }}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
          <div className="max-w-sm w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Delete record?</h3>
            <p className="text-sm text-slate-600">
              Remove <strong>{deleteTarget.label}</strong> permanently from Firestore? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = deleteTarget;
                  setDeleteTarget(null);
                  if (target.kind === 'plan') {
                    const p = farmPlans.find((x) => x.id === target.id);
                    if (p) await onDeletePlan(p);
                  } else {
                    const i = inquiries.find((x) => x.id === target.id);
                    if (i) await onDeleteInquiry(i);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear tab confirmation modal */}
      {clearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
          <div className="max-w-sm w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Clear all {activeTab.replace('_', ' ')}?</h3>
            <p className="text-sm text-slate-600">
              This will permanently remove your saved records in this tab from Firebase Firestore.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setClearConfirm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setClearConfirm(false);
                  await onClearTable(activeTab);
                }}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function EditPlanModal({
  plan,
  onClose,
  onSave,
}: {
  plan: FarmPlanRecord;
  onClose: () => void;
  onSave: (patch: Partial<FarmPlanRecord>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    farmName: plan.farmName,
    state: plan.state,
    acres: plan.acres,
    soil: plan.soil,
    water: plan.water,
    budget: plan.budget,
    cropName: plan.cropName,
    netProfit: plan.netProfit,
    roi: plan.roi,
    risk: plan.risk as RiskLevel,
    status: plan.status as PlanStatus,
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Edit Farm Plan</h3>
          <button type="button" onClick={onClose} aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Farm Name</label>
            <input
              required
              value={form.farmName}
              onChange={(e) => setForm({ ...form, farmName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#14532D]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Crop / Venture</label>
            <input
              required
              value={form.cropName}
              onChange={(e) => setForm({ ...form, cropName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#14532D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
            <select
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Acres</label>
            <input
              type="number"
              min={0.5}
              max={100}
              step={0.5}
              value={form.acres}
              onChange={(e) => setForm({ ...form, acres: Number(e.target.value) })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Soil</label>
            <select
              value={form.soil}
              onChange={(e) => setForm({ ...form, soil: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Water Source</label>
            <select
              value={form.water}
              onChange={(e) => setForm({ ...form, water: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {WATER_SOURCES.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as PlanStatus })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Planned">Planned</option>
              <option value="Active">Active</option>
              <option value="Harvested">Harvested (Locks Plan)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Risk Level</label>
            <select
              value={form.risk}
              onChange={(e) => setForm({ ...form, risk: e.target.value as RiskLevel })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
