import { useCallback, useEffect, useState } from 'react';
import { Lock, Menu, Shield, User as UserIcon, X } from 'lucide-react';
import { useFirebaseAuth } from './lib/authContext';
import {
  clearUserSubcollection,
  createFarmPlan,
  createInquiry,
  deleteFarmPlan,
  deleteInquiry,
  fetchUserActivityLogs,
  fetchUserFarmPlans,
  fetchUserInquiries,
  updateFarmPlan,
  updateInquiryStatus,
} from './lib/firestoreService';
import {
  DEFAULT_APP_SETTINGS,
  fetchActiveCatalog,
  fetchGlobalAppSettings,
} from './lib/adminService';
import { AGRI_OPTIONS, DEFAULT_PLANNER_INPUTS, sha256Hex } from './data/agriOptions';
import { HeroLanding } from './components/HeroLanding';
import { PlannerView } from './components/PlannerView';
import { DatabaseView } from './components/DatabaseView';
import { SourcesView } from './components/SourcesView';
import { AccountView } from './components/AccountView';
import { AdminPanelView } from './components/AdminPanelView';
import { AuthModal } from './components/AuthModal';
import { AskAIWidget } from './components/AskAIWidget';
import type {
  ActivityLogRecord,
  AgriOption,
  AppSection,
  AppSettings,
  CropRecommendation,
  FarmPlanRecord,
  InquiryRecord,
  InquiryType,
  PlannerInputs,
} from './types';

export default function App() {
  const { authReady, user, profile, isAdmin, openAuthModal } = useFirebaseAuth();

  const [activeSection, setActiveSection] = useState<AppSection>('planner');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [catalog, setCatalog] = useState<AgriOption[]>(AGRI_OPTIONS);
  const [appSettings, setAppSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [plannerInputs, setPlannerInputs] = useState<PlannerInputs>(DEFAULT_PLANNER_INPUTS);

  const [farmPlans, setFarmPlans] = useState<FarmPlanRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [savingCropId, setSavingCropId] = useState<string | null>(null);

  const [vaultLocked, setVaultLocked] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  const loadCatalogAndSettings = useCallback(async () => {
    const [activeCatalog, globalSettings] = await Promise.all([
      fetchActiveCatalog(),
      fetchGlobalAppSettings(),
    ]);
    setCatalog(activeCatalog);
    setAppSettings(globalSettings);
  }, []);

  useEffect(() => {
    void loadCatalogAndSettings();
  }, [loadCatalogAndSettings]);

  const refreshUserRecords = useCallback(async (uid: string) => {
    setDataLoading(true);
    try {
      const [plans, inqs, logs] = await Promise.all([
        fetchUserFarmPlans(uid),
        fetchUserInquiries(uid),
        fetchUserActivityLogs(uid),
      ]);
      setFarmPlans(plans);
      setInquiries(inqs);
      setActivityLogs(logs);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load cloud records.');
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authReady) return;
    if (user) {
      void refreshUserRecords(user.uid);
    } else {
      setFarmPlans([]);
      setInquiries([]);
      setActivityLogs([]);
      setVaultLocked(false);
    }
  }, [authReady, user, refreshUserRecords]);

  useEffect(() => {
    if (profile?.vaultPinHash) {
      setVaultLocked(false);
    }
  }, [profile?.vaultPinHash]);

  async function handleSavePlan(rec: CropRecommendation) {
    if (!user) {
      openAuthModal('google');
      showToast('Sign in with Google or Phone OTP to save your farm plan.');
      return;
    }
    setSavingCropId(rec.id);
    try {
      const prefix = profile?.displayName || plannerInputs.state;
      await createFarmPlan(user.uid, {
        farmName: `${prefix} · ${plannerInputs.acres} ac`,
        state: plannerInputs.state,
        acres: plannerInputs.acres,
        soil: plannerInputs.soil,
        water: plannerInputs.water,
        budget: plannerInputs.budget,
        cropId: rec.id,
        cropName: rec.name,
        investment: rec.investment,
        expenses: rec.expenses,
        revenue: rec.revenue,
        netProfit: rec.netProfit,
        roi: rec.roi,
        risk: rec.risk,
      });
      await refreshUserRecords(user.uid);
      showToast(`Saved "${rec.name}" to your cloud database.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save plan.');
    } finally {
      setSavingCropId(null);
    }
  }

  async function handleCyclePlanStatus(plan: FarmPlanRecord) {
    if (!user || plan.status === 'Harvested') return;
    const next = plan.status === 'Planned' ? 'Active' : 'Harvested';
    await updateFarmPlan(user.uid, plan.id, { status: next });
    await refreshUserRecords(user.uid);
    showToast(`Plan status updated to ${next}.`);
  }

  async function handleUpdatePlan(plan: FarmPlanRecord, patch: Partial<FarmPlanRecord>) {
    if (!user || plan.status === 'Harvested') return;
    await updateFarmPlan(user.uid, plan.id, patch);
    await refreshUserRecords(user.uid);
    showToast('Farm plan updated in Firestore.');
  }

  async function handleDeletePlan(plan: FarmPlanRecord) {
    if (!user) return;
    await deleteFarmPlan(user.uid, plan.id, plan.cropName);
    await refreshUserRecords(user.uid);
    showToast('Farm plan deleted.');
  }

  async function handleCycleInquiryStatus(inq: InquiryRecord) {
    if (!user || inq.status === 'Completed') return;
    const next = inq.status === 'New' ? 'Scheduled' : 'Completed';
    await updateInquiryStatus(user.uid, inq.id, next);
    await refreshUserRecords(user.uid);
    showToast(`Inquiry updated to ${next}.`);
  }

  async function handleDeleteInquiry(inq: InquiryRecord) {
    if (!user) return;
    await deleteInquiry(user.uid, inq.id);
    await refreshUserRecords(user.uid);
    showToast('Inquiry deleted.');
  }

  async function handleClearTable(tab: 'farm_plans' | 'inquiries' | 'activity_logs') {
    if (!user) return;
    await clearUserSubcollection(user.uid, tab);
    await refreshUserRecords(user.uid);
    showToast(`Cleared ${tab.replace('_', ' ')}.`);
  }

  async function handleSubmitInquiry(input: {
    type: InquiryType;
    name: string;
    phone: string;
    location: string;
    details: string;
  }) {
    if (!user) {
      openAuthModal('google');
      throw new Error('Sign in first to submit a consultation request.');
    }
    await createInquiry(user.uid, input);
    await refreshUserRecords(user.uid);
  }

  function handleVaultAction() {
    if (!user) {
      openAuthModal('google');
      showToast('Sign in to use the cloud-synced Farm Vault PIN lock.');
      return;
    }
    if (!profile?.vaultPinHash) {
      setActiveSection('account');
      showToast('Set a 4–6 digit Farm Vault PIN in Account settings first.');
      return;
    }
    if (!vaultLocked) {
      setVaultLocked(true);
      showToast('Farm figures locked.');
    } else {
      setPinEntry('');
      setPinError('');
      setPinModalOpen(true);
    }
  }

  async function handleUnlockPin(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.vaultPinHash) return;
    const digest = await sha256Hex(pinEntry.replace(/\D/g, ''));
    if (digest === profile.vaultPinHash) {
      setVaultLocked(false);
      setPinModalOpen(false);
      setPinEntry('');
      setPinError('');
      showToast('Farm Vault unlocked.');
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  }

  const navLinks: { id: AppSection; label: string }[] = [
    { id: 'planner', label: 'Planner' },
    { id: 'database', label: 'My Plans' },
    { id: 'sources', label: 'Sources' },
    { id: 'account', label: 'Account' },
    ...(isAdmin ? [{ id: 'admin' as AppSection, label: 'Admin' }] : []),
  ];

  function goToSection(id: AppSection) {
    setActiveSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const activeCatalogCount = catalog.filter((c) => c.active !== false).length;

  return (
    <div className="min-h-screen bg-[#F7F9F7] text-slate-900 flex flex-col">
      {/* Top Bar Contract: 1-line brand | 4-5 nav links | 1 primary action */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => goToSection('planner')}
            className="font-display font-extrabold text-lg tracking-tight text-[#14532D] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]/30 rounded-md"
          >
            AgriProfit AI
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => goToSection(link.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  activeSection === link.id
                    ? 'text-slate-900 font-semibold border-[#14532D]'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => goToSection(isAdmin ? 'admin' : 'account')}
                className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {isAdmin ? <Shield className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
                <span className="max-w-[140px] truncate">{profile?.displayName || 'Account'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('google')}
                className="hidden md:inline-flex items-center px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => goToSection(link.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  activeSection === link.id ? 'bg-emerald-50 text-[#14532D] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            ))}
            {!user && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('google');
                }}
                className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#14532D] text-white text-sm font-semibold"
              >
                Sign In
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
        {activeSection === 'planner' && (
          <>
            <HeroLanding
              signedIn={Boolean(user)}
              onOpenAuth={(tab) => openAuthModal(tab ?? 'google')}
              onStartPlanning={() => {
                document.getElementById('profit-planner-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              tagline={appSettings.brandTagline}
              announcement={appSettings.announcement}
              catalogCount={activeCatalogCount}
            />
            <div id="profit-planner-section" className="scroll-mt-24">
              <PlannerView
                inputs={plannerInputs}
                catalog={catalog}
                onChangeInputs={setPlannerInputs}
                onSavePlan={handleSavePlan}
                vaultLocked={vaultLocked}
                onRequestVaultAction={handleVaultAction}
                savingCropId={savingCropId}
              />
            </div>
          </>
        )}

        {activeSection === 'database' && (
          <DatabaseView
            signedIn={Boolean(user)}
            loading={dataLoading}
            farmPlans={farmPlans}
            inquiries={inquiries}
            activityLogs={activityLogs}
            vaultLocked={vaultLocked}
            onOpenAuth={() => openAuthModal('google')}
            onNavigatePlanner={() => goToSection('planner')}
            onCyclePlanStatus={handleCyclePlanStatus}
            onUpdatePlan={handleUpdatePlan}
            onDeletePlan={handleDeletePlan}
            onCycleInquiryStatus={handleCycleInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            onClearTable={handleClearTable}
          />
        )}

        {activeSection === 'sources' && <SourcesView />}

        {activeSection === 'account' && (
          <AccountView
            settings={appSettings}
            onSubmitInquiry={handleSubmitInquiry}
            onToast={showToast}
          />
        )}

        {activeSection === 'admin' && (
          <AdminPanelView
            isAdmin={isAdmin}
            appSettings={appSettings}
            onSettingsUpdated={setAppSettings}
            onCatalogUpdated={loadCatalogAndSettings}
            onToast={showToast}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">AgriProfit AI · v1.0.0.0</p>
            <p>
              Profit forecasts are planning estimates. Verify live mandi prices and subsidies on official portals before investing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => goToSection('sources')} className="hover:text-slate-900">
              Global Sources
            </button>
            <button type="button" onClick={() => goToSection('account')} className="hover:text-slate-900">
              Account &amp; Support
            </button>
            {appSettings.supportEmail && (
              <a href={`mailto:${appSettings.supportEmail}`} className="hover:text-slate-900">
                {appSettings.supportEmail}
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* Auth Modal (Google Sign-In + Phone OTP) */}
      <AuthModal />

      {/* Vault PIN Unlock Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleUnlockPin}
            className="w-full max-w-xs bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center gap-2 text-slate-900">
              <Lock className="w-4 h-4 text-[#14532D]" />
              <h3 className="text-base font-bold">Unlock Farm Vault</h3>
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              autoFocus
              value={pinEntry}
              onChange={(e) => setPinEntry(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter PIN"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-center font-mono tracking-widest text-base focus:outline-none focus:border-[#14532D]"
            />
            {pinError && <p className="text-xs text-red-700">{pinError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Ask AI Assistant */}
      <AskAIWidget catalog={catalog} />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg text-sm"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
