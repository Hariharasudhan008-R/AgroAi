import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Edit3,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteCatalogItem,
  deleteFarmPlanAdmin,
  deleteInquiryAdmin,
  fetchAdminCatalog,
  fetchAllFarmersAdmin,
  fetchAllFarmPlansAdmin,
  fetchAllInquiriesAdmin,
  saveCatalogItem,
  saveGlobalAppSettings,
  seedDefaultCatalogToCloud,
  updateFarmerAdmin,
  updateFarmPlanStatusAdmin,
  updateInquiryStatusAdmin,
} from '../lib/adminService';
import { formatINR, INDIAN_STATES, SOIL_TYPES, WATER_SOURCES } from '../data/agriOptions';
import type {
  AgriOption,
  AppSettings,
  FarmPlanRecord,
  InquiryRecord,
  InquiryStatus,
  PlanStatus,
  PlanTier,
  RiskLevel,
  UserProfile,
} from '../types';

type AdminTab = 'catalog' | 'settings' | 'plans' | 'inquiries' | 'farmers';

interface AdminPanelViewProps {
  isAdmin: boolean;
  appSettings: AppSettings;
  onSettingsUpdated: (next: AppSettings) => void;
  onCatalogUpdated: () => Promise<void>;
  onToast: (msg: string) => void;
}

const EMPTY_CATALOG_ITEM: AgriOption = {
  id: '',
  name: '',
  type: 'crop',
  soils: ['Loamy Soil', 'Red Soil'],
  waters: ['Irrigated / Borewell', 'Drip / Micro-Irrigation'],
  states: ['Tamil Nadu', 'Karnataka'],
  baseInvestmentPerUnit: 35000,
  baseExpensePerUnit: 20000,
  baseRevenuePerUnit: 130000,
  risk: 'Low',
  sustainability: 4.5,
  payback: '6–8 Months',
  waterNeed: 'Moderate',
  highlight: '',
  active: true,
};

export function AdminPanelView({
  isAdmin,
  appSettings,
  onSettingsUpdated,
  onCatalogUpdated,
  onToast,
}: AdminPanelViewProps) {
  const [tab, setTab] = useState<AdminTab>('catalog');
  const [loading, setLoading] = useState(false);

  const [catalog, setCatalog] = useState<AgriOption[]>([]);
  const [plans, setPlans] = useState<FarmPlanRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [farmers, setFarmers] = useState<UserProfile[]>([]);

  const [editingItem, setEditingItem] = useState<AgriOption | null>(null);
  const [editingFarmer, setEditingFarmer] = useState<UserProfile | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<AppSettings>(appSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setSettingsDraft(appSettings);
  }, [appSettings]);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [c, p, i, f] = await Promise.all([
        fetchAdminCatalog(),
        fetchAllFarmPlansAdmin(),
        fetchAllInquiriesAdmin(),
        fetchAllFarmersAdmin(),
      ]);
      setCatalog(c);
      setPlans(p);
      setInquiries(i);
      setFarmers(f);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, onToast]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  if (!isAdmin) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
        <Shield className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Administrator access required</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Sign in with the verified administrator Google account to edit crop models, site settings, farmer tiers, and submitted requests.
        </p>
      </section>
    );
  }

  async function handleSeedDefaults() {
    setSeeding(true);
    try {
      await seedDefaultCatalogToCloud();
      await loadAllAdminData();
      await onCatalogUpdated();
      onToast('Synced all 14 default crop & venture models to Firestore.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to sync default catalog.');
    } finally {
      setSeeding(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveGlobalAppSettings(settingsDraft);
      onSettingsUpdated(settingsDraft);
      onToast('Site settings saved live to Firestore.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#15803D]">Admin Console · Verified RBAC</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            AgriProfit Admin Panel
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Edit profit simulator models, update live site announcements, manage farmer tiers, and review all bookings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAllAdminData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {tab === 'catalog' && (
            <>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeedDefaults()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                {seeding ? 'Syncing...' : 'Sync 14 Defaults'}
              </button>
              <button
                type="button"
                onClick={() => setEditingItem({ ...EMPTY_CATALOG_ITEM })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Crop / Venture
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs text-slate-500">Cloud Catalog Models</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">{catalog.length}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Registered Farmers</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">{farmers.length}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">All Farm Plans</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#15803D] mt-1">{plans.length}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">All Inquiries</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#B45309] mt-1">{inquiries.length}</p>
        </div>
      </div>

      {/* Admin tab selector */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {(
          [
            { id: 'catalog', label: 'Catalog Editor' },
            { id: 'settings', label: 'Site Settings' },
            { id: 'plans', label: `All Plans (${plans.length})` },
            { id: 'inquiries', label: `All Inquiries (${inquiries.length})` },
            { id: 'farmers', label: `Farmers (${farmers.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'catalog' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {catalog.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No custom catalog documents in Firestore yet. The simulator currently uses the 14 built-in defaults.
              </p>
              <button
                type="button"
                onClick={() => void handleSeedDefaults()}
                className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
              >
                Import 14 Default Models to Edit
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Crop / Venture</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4 text-right">Investment</th>
                    <th className="py-3 px-4 text-right">Expense</th>
                    <th className="py-3 px-4 text-right">Revenue</th>
                    <th className="py-3 px-4">Risk</th>
                    <th className="py-3 px-4">Active</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {catalog.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        <p className="font-mono text-[11px] text-slate-500">{item.id} · {item.payback}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 capitalize">{item.type}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">{formatINR(item.baseInvestmentPerUnit)}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#B45309]">{formatINR(item.baseExpensePerUnit)}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#15803D]">{formatINR(item.baseRevenuePerUnit)}</td>
                      <td className="py-3 px-4 text-xs">{item.risk}</td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span className={item.active !== false ? 'text-[#15803D]' : 'text-slate-400'}>
                          {item.active !== false ? 'Live' : 'Hidden'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                        <button
                          type="button"
                          onClick={() => setEditingItem({ ...item })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCatalogItem(item.id);
                            await loadAllAdminData();
                            await onCatalogUpdated();
                            onToast(`Removed "${item.name}" from catalog.`);
                          }}
                          className="inline-flex items-center p-1.5 rounded-md text-red-700 hover:bg-red-50"
                          aria-label="Delete catalog item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-3xl"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900">Global Site Settings</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes appear immediately on the landing banner, support footer, and default simulator state.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Hero Tagline</label>
              <input
                maxLength={120}
                value={settingsDraft.brandTagline}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, brandTagline: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#14532D]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Live Announcement Banner (optional)
              </label>
              <textarea
                rows={2}
                maxLength={240}
                value={settingsDraft.announcement}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, announcement: e.target.value })}
                placeholder="e.g., Kharif 2026 subsidy projections updated for Tamil Nadu & Karnataka."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Support Email</label>
              <input
                maxLength={120}
                value={settingsDraft.supportEmail}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Phone</label>
              <input
                maxLength={24}
                value={settingsDraft.contactPhone}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })}
                placeholder="+91 9876543210"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">WhatsApp Number</label>
              <input
                maxLength={24}
                value={settingsDraft.whatsappNumber}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                placeholder="919876543210"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Default State</label>
              <select
                value={settingsDraft.defaultState}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultState: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4" />
            {savingSettings ? 'Saving...' : 'Save Live Settings'}
          </button>
        </form>
      )}

      {tab === 'plans' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Farm &amp; Owner</th>
                  <th className="py-3 px-4">Crop / Venture</th>
                  <th className="py-3 px-4 text-right">Net Profit</th>
                  <th className="py-3 px-4">Status (Override)</th>
                  <th className="py-3 px-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {plans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">No farmer plans saved yet.</td>
                  </tr>
                ) : (
                  plans.map((p) => (
                    <tr key={`${p.ownerId}-${p.id}`} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{p.farmName}</p>
                        <p className="font-mono text-[11px] text-slate-500">UID: {p.ownerId.slice(0, 12)}… · {p.state}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-800">{p.cropName}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#15803D]">
                        {formatINR(p.netProfit)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={p.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as PlanStatus;
                            await updateFarmPlanStatusAdmin(p.ownerId, p.id, nextStatus);
                            setPlans((prev) => prev.map((x) => (x.id === p.id && x.ownerId === p.ownerId ? { ...x, status: nextStatus } : x)));
                            onToast(`Updated plan status to ${nextStatus}.`);
                          }}
                          className="h-8 px-2.5 rounded-md border border-slate-300 text-xs bg-white"
                        >
                          <option value="Planned">Planned</option>
                          <option value="Active">Active</option>
                          <option value="Harvested">Harvested</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteFarmPlanAdmin(p.ownerId, p.id);
                            setPlans((prev) => prev.filter((x) => !(x.id === p.id && x.ownerId === p.ownerId)));
                            onToast('Deleted plan record.');
                          }}
                          className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                          aria-label="Delete farm plan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Type &amp; Contact</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Status (Override)</th>
                  <th className="py-3 px-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">No inquiries submitted yet.</td>
                  </tr>
                ) : (
                  inquiries.map((inq) => (
                    <tr key={`${inq.ownerId}-${inq.id}`} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{inq.name}</p>
                        <p className="text-xs text-slate-500">{inq.type} · <span className="font-mono">{inq.phone}</span></p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{inq.location}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">{inq.details}</td>
                      <td className="py-3 px-4">
                        <select
                          value={inq.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as InquiryStatus;
                            await updateInquiryStatusAdmin(inq.ownerId, inq.id, nextStatus);
                            setInquiries((prev) =>
                              prev.map((x) => (x.id === inq.id && x.ownerId === inq.ownerId ? { ...x, status: nextStatus } : x)),
                            );
                            onToast(`Updated inquiry status to ${nextStatus}.`);
                          }}
                          className="h-8 px-2.5 rounded-md border border-slate-300 text-xs bg-white"
                        >
                          <option value="New">New</option>
                          <option value="Scheduled">Scheduled</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteInquiryAdmin(inq.ownerId, inq.id);
                            setInquiries((prev) => prev.filter((x) => !(x.id === inq.id && x.ownerId === inq.ownerId)));
                            onToast('Deleted inquiry record.');
                          }}
                          className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                          aria-label="Delete inquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'farmers' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Farmer</th>
                  <th className="py-3 px-4">Email / Phone</th>
                  <th className="py-3 px-4">State &amp; Land</th>
                  <th className="py-3 px-4">Plan Tier</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {farmers.map((f) => (
                  <tr key={f.uid} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{f.displayName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{f.authProvider}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      <p>{f.email || '—'}</p>
                      <p className="font-mono text-slate-500">{f.phone || '—'}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{f.state} · {f.acres} ac</td>
                    <td className="py-3 px-4 text-xs font-semibold text-[#14532D]">{f.planTier}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setEditingFarmer(f)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Catalog Edit Modal */}
      {editingItem && (
        <CatalogEditorModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={async (next) => {
            await saveCatalogItem(next);
            setEditingItem(null);
            await loadAllAdminData();
            await onCatalogUpdated();
            onToast(`Saved "${next.name}" to live catalog.`);
          }}
        />
      )}

      {/* Farmer Edit Modal */}
      {editingFarmer && (
        <FarmerEditorModal
          farmer={editingFarmer}
          onClose={() => setEditingFarmer(null)}
          onSave={async (updates) => {
            await updateFarmerAdmin(editingFarmer.uid, updates);
            setEditingFarmer(null);
            await loadAllAdminData();
            onToast(`Updated ${updates.displayName}'s tier & profile.`);
          }}
        />
      )}
    </section>
  );
}

function CatalogEditorModal({
  item,
  onClose,
  onSave,
}: {
  item: AgriOption;
  onClose: () => void;
  onSave: (next: AgriOption) => Promise<void>;
}) {
  const [form, setForm] = useState<AgriOption>(item);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.id.trim() || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
      await onSave({ ...form, id: slug });
    } finally {
      setSaving(false);
    }
  }

  function toggleValue(list: string[], value: string): string[] {
    if (list.includes(value)) {
      return list.length > 1 ? list.filter((x) => x !== value) : list;
    }
    return [...list, value];
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl my-8 overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {item.id ? 'Edit Crop / Venture Model' : 'New Crop / Venture Model'}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catalog ID (slug)</label>
              <input
                required
                disabled={Boolean(item.id)}
                maxLength={50}
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value.replace(/[^a-zA-Z0-9_-]/g, '_') })}
                placeholder="turmeric_erode"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'crop' | 'venture' })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="crop">Crop</option>
                <option value="venture">Agri-Venture</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Base Investment / Unit (₹)</label>
              <input
                type="number"
                required
                min={0}
                value={form.baseInvestmentPerUnit}
                onChange={(e) => setForm({ ...form, baseInvestmentPerUnit: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Base Expense / Unit (₹)</label>
              <input
                type="number"
                required
                min={0}
                value={form.baseExpensePerUnit}
                onChange={(e) => setForm({ ...form, baseExpensePerUnit: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Base Revenue / Unit (₹)</label>
              <input
                type="number"
                required
                min={0}
                value={form.baseRevenuePerUnit}
                onChange={(e) => setForm({ ...form, baseRevenuePerUnit: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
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
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payback Period</label>
              <input
                required
                maxLength={40}
                value={form.payback}
                onChange={(e) => setForm({ ...form, payback: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Water Requirement</label>
              <input
                required
                maxLength={40}
                value={form.waterNeed}
                onChange={(e) => setForm({ ...form, waterNeed: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sustainability (1–5)</label>
              <input
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={form.sustainability}
                onChange={(e) => setForm({ ...form, sustainability: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <label className="flex items-center gap-2 pt-5 text-sm font-medium text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active !== false}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-[#14532D] w-4 h-4"
              />
              Visible in Profit Simulator
            </label>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Highlight Summary</label>
              <textarea
                required
                rows={2}
                maxLength={240}
                value={form.highlight}
                onChange={(e) => setForm({ ...form, highlight: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Suitable Soils</p>
            <div className="flex flex-wrap gap-1.5">
              {SOIL_TYPES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm({ ...form, soils: toggleValue(form.soils, s) })}
                  className={`px-2.5 py-1 rounded-md text-xs border ${
                    form.soils.includes(s) ? 'bg-[#14532D] text-white border-[#14532D]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Water Compatibility</p>
            <div className="flex flex-wrap gap-1.5">
              {WATER_SOURCES.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setForm({ ...form, waters: toggleValue(form.waters, w) })}
                  className={`px-2.5 py-1 rounded-md text-xs border ${
                    form.waters.includes(w) ? 'bg-[#14532D] text-white border-[#14532D]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Top States</p>
            <div className="flex flex-wrap gap-1.5">
              {INDIAN_STATES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setForm({ ...form, states: toggleValue(form.states, st) })}
                  className={`px-2.5 py-1 rounded-md text-xs border ${
                    form.states.includes(st) ? 'bg-[#14532D] text-white border-[#14532D]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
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
            {saving ? 'Saving...' : 'Save Model'}
          </button>
        </div>
      </form>
    </div>
  );
}

function FarmerEditorModal({
  farmer,
  onClose,
  onSave,
}: {
  farmer: UserProfile;
  onClose: () => void;
  onSave: (updates: { displayName: string; phone: string; state: string; acres: number; planTier: PlanTier }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    displayName: farmer.displayName,
    phone: farmer.phone,
    state: farmer.state,
    acres: farmer.acres,
    planTier: farmer.planTier,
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
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Edit Farmer Account</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
            <input
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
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
                min={0.1}
                step={0.5}
                value={form.acres}
                onChange={(e) => setForm({ ...form, acres: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subscription Tier</label>
            <select
              value={form.planTier}
              onChange={(e) => setForm({ ...form, planTier: e.target.value as PlanTier })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Free Starter">Free Starter</option>
              <option value="Smart Farmer Pro">Smart Farmer Pro</option>
              <option value="FPO Enterprise">FPO Enterprise</option>
            </select>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
