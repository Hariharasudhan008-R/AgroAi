import { useMemo, useState } from 'react';
import { Download, Edit3, FileJson, Lock, Plus, Search, Trash2, X } from 'lucide-react';
import { isValidTimestampDisplay } from '../constants/validation';
import { formatINR, INDIAN_STATES, SOIL_TYPES, WATER_SOURCES } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import type {
  ActivityLogRecord,
  FarmPlanRecord,
  InquiryRecord,
  InquiryStatus,
  PlanStatus,
  RiskLevel,
} from '../types';
import { LiquidSelect } from './LiquidSelect';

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
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<DbTab>('farm_plans');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingPlan, setEditingPlan] = useState<FarmPlanRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'plan' | 'inquiry';
    id: string;
    label: string;
  } | null>(null);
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
      JSON.stringify(
        { exportedAt: new Date().toISOString(), farmPlans, inquiries, activityLogs },
        null,
        2,
      ),
      'application/json',
    );
  }

  function handleExportCSV() {
    const csvCell = (val: unknown): string => {
      const raw = String(val ?? '');
      const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Farm Name',
      'State',
      'Acres',
      'Crop',
      'Investment',
      'Expenses',
      'Net Profit',
      'ROI %',
      'Risk',
      'Status',
    ];
    const rows = farmPlans.map((p) => [
      csvCell(p.farmName),
      csvCell(p.state),
      Number(p.acres) || 0,
      csvCell(p.cropName),
      Number(p.investment) || 0,
      Number(p.expenses) || 0,
      Number(p.netProfit) || 0,
      Number(p.roi) || 0,
      csvCell(p.risk),
      csvCell(p.status),
    ]);
    downloadFile(
      'agriprofit-farm-plans.csv',
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n'),
      'text/csv;charset=utf-8',
    );
  }

  if (!signedIn) {
    return (
      <section className="glass-panel space-y-4 rounded-2xl p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]">
          <Lock className="h-5 w-5" />
        </div>
        <div className="mx-auto max-w-md space-y-1.5">
          <h2 className="font-display text-xl font-bold text-[#13261B] dark:text-white">
            Your private cloud farm database
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Sign in with Google or your mobile number to save, edit, export, and track your farm profit plans securely in Firebase Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuth}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#0C1410] dark:hover:bg-[#5ce0b0]"
        >
          {t.signIn}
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#13261B] dark:text-white md:text-3xl">
            {t.dbTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.dbSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE3D8] bg-white px-3.5 py-2 text-xs font-semibold text-[#13261B] transition hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#131F19] dark:text-white dark:hover:bg-[#192921]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE3D8] bg-white px-3.5 py-2 text-xs font-semibold text-[#13261B] transition hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#131F19] dark:text-white dark:hover:bg-[#192921]"
          >
            <FileJson className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onNavigatePlanner}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#0C1410] dark:hover:bg-[#5ce0b0]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Plan
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="glass-panel grid grid-cols-2 gap-4 rounded-2xl p-5 lg:grid-cols-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.kpiSavedPlans}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#13261B] dark:text-white">
            {farmPlans.length}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.kpiPortfolioProfit}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
            {vaultLocked ? 'Locked' : formatINR(totalProfit)}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Consultation Requests
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#13261B] dark:text-white">
            {inquiries.length}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Audit Events
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#13261B] dark:text-white">
            {activityLogs.length}
          </p>
        </div>
      </div>

      {/* Console Container */}
      <div className="overflow-hidden glass-panel rounded-2xl">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDE3D8] p-4 dark:border-[#24382E] sm:p-5 lg:flex-row lg:items-center">
          <div className="inline-flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-lg bg-[#F5F6F2] p-1 dark:bg-[#192921]">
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
                className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-[#13261B] shadow-xs dark:bg-[#0C1410] dark:text-white'
                    : 'text-slate-600 hover:text-[#13261B] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search records..."
                className="h-9 w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] pl-8 pr-3 text-xs text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              />
            </div>

            <LiquidSelect
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter records"
              className="h-9 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-xs font-medium text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white"
            >
              {filterChoices.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? 'All statuses' : opt}
                </option>
              ))}
            </LiquidSelect>

            <button
              type="button"
              onClick={() => setClearConfirm(true)}
              className="h-9 cursor-pointer whitespace-nowrap rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/15"
            >
              Clear Tab
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-8">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-[#192921]"
                />
              ))}
            </div>
          ) : activeTab === 'farm_plans' ? (
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DDE3D8] bg-[#F5F6F2] text-xs font-semibold text-slate-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300">
                  <th className="px-4 py-3">Farm &amp; Region</th>
                  <th className="px-4 py-3">Crop / Venture</th>
                  <th className="px-4 py-3 text-right">Budget</th>
                  <th className="px-4 py-3 text-right">{t.netProfit}</th>
                  <th className="px-4 py-3 text-right">ROI</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3D8]/70 text-sm dark:divide-[#24382E]/80">
                {filteredPlans.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-slate-500 dark:text-slate-400"
                    >
                      No saved farm plans yet. Run the Profit Simulator and click{' '}
                      <strong>{t.savePlan}</strong> to store one here.
                    </td>
                  </tr>
                ) : (
                  filteredPlans.map((plan) => {
                    const locked = plan.status === 'Harvested';
                    return (
                      <tr
                        key={plan.id}
                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#192921]/50"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#13261B] dark:text-white">
                            {plan.farmName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {plan.state} · {plan.acres} ac · {plan.soil}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                          {plan.cropName}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                          {vaultLocked ? '—' : formatINR(plan.budget)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                          {vaultLocked ? '—' : formatINR(plan.netProfit)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-[#E8A838]">
                          {vaultLocked ? '—' : `${plan.roi}%`}
                        </td>
                        <td className="px-4 py-3">
                          {locked ? (
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              Harvested (Locked)
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void onCyclePlanStatus(plan)}
                              title={`Click to mark as ${nextPlanStatus(plan.status)}`}
                              className={`cursor-pointer text-xs font-semibold underline-offset-2 hover:underline ${
                                plan.status === 'Active'
                                  ? 'text-emerald-700 dark:text-[#34D399]'
                                  : 'text-amber-700 dark:text-[#E8A838]'
                              }`}
                            >
                              {plan.status} →
                            </button>
                          )}
                        </td>
                        <td className="space-x-1 whitespace-nowrap px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={locked}
                            onClick={() => setEditingPlan(plan)}
                            aria-label="Edit plan"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DDE3D8] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#24382E] dark:text-slate-200 dark:hover:bg-[#192921]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ kind: 'plan', id: plan.id, label: plan.cropName })
                            }
                            aria-label="Delete plan"
                            className="inline-flex cursor-pointer items-center rounded-md p-1.5 text-rose-700 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : activeTab === 'inquiries' ? (
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DDE3D8] bg-[#F5F6F2] text-xs font-semibold text-slate-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300">
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3D8]/70 text-sm dark:divide-[#24382E]/80">
                {filteredInquiries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-slate-500 dark:text-slate-400"
                    >
                      No bookings or consultation requests submitted yet. Visit Account to book a walkthrough.
                    </td>
                  </tr>
                ) : (
                  filteredInquiries.map((inq) => {
                    const locked = inq.status === 'Completed';
                    return (
                      <tr
                        key={inq.id}
                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#192921]/50"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-[#13261B] dark:text-slate-200">
                          {inq.type}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#13261B] dark:text-white">{inq.name}</p>
                          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {inq.phone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                          {inq.location}
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                          {inq.details}
                        </td>
                        <td className="px-4 py-3">
                          {locked ? (
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              Completed (Locked)
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void onCycleInquiryStatus(inq)}
                              title={`Click to mark as ${nextInquiryStatus(inq.status)}`}
                              className="cursor-pointer text-xs font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-[#34D399]"
                            >
                              {inq.status} →
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ kind: 'inquiry', id: inq.id, label: inq.name })
                            }
                            aria-label="Delete inquiry"
                            className="inline-flex cursor-pointer items-center rounded-md p-1.5 text-rose-700 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DDE3D8] bg-[#F5F6F2] text-xs font-semibold text-slate-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300">
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3D8]/70 text-sm dark:divide-[#24382E]/80">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-12 text-center text-slate-500 dark:text-slate-400"
                    >
                      No audit events recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#192921]/50"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#13261B] dark:text-white">
                        {log.eventType}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {log.severity}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        {log.details}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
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

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel-strong w-full max-w-sm space-y-4 rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
              Delete record?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Remove <strong>{deleteTarget.label}</strong> permanently from Firestore? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-lg border border-[#DDE3D8] px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#24382E] dark:text-slate-200 dark:hover:bg-[#192921]"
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
                className="cursor-pointer rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {clearConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel-strong w-full max-w-sm space-y-4 rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
              Clear all {activeTab.replace('_', ' ')}?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              This will permanently remove your saved records in this tab from Firebase Firestore.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setClearConfirm(false)}
                className="cursor-pointer rounded-lg border border-[#DDE3D8] px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#24382E] dark:text-slate-200 dark:hover:bg-[#192921]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setClearConfirm(false);
                  await onClearTable(activeTab);
                }}
                className="cursor-pointer rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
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

  const inputCls =
    'h-10 w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-sm text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="glass-panel-strong w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#DDE3D8] px-6 py-4 dark:border-[#24382E]">
          <h3 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
            Edit Farm Plan
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#192921]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Farm Name
            </label>
            <input
              required
              value={form.farmName}
              onChange={(e) => setForm({ ...form, farmName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Crop / Venture
            </label>
            <input
              required
              value={form.cropName}
              onChange={(e) => setForm({ ...form, cropName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              State
            </label>
            <LiquidSelect
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className={inputCls}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </LiquidSelect>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Acres
            </label>
            <input
              type="number"
              min={0.5}
              max={100}
              step={0.5}
              value={form.acres}
              onChange={(e) => setForm({ ...form, acres: Number(e.target.value) })}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Soil
            </label>
            <LiquidSelect
              value={form.soil}
              onChange={(e) => setForm({ ...form, soil: e.target.value })}
              className={inputCls}
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </LiquidSelect>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Water Source
            </label>
            <LiquidSelect
              value={form.water}
              onChange={(e) => setForm({ ...form, water: e.target.value })}
              className={inputCls}
            >
              {WATER_SOURCES.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </LiquidSelect>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </label>
            <LiquidSelect
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as PlanStatus })}
              className={inputCls}
            >
              <option value="Planned">Planned</option>
              <option value="Active">Active</option>
              <option value="Harvested">Harvested (Locks Plan)</option>
            </LiquidSelect>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Risk Level
            </label>
            <LiquidSelect
              value={form.risk}
              onChange={(e) => setForm({ ...form, risk: e.target.value as RiskLevel })}
              className={inputCls}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </LiquidSelect>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#DDE3D8] px-6 py-4 dark:border-[#24382E]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#DDE3D8] px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#24382E] dark:text-slate-200 dark:hover:bg-[#192921]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#0C1410]"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
