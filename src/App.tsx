import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calculator,
  CalendarRange,
  CloudSun,
  Compass,
  Crown,
  Database,
  Droplets,
  FileText,
  Film,
  Flame,
  FlaskConical,
  GitCompareArrows,
  Globe,
  Images,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  MapPin,
  Menu,
  Mic,
  Moon,
  Newspaper,
  Package,
  Palette,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Sun,
  TrendingUp,
  Unlock,
  User as UserIcon,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import appLogo from './assets/images/agriprofit_app_icon_1798438043763.jpg';
import { useFirebaseAuth } from './lib/authContext';
import { useI18n } from './lib/i18n';
import { LanguagePopover } from './components/LanguagePopover';
import { AgriThemePicker } from './components/AgriThemePicker';
import { useTheme } from './lib/themeContext';
import { useAiVoice } from './lib/voiceContext';
import { useUiStyle } from './lib/styleContext';
import { useAppAnimation } from './lib/animationContext';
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
  fetchActiveDemoMedia,
  fetchGlobalAppSettings,
} from './lib/adminService';
import {
  deleteUserFarm,
  fetchMarketPrices,
  fetchUserFarms,
  saveUserFarm,
  updateUserFarm,
} from './lib/agroExtraService';
import {
  fetchSubsidies,
  fetchUserAlerts,
  fetchUserFeedback,
  fetchUserIrrigationEvents,
  fetchUserSensors,
  fetchUserSupportTickets,
} from './lib/agroAllFeaturesService';
import { AGRI_OPTIONS, DEFAULT_PLANNER_INPUTS, sha256Hex } from './data/agriOptions';
import { VALUE_ADDED_ITEMS } from './data/agriValueAddedData';
import { OverviewDashboard } from './components/OverviewDashboard';
import { AgriHubView } from './components/AgriHubView';
import { MyFarmsView } from './components/MyFarmsView';
import { LiveWeatherView } from './components/LiveWeatherView';
import { MarketPricesView } from './components/MarketPricesView';
import { PlannerView } from './components/PlannerView';
import { CompareForecastView } from './components/CompareForecastView';
import { SmartIrrigationView } from './components/SmartIrrigationView';
import { ScenarioLabView } from './components/ScenarioLabView';
import { CropCalendarView } from './components/CropCalendarView';
import { FarmToolsView } from './components/FarmToolsView';
import { ReportsView } from './components/ReportsView';
import { DemoVideosView } from './components/DemoVideosView';
import { DemoGalleryView } from './components/DemoGalleryView';
import { DatabaseView } from './components/DatabaseView';
import { SourcesView } from './components/SourcesView';
import { LiveAgriNewsCard } from './components/LiveAgriNewsCard';
import { HowToUseView } from './components/HowToUseView';
import { AgriValueAddedView } from './components/AgriValueAddedView';
import { ValueAddedOverview } from './components/ValueAddedOverview';
import { ValueAddedModulesView, type VaModuleKey } from './components/ValueAddedModulesView';
import { ValueAddedVideosView } from './components/ValueAddedVideosView';
import {
  DryerClimateView,
  FoodProcessingGovtView,
  FoodProcessingNewsView,
  PackagingAndZeroWasteView,
  ValueAddedGalleryView,
} from './components/ValueAddedExtraViews';
import { LoansSchemesView } from './components/LoansSchemesView';
import { SupportAlertsView } from './components/SupportAlertsView';
import { StylesView } from './components/StylesView';
import { AnimationsView } from './components/AnimationsView';
import { AnimationOverlay } from './components/AnimationOverlay';
import { SectionShowcaseBanner } from './components/SectionShowcaseBanner';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LiveFeedUploaderModal } from './components/LiveFeedUploaderModal';
import { subscribeLiveFeeds, type LiveFeedRecord } from './lib/liveFeedService';
import { CropCalculatorView } from './components/CropCalculatorView';
import { GovtUpdatesView } from './components/GovtUpdatesView';
import { VoiceModelPicker } from './components/VoiceModelPicker';
import { IndiaLiveClock } from './components/IndiaLiveClock';
import { AccountView } from './components/AccountView';
import { AuthModal } from './components/AuthModal';
import { AskAIWidget } from './components/AskAIWidget';
import { PremiumPlansView } from './components/PremiumPlansView';
import { PremiumFeatureGate } from './components/PremiumFeatureGate';
import { isFeatureBlocked, type PremiumFeatureKey } from './lib/subscriptionConfig';
import type {
  ActivityLogRecord,
  AgriOption,
  AlertRecord,
  AppSection,
  AppSettings,
  CropRecommendation,
  DemoMediaItem,
  FarmPlanRecord,
  FarmRecord,
  FeedbackRecord,
  InquiryRecord,
  InquiryType,
  IrrigationEventRecord,
  MarketPriceRecord,
  PlannerInputs,
  SensorRecord,
  SubsidyRecord,
  SupportTicketRecord,
} from './types';

export default function App() {
  const { authReady, user, profile, openAuthModal } = useFirebaseAuth();
  const { t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { setWorkspace: setVoiceWorkspace } = useAiVoice();
  const { setWorkspace: setStyleWorkspace } = useUiStyle();
  const { setWorkspace: setAnimWorkspace } = useAppAnimation();

  const [workspace, setWorkspace] = useState<'farms' | 'value_added'>(() => {
    try {
      return localStorage.getItem('agro_workspace_v1') === 'value_added' ? 'value_added' : 'farms';
    } catch {
      return 'farms';
    }
  });
  const [activeSection, setActiveSection] = useState<AppSection>(() => {
    try {
      return localStorage.getItem('agro_workspace_v1') === 'value_added' ? 'va_overview' : 'overview';
    } catch {
      return 'overview';
    }
  });
  const [historyStack, setHistoryStack] = useState<AppSection[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const switchWorkspace = useCallback(
    (next: 'farms' | 'value_added', targetSection?: AppSection) => {
      setWorkspace(next);
      try {
        localStorage.setItem('agro_workspace_v1', next);
      } catch {
        // Ignore storage error
      }
      const dest: AppSection = targetSection ?? (next === 'value_added' ? 'va_overview' : 'overview');
      setActiveSection(dest);
      setHistoryStack([]);
      setSidebarOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  useEffect(() => {
    setVoiceWorkspace(workspace);
    setStyleWorkspace(workspace);
    setAnimWorkspace(workspace);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace]);

  const [catalog, setCatalog] = useState<AgriOption[]>(AGRI_OPTIONS);
  const [demoMedia, setDemoMedia] = useState<DemoMediaItem[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [plannerInputs, setPlannerInputs] = useState<PlannerInputs>(DEFAULT_PLANNER_INPUTS);

  const [farmPlans, setFarmPlans] = useState<FarmPlanRecord[]>([]);
  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [marketPrices, setMarketPrices] = useState<MarketPriceRecord[]>([]);
  const [usingSamplePrices, setUsingSamplePrices] = useState(true);
  const [subsidies, setSubsidies] = useState<SubsidyRecord[]>([]);
  const [usingSampleSubsidies, setUsingSampleSubsidies] = useState(true);
  const [sensors, setSensors] = useState<SensorRecord[]>([]);
  const [irrigationEvents, setIrrigationEvents] = useState<IrrigationEventRecord[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicketRecord[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [savingCropId, setSavingCropId] = useState<string | null>(null);

  const [vaultLocked, setVaultLocked] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');

  const [aiOpen, setAiOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [liveFeedOpen, setLiveFeedOpen] = useState(false);
  const [liveFeeds, setLiveFeeds] = useState<LiveFeedRecord[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [queuedAiPrompt, setQueuedAiPrompt] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeLiveFeeds(
      (items, meta) => {
        setLiveFeeds(items);
        if (!meta.initialLoad && meta.addedIds.length > 0) {
          const newest = items.find((i) => i.id === meta.addedIds[0]);
          if (newest) {
            showToast(`LIVE Update: ${newest.title}`);
          }
        }
      },
      () => {
        // Keep silent if offline or before rules finish deploying
      },
    );
    return () => unsubscribe();
  }, [showToast]);

  const formatActionError = useCallback((err: unknown, fallback: string): string => {
    if (err instanceof Error && err.message) {
      try {
        const parsed = JSON.parse(err.message) as { error?: string };
        if (parsed?.error) return parsed.error;
      } catch {
        // Not JSON
      }
      return err.message;
    }
    return fallback;
  }, []);

  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadCatalogAndSettings = useCallback(async () => {
    const [activeCatalog, globalSettings, activeMedia, priceRes, subRes] = await Promise.all([
      fetchActiveCatalog(),
      fetchGlobalAppSettings(),
      fetchActiveDemoMedia(),
      fetchMarketPrices(),
      fetchSubsidies(),
    ]);
    setCatalog(activeCatalog);
    setAppSettings(globalSettings);
    setDemoMedia(activeMedia);
    setMarketPrices(priceRes.items);
    setUsingSamplePrices(priceRes.usingSample);
    setSubsidies(subRes.items);
    setUsingSampleSubsidies(subRes.usingSample);
  }, []);

  useEffect(() => {
    void loadCatalogAndSettings();
  }, [loadCatalogAndSettings]);

  const refreshUserRecords = useCallback(
    async (uid: string) => {
      setDataLoading(true);
      try {
        const [plans, userFarms, inqs, logs, userSensors, irrEvents, userAlerts, tickets, fbs] =
          await Promise.all([
            fetchUserFarmPlans(uid),
            fetchUserFarms(uid),
            fetchUserInquiries(uid),
            fetchUserActivityLogs(uid),
            fetchUserSensors(uid),
            fetchUserIrrigationEvents(uid),
            fetchUserAlerts(uid),
            fetchUserSupportTickets(uid),
            fetchUserFeedback(uid),
          ]);
        setFarmPlans(plans);
        setFarms(userFarms);
        setInquiries(inqs);
        setActivityLogs(logs);
        setSensors(userSensors);
        setIrrigationEvents(irrEvents);
        setAlerts(userAlerts);
        setSupportTickets(tickets);
        setFeedbacks(fbs);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not load cloud records.');
      } finally {
        setDataLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (!authReady) return;
    if (user) {
      void refreshUserRecords(user.uid);
    } else {
      setFarmPlans([]);
      setFarms([]);
      setSensors([]);
      setIrrigationEvents([]);
      setAlerts([]);
      setSupportTickets([]);
      setFeedbacks([]);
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
    try {
      await updateFarmPlan(user.uid, plan.id, { status: next });
      await refreshUserRecords(user.uid);
      showToast(`Plan status updated to ${next}.`);
    } catch (err) {
      showToast(formatActionError(err, 'Could not update plan status.'));
    }
  }

  async function handleUpdatePlan(plan: FarmPlanRecord, patch: Partial<FarmPlanRecord>) {
    if (!user || plan.status === 'Harvested') return;
    try {
      await updateFarmPlan(user.uid, plan.id, patch);
      await refreshUserRecords(user.uid);
      showToast('Farm plan updated in Firestore.');
    } catch (err) {
      showToast(formatActionError(err, 'Could not update farm plan.'));
    }
  }

  async function handleDeletePlan(plan: FarmPlanRecord) {
    if (!user) return;
    try {
      await deleteFarmPlan(user.uid, plan.id, plan.cropName);
      await refreshUserRecords(user.uid);
      showToast('Farm plan deleted.');
    } catch (err) {
      showToast(formatActionError(err, 'Could not delete farm plan.'));
    }
  }

  async function handleCycleInquiryStatus(inq: InquiryRecord) {
    if (!user || inq.status === 'Completed') return;
    const next = inq.status === 'New' ? 'Scheduled' : 'Completed';
    try {
      await updateInquiryStatus(user.uid, inq.id, next);
      await refreshUserRecords(user.uid);
      showToast(`Inquiry updated to ${next}.`);
    } catch (err) {
      showToast(formatActionError(err, 'Could not update inquiry status.'));
    }
  }

  async function handleDeleteInquiry(inq: InquiryRecord) {
    if (!user) return;
    try {
      await deleteInquiry(user.uid, inq.id);
      await refreshUserRecords(user.uid);
      showToast('Inquiry deleted.');
    } catch (err) {
      showToast(formatActionError(err, 'Could not delete inquiry.'));
    }
  }

  async function handleClearTable(tab: 'farm_plans' | 'inquiries' | 'activity_logs') {
    if (!user) return;
    try {
      await clearUserSubcollection(user.uid, tab);
      await refreshUserRecords(user.uid);
      showToast(`Cleared ${tab.replace('_', ' ')}.`);
    } catch (err) {
      showToast(formatActionError(err, `Could not clear ${tab.replace('_', ' ')}.`));
    }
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
      goToSection('account');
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

  function askAiWithPrompt(question: string) {
    setQueuedAiPrompt(question);
    setAiOpen(true);
  }

  function handleRefreshApp() {
    if (refreshing) return;
    setRefreshing(true);
    showToast('Refreshing app & live data...');
    try {
      sessionStorage.clear();
    } catch {
      // Ignore storage restrictions
    }
    window.setTimeout(() => {
      window.location.reload();
    }, 180);
  }

  const goToSection = useCallback(
    (id: AppSection) => {
      if (id === activeSection) {
        setSidebarOpen(false);
        return;
      }
      setHistoryStack((prev) => [...prev.slice(-24), activeSection]);
      setActiveSection(id);
      if (id.startsWith('va_') || id === 'value_added') {
        setWorkspace('value_added');
        try { localStorage.setItem('agro_workspace_v1', 'value_added'); } catch {}
      } else if (!['voices', 'styles', 'animations', 'support', 'account'].includes(id)) {
        setWorkspace('farms');
        try { localStorage.setItem('agro_workspace_v1', 'farms'); } catch {}
      }
      setSidebarOpen(false);
      try {
        window.history.pushState({ section: id }, '', `#${id}`);
      } catch {
        // Ignore history API restrictions
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSection],
  );

  const goBack = useCallback(() => {
    setHistoryStack((prev) => {
      if (prev.length === 0) return prev;
      const previousSection = prev[prev.length - 1];
      setActiveSection(previousSection);
      setSidebarOpen(false);
      try {
        window.history.replaceState({ section: previousSection }, '', `#${previousSection}`);
      } catch {
        // Ignore history API restrictions
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return prev.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    function handlePopState(e: PopStateEvent) {
      const target = e.state?.section as AppSection | undefined;
      if (target) {
        setActiveSection(target);
        setHistoryStack((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
        setSidebarOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (historyStack.length > 0) {
        goBack();
      }
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [goBack, historyStack.length]);

  useEffect(() => {
    function handleGlobalBackKey(e: KeyboardEvent) {
      if (pinModalOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable) ||
        Boolean(target?.closest?.('[contenteditable="true"]'));

      if (isEditable) return;

      const isBackspace = e.key === 'Backspace' && !e.metaKey && !e.ctrlKey && !e.shiftKey;
      const isAltLeft = e.key === 'ArrowLeft' && e.altKey;

      if ((isBackspace || isAltLeft) && historyStack.length > 0) {
        e.preventDefault();
        goBack();
      }
    }

    window.addEventListener('keydown', handleGlobalBackKey);
    return () => window.removeEventListener('keydown', handleGlobalBackKey);
  }, [goBack, historyStack.length, pinModalOpen]);

  async function handleCreateFarm(
    draft: Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) {
    if (!user) {
      openAuthModal('email', 'signin');
      return;
    }
    try {
      await saveUserFarm(user.uid, draft);
      await refreshUserRecords(user.uid);
      showToast(`Saved "${draft.name}" to My Farms.`);
    } catch (err) {
      const msg = formatActionError(err, 'Could not save farm profile.');
      showToast(msg);
      throw new Error(msg);
    }
  }

  async function handleUpdateFarm(
    farm: FarmRecord,
    patch: Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) {
    if (!user) return;
    try {
      await updateUserFarm(user.uid, farm, patch);
      await refreshUserRecords(user.uid);
      showToast(`Updated "${patch.name}".`);
    } catch (err) {
      const msg = formatActionError(err, 'Could not update farm profile.');
      showToast(msg);
      throw new Error(msg);
    }
  }

  async function handleDeleteFarm(farm: FarmRecord) {
    if (!user) return;
    try {
      await deleteUserFarm(user.uid, farm.id);
      await refreshUserRecords(user.uid);
      showToast(`Deleted farm "${farm.name}".`);
    } catch (err) {
      const msg = formatActionError(err, 'Could not delete farm profile.');
      showToast(msg);
      throw new Error(msg);
    }
  }

  function handleSimulateFarm(farm: FarmRecord) {
    setPlannerInputs((prev) => ({
      ...prev,
      state: farm.state,
      soil: farm.soilType,
      water: farm.waterSource,
      acres: farm.acres,
      budget: farm.budget,
    }));
    goToSection('planner');
    showToast(`Loaded "${farm.name}" into Profit Simulator.`);
  }

  const agriFarmsItems: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Farms Overview', icon: LayoutDashboard },
    { id: 'hub', label: t.navHub, icon: Compass },
    { id: 'farms', label: t.navFarms, icon: MapPin },
    { id: 'weather', label: t.navWeather, icon: CloudSun },
    { id: 'prices', label: t.navPrices, icon: TrendingUp },
    { id: 'planner', label: t.navPlanner, icon: SlidersHorizontal },
    { id: 'calculator', label: 'Crop Calculator', icon: Calculator },
    { id: 'compare', label: t.navCompare, icon: GitCompareArrows },
    { id: 'irrigation', label: t.navIrrigation, icon: Droplets },
    { id: 'lab', label: t.navLab, icon: FlaskConical },
    { id: 'calendar', label: t.navCalendar, icon: CalendarRange },
    { id: 'tools', label: t.navTools, icon: Wrench },
    { id: 'reports', label: t.navReports, icon: FileText },
    { id: 'videos', label: t.navVideos, icon: Film },
    { id: 'gallery', label: t.navGallery, icon: Images },
    { id: 'database', label: t.navPlans, icon: Database },
    { id: 'sources', label: 'Materials & Low-Budget', icon: Globe },
    { id: 'news', label: t.navNews, icon: Newspaper },
    { id: 'govt', label: 'Govt Agri Updates', icon: Landmark },
    { id: 'loans', label: 'Loans & Schemes (Bank/Govt/Pvt)', icon: Wallet },
    { id: 'plans', label: 'Farms Plans & Premium', icon: Crown },
    { id: 'guide', label: 'How To Use (5 Videos + 30)', icon: BookOpen },
  ];

  const valueAddedItems: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'va_overview', label: 'Value Added Overview', icon: LayoutDashboard },
    { id: 'value_added', label: `Value Added Hub (${VALUE_ADDED_ITEMS.length})`, icon: Package },
    { id: 'va_hub', label: 'Processing Hub', icon: Compass },
    { id: 'va_units', label: 'My Processing Units', icon: MapPin },
    { id: 'va_weather', label: 'Dryer & Storage Weather', icon: CloudSun },
    { id: 'va_prices', label: 'Finished Product Prices', icon: TrendingUp },
    { id: 'va_planner', label: 'Profit Simulator', icon: SlidersHorizontal },
    { id: 'va_calculator', label: 'Batch Calculator', icon: Calculator },
    { id: 'va_compare', label: 'Compare & 3-Yr Forecast', icon: GitCompareArrows },
    { id: 'va_drying', label: 'Moisture & Drying Log', icon: Flame },
    { id: 'va_lab', label: 'Scenario Lab (PMFME)', icon: FlaskConical },
    { id: 'va_calendar', label: 'Processing Calendar', icon: CalendarRange },
    { id: 'va_tools', label: 'Food Tech Smart Tools', icon: Wrench },
    { id: 'va_packaging', label: 'Packaging & Zero-Waste', icon: ShieldCheck },
    { id: 'va_reports', label: 'Reports & Export', icon: FileText },
    { id: 'va_videos', label: 'Making Videos (59)', icon: Film },
    { id: 'va_gallery', label: 'Product Gallery (43)', icon: Images },
    { id: 'va_database', label: 'My Saved Batches', icon: Database },
    { id: 'va_sources', label: 'VA Materials & Low-Budget', icon: Globe },
    { id: 'va_news', label: 'Processing News', icon: Newspaper },
    { id: 'va_govt', label: 'FSSAI & PMFME Rules', icon: Landmark },
    { id: 'va_loans', label: 'VA Loans & Schemes (Bank/Govt/Pvt)', icon: Wallet },
    { id: 'va_plans', label: 'VA Plans & Premium', icon: Crown },
    { id: 'va_guide', label: 'How To Use (5 Videos + 30)', icon: BookOpen },
  ];

  const lockedSectionMap: Partial<Record<AppSection, PremiumFeatureKey>> = {
    planner: 'profit_simulator',
    calculator: 'crop_calculator',
    compare: 'compare_forecast',
    reports: 'advanced_reports',
    lab: 'scenario_lab',
    irrigation: 'smart_irrigation',
    voices: 'voice_models',
    styles: 'ui_styles',
    animations: 'ui_animations',
    va_planner: 'profit_simulator',
    va_calculator: 'crop_calculator',
    va_compare: 'compare_forecast',
    va_reports: 'advanced_reports',
    va_lab: 'scenario_lab',
    va_packaging: 'va_packaging_export',
  };

  const isValueAddedWorkspace = workspace === 'value_added';
  const isAgriFarmsActive = !isValueAddedWorkspace;
  const isValueAddedActive = isValueAddedWorkspace;

  const commonNavItems: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = isValueAddedWorkspace
    ? [
        { id: 'voices', label: 'VA Voice Models', icon: Mic },
        { id: 'styles', label: 'VA Styles', icon: Palette },
        { id: 'animations', label: 'VA Animations', icon: Sparkles },
        { id: 'support', label: 'VA Support & Alerts', icon: LifeBuoy },
        { id: 'account', label: 'VA Account', icon: UserIcon },
      ]
    : [
        { id: 'voices', label: 'Farms Voice Models', icon: Mic },
        { id: 'styles', label: 'Farms Styles', icon: Palette },
        { id: 'animations', label: 'Farms Animations', icon: Sparkles },
        { id: 'support', label: 'Farms Support & Alerts', icon: LifeBuoy },
        { id: 'account', label: 'Farms Account', icon: UserIcon },
      ];

  const activePrimaryItems = isValueAddedWorkspace ? valueAddedItems : agriFarmsItems;
  const navItems = [...agriFarmsItems, ...valueAddedItems, ...commonNavItems];

  const activeNav =
    commonNavItems.find((item) => item.id === activeSection) ??
    activePrimaryItems.find((item) => item.id === activeSection) ??
    activePrimaryItems[0];
  const prevSectionId = historyStack.length > 0 ? historyStack[historyStack.length - 1] : null;
  const prevNav = prevSectionId ? navItems.find((item) => item.id === prevSectionId) ?? null : null;

  const dashboardContext = [
    `Workspace: ${isValueAddedWorkspace ? 'Agri Value Added' : 'Agri Farms'}`,
    `Active Section: ${activeNav.label} (${activeSection})`,
    `Saved Farms: ${farms.length}, Saved Plans: ${farmPlans.length}`,
    marketPrices.length > 0
      ? `Top Mandi Prices: ${marketPrices
          .slice(0, 5)
          .map((p) => `${p.crop} ₹${p.pricePerQuintal}/qtl (${p.state})`)
          .join('; ')}`
      : '',
    liveFeeds.length > 0
      ? `Live Feed Updates: ${liveFeeds
          .slice(0, 5)
          .map((f) => {
            const attr = f.attrKey && f.attrValue ? ` [${f.attrKey}: ${f.attrValue}]` : '';
            return `${f.title}${attr}`;
          })
          .join('; ')}`
      : '',
  ]
    .filter(Boolean)
    .join(' | ')
    .slice(0, 1200);

  const sidebarContent = (
    <div className="glass-panel-strong flex h-full flex-col">
      {/* Brand with Custom Liquid Glass Logo */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#10241B]/10 px-4 dark:border-white/10">
        <button
          type="button"
          onClick={() => goToSection(isValueAddedActive ? 'va_overview' : 'overview')}
          className="flex cursor-pointer items-center gap-3 text-left focus:outline-none"
        >
          <img
            src={appLogo}
            alt="AgriProfit AI Logo"
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-xl border border-white/25 object-cover shadow-md"
          />
          <div>
            <p className="font-display text-sm font-extrabold leading-none tracking-tight text-[#10241B] dark:text-white">
              {isValueAddedWorkspace ? 'Value Added AI' : 'Agri Farms AI'}
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-wider text-slate-600 dark:text-emerald-200/70">
              {isValueAddedWorkspace ? 'Food Processing' : 'Crop & Farm Edition'}
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="cursor-pointer rounded-lg p-1.5 text-slate-600 hover:bg-white/40 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Fully Separated Dashboard Sidebar: shows ONLY the active dashboard + its own separate settings */}
      <nav
        className="flex-1 space-y-4 overflow-y-auto px-3 py-4"
        aria-label={isValueAddedWorkspace ? 'Agri Value Added dashboard navigation' : 'Agri Farms dashboard navigation'}
      >
        {/* Prominent Dual Dashboard Switcher */}
        <div className="glass-sub grid grid-cols-2 gap-1 rounded-xl p-1">
          <button
            type="button"
            onClick={() => switchWorkspace('farms', 'overview')}
            className={`cursor-pointer rounded-lg px-2 py-2 text-[11px] font-bold transition ${
              !isValueAddedWorkspace
                ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                : 'text-slate-700 hover:bg-white/40 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            Agri Farms
          </button>
          <button
            type="button"
            onClick={() => switchWorkspace('value_added', 'va_overview')}
            className={`cursor-pointer rounded-lg px-2 py-2 text-[11px] font-bold transition ${
              isValueAddedWorkspace
                ? 'bg-amber-600 text-white shadow-sm dark:bg-amber-400 dark:text-[#060E0B]'
                : 'text-slate-700 hover:bg-white/40 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            Value Added
          </button>
        </div>

        {/* Active Dashboard Modules ONLY */}
        <div className="space-y-1">
          <p
            className={`flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-wider ${
              isValueAddedWorkspace
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-emerald-800 dark:text-[#34D399]'
            }`}
          >
            {isValueAddedWorkspace ? <Package className="h-3.5 w-3.5" /> : <Sprout className="h-3.5 w-3.5" />}
            {isValueAddedWorkspace ? 'Value Added Dashboard' : 'Agri Farms Dashboard'}
          </p>
          <div className="space-y-0.5 pt-1">
            {activePrimaryItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              const lockedKey = lockedSectionMap[item.id];
              const isLocked = lockedKey ? isFeatureBlocked(lockedKey, workspace) : false;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSection(item.id)}
                  className={`glass-sheen flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-all duration-150 ${
                    active
                      ? 'nav-item-active-glow font-semibold'
                      : 'text-slate-700 hover:bg-white/55 hover:text-[#10241B] dark:text-slate-200/85 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? 'text-white'
                        : isValueAddedWorkspace
                          ? 'text-amber-600/85 dark:text-amber-300/85'
                          : 'text-emerald-700/80 dark:text-emerald-300/80'
                    }`}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {isLocked && (
                    <Lock
                      className={`h-3 w-3 shrink-0 ${
                        active ? 'text-white/90' : 'text-amber-600 dark:text-[#F6D38A]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated Settings & Support for THIS Dashboard ONLY */}
        <div className="space-y-1 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {isValueAddedWorkspace ? 'Value Added Settings' : 'Farms Settings'}
          </p>
          {commonNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const lockedKey = lockedSectionMap[item.id];
            const isLocked = lockedKey ? isFeatureBlocked(lockedKey, workspace) : false;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSection(item.id)}
                className={`glass-sheen flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-all duration-150 ${
                  active
                    ? 'nav-item-active-glow font-semibold'
                    : 'text-slate-700 hover:bg-white/55 hover:text-[#10241B] dark:text-slate-200/85 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? 'text-white'
                      : isValueAddedWorkspace
                        ? 'text-amber-600/85 dark:text-amber-300/85'
                        : 'text-emerald-700/80 dark:text-emerald-300/80'
                  }`}
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {isLocked && (
                  <Lock
                    className={`h-3 w-3 shrink-0 ${
                      active ? 'text-white/90' : 'text-amber-600 dark:text-[#F6D38A]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom Controls: Language, Theme, Account */}
      <div className="space-y-2.5 border-t border-[#10241B]/10 p-3.5 dark:border-white/10">
        <LanguagePopover />

        <button
          type="button"
          onClick={toggleTheme}
          className="glass-sub glass-sheen flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="h-3.5 w-3.5 text-[#E8A838]" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-600" />
            )}
            {theme === 'dark' ? t.themeDark : t.themeLight}
          </span>
          <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-300/75">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </span>
        </button>

        <AgriThemePicker />

        {user ? (
          <button
            type="button"
            onClick={() => goToSection('account')}
            className="glass-sub glass-hover flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2.5 text-left"
          >
            <img
              src={appLogo}
              alt="Profile avatar"
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-xl border border-white/25 bg-white object-cover shadow-md"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#10241B] dark:text-white">
                {profile?.displayName || 'Farmer Account'}
              </p>
              <p className="truncate font-mono text-[10px] text-slate-600 dark:text-emerald-200/70">
                {profile?.email || profile?.phone || 'Cloud Member'}
              </p>
            </div>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openAuthModal('email', 'signin')}
              className="glass-sub glass-sheen cursor-pointer rounded-xl px-2.5 py-2.5 text-xs font-semibold text-[#10241B] transition hover:bg-white/70 dark:text-white dark:hover:bg-white/15"
            >
              {t.signIn}
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('email', 'signup')}
              className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-2.5 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
            >
              {t.signUp}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen text-[#10241B] dark:text-slate-100">
      {/* Persistent Liquid Glass Ambient Botanical Backdrop */}
      <div className="liquid-canvas" aria-hidden="true">
        <div className="liquid-orb-emerald" />
        <div className="liquid-orb-gold" />
        <div className="liquid-orb-teal" />
        <svg
          className="botanical-wave-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="agriWave1" x1="0" y1="0" x2="1440" y2="900" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4ade80" stopOpacity="0.65" />
              <stop offset="0.5" stopColor="#22c55e" stopOpacity="0.22" />
              <stop offset="1" stopColor="#a3e635" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="agriWave2" x1="1440" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" stopOpacity="0.48" />
              <stop offset="0.55" stopColor="#10b981" stopOpacity="0.08" />
              <stop offset="1" stopColor="#84cc16" stopOpacity="0.44" />
            </linearGradient>
          </defs>
          <path
            d="M-80 110 C220 20, 480 200, 820 80 C1120 -20, 1290 120, 1520 55"
            stroke="url(#agriWave1)"
            strokeWidth="2.5"
          />
          <path
            d="M-80 820 C240 690, 560 880, 910 760 C1180 670, 1320 790, 1520 730"
            stroke="url(#agriWave1)"
            strokeWidth="4"
          />
          <path
            d="M-80 860 C290 770, 610 910, 980 800 C1230 725, 1360 845, 1520 790"
            stroke="url(#agriWave2)"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Live Agriculture & Anime Ambient Animations Overlay */}
      <AnimationOverlay />

      {/* Desktop Fixed Sidebar */}
      <aside className="relative z-20 hidden w-64 shrink-0 border-r border-[#10241B]/10 dark:border-white/10 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Dismiss menu backdrop"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
          />
          <aside className="liquid-drawer-in relative z-10 h-full w-64 max-w-[82vw] border-r border-white/20 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Workspace Column */}
      <div className="relative z-10 flex min-w-0 max-w-full flex-1 flex-col overflow-x-clip">
        {/* Google Maps Demo Key Quota Exceeded Banner */}
        {gmpQuotaExceeded && (
          <div
            role="alert"
            className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/70 bg-amber-100/95 px-4 py-2.5 text-xs font-medium text-amber-950 backdrop-blur-md dark:border-amber-500/40 dark:bg-amber-950/90 dark:text-amber-100 sm:px-6 lg:px-8"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <span>
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline hover:opacity-80"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </span>
            </span>
            <button
              type="button"
              onClick={() => setGmpQuotaExceeded(false)}
              aria-label="Dismiss quota warning"
              className="cursor-pointer rounded p-1 hover:bg-amber-200/70 dark:hover:bg-amber-800/50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Frosted Liquid Glass Top Header (Centered & Uniform Mobile + Desktop) */}
        <header className="glass-panel-strong sticky top-0 z-30 flex w-full shrink-0 flex-col border-b border-[#10241B]/10 dark:border-white/10">
          {/* Primary Bar */}
          <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
            {/* Left Group */}
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="glass-sub flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#10241B] dark:text-white lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <img
                src={appLogo}
                alt="AgriProfit AI"
                referrerPolicy="no-referrer"
                className="h-8 w-8 shrink-0 rounded-lg object-cover lg:hidden"
              />
              {prevNav && (
                <button
                  type="button"
                  onClick={goBack}
                  title={`${t.backLabel}: ${prevNav.label} (Backspace)`}
                  aria-label={`${t.backLabel} to ${prevNav.label}`}
                  className="glass-sub glass-sheen hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[#10241B] transition hover:bg-white/75 dark:text-emerald-100 dark:hover:bg-white/14 sm:inline-flex"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                  <span>{t.backLabel}</span>
                </button>
              )}
              <h2 className="min-w-0 flex-1 truncate px-1 text-center font-display text-sm font-bold text-[#10241B] dark:text-white sm:text-left sm:text-lg">
                {activeNav.label}
              </h2>
            </div>

            {/* Right Group (Uniform h-9 Height & Vertical Centering) */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Instant Sector Overview Switcher (Desktop/Tablet) */}
              <div className="glass-sub hidden h-9 items-center gap-1 rounded-xl p-1 sm:flex">
                <button
                  type="button"
                  onClick={() => switchWorkspace('farms', 'overview')}
                  className={`flex h-7 cursor-pointer items-center justify-center rounded-lg px-2.5 text-[11px] font-bold transition ${
                    isAgriFarmsActive
                      ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                      : 'text-slate-700 hover:bg-white/40 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  Agri Farms
                </button>
                <button
                  type="button"
                  onClick={() => switchWorkspace('value_added', 'va_overview')}
                  className={`flex h-7 cursor-pointer items-center justify-center rounded-lg px-2.5 text-[11px] font-bold transition ${
                    isValueAddedActive
                      ? 'bg-amber-600 text-white shadow-sm dark:bg-amber-400 dark:text-[#060E0B]'
                      : 'text-slate-700 hover:bg-white/40 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  Value Added
                </button>
              </div>

              <div className="hidden md:block">
                <IndiaLiveClock variant="compact" />
              </div>

              {!user && (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal('email', 'signin')}
                    className="glass-sub glass-sheen hidden h-9 cursor-pointer items-center justify-center rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white sm:inline-flex"
                  >
                    {t.signIn}
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('email', 'signup')}
                    className="glass-sheen hidden h-9 cursor-pointer items-center justify-center rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0] sm:inline-flex"
                  >
                    {t.signUp}
                  </button>
                </>
              )}

              {/* In-App Refresh Button */}
              <button
                type="button"
                onClick={handleRefreshApp}
                disabled={refreshing}
                title="Refresh App & Live Data"
                aria-label="Refresh app"
                className="glass-sub glass-sheen flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#10241B] transition hover:bg-white/75 disabled:opacity-60 dark:text-emerald-100 dark:hover:bg-white/15 xl:w-auto xl:px-3"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399] ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden xl:inline">{refreshing ? 'Refreshing' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLiveFeedOpen(true)}
                title="Open Real-Time Live Feed & Attributes"
                aria-label="Open Live Feed"
                className="glass-sub glass-sheen hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 sm:flex lg:w-auto lg:px-3"
              >
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span className="hidden lg:inline">
                  Live{liveFeeds.length > 0 ? ` (${liveFeeds.length})` : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                title="Search everything (Ctrl+K)"
                aria-label="Search everything"
                className="glass-sub glass-sheen hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#10241B] dark:text-slate-100 sm:flex lg:w-auto lg:px-3"
              >
                <Search className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                <span className="hidden lg:inline">Search</span>
              </button>

              <button
                type="button"
                onClick={handleVaultAction}
                title={vaultLocked ? t.unlockFigures : t.lockFigures}
                aria-label={vaultLocked ? t.unlockFigures : t.lockFigures}
                className="glass-sub glass-sheen hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-slate-100 sm:inline-flex"
              >
                {vaultLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{vaultLocked ? t.unlockFigures : t.lockFigures}</span>
              </button>

              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="glass-ai-btn glass-sheen inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold sm:px-3.5"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="whitespace-nowrap">{t.askAi}</span>
              </button>
            </div>
          </div>

          {/* Mobile Centered Quick Action Bar (Zero Squishing / Clipping) */}
          <div className="liquid-scroll-x flex w-full items-center justify-start gap-1.5 border-t border-[#10241B]/10 px-3 py-1.5 dark:border-white/10 sm:hidden">
            <div className="mx-auto flex items-center gap-1.5">
              {prevNav && (
                <button
                  type="button"
                  onClick={goBack}
                  aria-label={`${t.backLabel} to ${prevNav.label}`}
                  className="glass-sub flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#10241B] dark:text-emerald-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                </button>
              )}

              <div className="glass-sub flex h-8 shrink-0 items-center gap-0.5 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => switchWorkspace('farms', 'overview')}
                  className={`flex h-7 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-2 text-[10px] font-bold transition ${
                    isAgriFarmsActive
                      ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Farms
                </button>
                <button
                  type="button"
                  onClick={() => switchWorkspace('value_added', 'va_overview')}
                  className={`flex h-7 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-2 text-[10px] font-bold transition ${
                    isValueAddedActive
                      ? 'bg-amber-600 text-white shadow-sm dark:bg-amber-400 dark:text-[#060E0B]'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Value Added
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLiveFeedOpen(true)}
                aria-label="Open Live Feed"
                className="glass-sub flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300"
              >
                <Radio className="h-3 w-3 animate-pulse" />
                Live{liveFeeds.length > 0 ? ` (${liveFeeds.length})` : ''}
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search everything"
                className="glass-sub flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-semibold text-[#10241B] dark:text-slate-100"
              >
                <Search className="h-3 w-3 text-emerald-700 dark:text-[#34D399]" />
                Search
              </button>

              <button
                type="button"
                onClick={handleVaultAction}
                aria-label={vaultLocked ? t.unlockFigures : t.lockFigures}
                className="glass-sub flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#10241B] dark:text-slate-100"
              >
                {vaultLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={() => openAuthModal('email', 'signup')}
                  className="flex h-8 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-emerald-700 px-2.5 text-[11px] font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  {t.signUp}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Scroll Area */}
        <main className="mx-auto w-full min-w-0 max-w-[1360px] flex-1 overflow-x-clip px-3 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
          {/* Example Preview Visual Banner for Every App Section */}
          <SectionShowcaseBanner section={activeSection} onAskAi={askAiWithPrompt} />

          {activeSection === 'overview' && (
            <OverviewDashboard
              catalog={catalog}
              appSettings={appSettings}
              plans={farmPlans}
              farmsCount={farms.length}
              marketPrices={marketPrices}
              usingSamplePrices={usingSamplePrices}
              plannerInputs={plannerInputs}
              masked={vaultLocked}
              isSignedIn={Boolean(user)}
              userName={profile?.displayName || user?.displayName || ''}
              onNavigate={goToSection}
              onOpenAuth={() => openAuthModal('google')}
              onOpenAskAi={() => setAiOpen(true)}
              onAskAi={askAiWithPrompt}
              liveFeeds={liveFeeds}
              onOpenLiveFeed={() => setLiveFeedOpen(true)}
            />
          )}

          {activeSection === 'hub' && (
            <AgriHubView
              onNavigate={goToSection}
              onAskAi={askAiWithPrompt}
              masked={vaultLocked}
            />
          )}

          {activeSection === 'farms' && (
            <MyFarmsView
              signedIn={Boolean(user)}
              loading={dataLoading}
              farms={farms}
              masked={vaultLocked}
              onOpenAuth={() => openAuthModal('email', 'signin')}
              onCreateFarm={handleCreateFarm}
              onUpdateFarm={handleUpdateFarm}
              onDeleteFarm={handleDeleteFarm}
              onSimulateFarm={handleSimulateFarm}
              onAskAi={askAiWithPrompt}
            />
          )}

          {activeSection === 'weather' && <LiveWeatherView onAskAi={askAiWithPrompt} />}

          {activeSection === 'prices' && (
            <MarketPricesView
              items={marketPrices}
              usingSample={usingSamplePrices}
              masked={vaultLocked}
              onAskAi={askAiWithPrompt}
            />
          )}

          {activeSection === 'planner' && (
            <PremiumFeatureGate
              featureKey="profit_simulator"
              workspace="farms"
              onViewPlans={() => goToSection('plans')}
              onAskAi={askAiWithPrompt}
            >
              <PlannerView
                inputs={plannerInputs}
                catalog={catalog}
                onChangeInputs={setPlannerInputs}
                onSavePlan={handleSavePlan}
                vaultLocked={vaultLocked}
                onRequestVaultAction={handleVaultAction}
                savingCropId={savingCropId}
                onOpenLab={() => goToSection('lab')}
                onAskAi={askAiWithPrompt}
              />
            </PremiumFeatureGate>
          )}

          {activeSection === 'calculator' && (
            <PremiumFeatureGate
              featureKey="crop_calculator"
              workspace="farms"
              onViewPlans={() => goToSection('plans')}
              onAskAi={askAiWithPrompt}
            >
              <CropCalculatorView onAskAi={askAiWithPrompt} masked={vaultLocked} />
            </PremiumFeatureGate>
          )}

          {activeSection === 'compare' && (
            <PremiumFeatureGate
              featureKey="compare_forecast"
              workspace="farms"
              onViewPlans={() => goToSection('plans')}
              onAskAi={askAiWithPrompt}
            >
              <CompareForecastView
                catalog={catalog}
                subsidies={subsidies}
                usingSampleSubsidies={usingSampleSubsidies}
                plannerInputs={plannerInputs}
                masked={vaultLocked}
                onOpenPlanner={() => goToSection('planner')}
                onAskAi={askAiWithPrompt}
              />
            </PremiumFeatureGate>
          )}

          {activeSection === 'irrigation' && (
            <PremiumFeatureGate
              featureKey="smart_irrigation"
              workspace="farms"
              onViewPlans={() => goToSection('plans')}
              onAskAi={askAiWithPrompt}
            >
              <SmartIrrigationView
                signedIn={Boolean(user)}
                uid={user?.uid ?? ''}
                farms={farms}
                sensors={sensors}
                events={irrigationEvents}
                onOpenAuth={() => openAuthModal('email', 'signin')}
                onReload={async () => {
                  if (user) await refreshUserRecords(user.uid);
                }}
                onToast={showToast}
              />
            </PremiumFeatureGate>
          )}

          {activeSection === 'lab' && (
            <PremiumFeatureGate
              featureKey="scenario_lab"
              workspace="farms"
              onViewPlans={() => goToSection('plans')}
              onAskAi={askAiWithPrompt}
            >
              <ScenarioLabView
                catalog={catalog}
                defaultAcres={plannerInputs.acres}
                masked={vaultLocked}
                onAskAi={askAiWithPrompt}
              />
            </PremiumFeatureGate>
          )}

          {activeSection === 'calendar' && <CropCalendarView onAskAi={askAiWithPrompt} />}

          {activeSection === 'tools' && (
            <FarmToolsView
              catalog={catalog}
              defaultAcres={plannerInputs.acres}
              masked={vaultLocked}
              onAskAi={askAiWithPrompt}
            />
          )}

          {activeSection === 'reports' && (
            <PremiumFeatureGate
              featureKey="advanced_reports"
              workspace="farms"
              onViewPlans={() => goToSection('plans')}
              onAskAi={askAiWithPrompt}
            >
              <ReportsView
                signedIn={Boolean(user)}
                userName={profile?.displayName || user?.email || user?.phoneNumber || 'Farmer'}
                plans={farmPlans}
                farms={farms}
                masked={vaultLocked}
                onOpenAuth={() => openAuthModal('email', 'signin')}
                onToast={showToast}
              />
            </PremiumFeatureGate>
          )}

          {activeSection === 'videos' && <DemoVideosView items={demoMedia} />}

          {activeSection === 'gallery' && <DemoGalleryView items={demoMedia} />}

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

          {activeSection === 'news' && (
            <LiveAgriNewsCard mode="full" onAskAi={askAiWithPrompt} />
          )}

          {activeSection === 'govt' && <GovtUpdatesView onAskAi={askAiWithPrompt} />}

          {activeSection === 'loans' && (
            <LoansSchemesView
              workspace="farms"
              onAskAi={askAiWithPrompt}
              masked={vaultLocked}
            />
          )}

          {activeSection === 'plans' && (
            <PremiumPlansView
              workspace="farms"
              onAskAi={askAiWithPrompt}
              onToast={showToast}
            />
          )}

          {activeSection === 'voices' && (
            <PremiumFeatureGate
              featureKey="voice_models"
              workspace={workspace}
              onViewPlans={() => goToSection(isValueAddedWorkspace ? 'va_plans' : 'plans')}
              onAskAi={askAiWithPrompt}
            >
              <VoiceModelPicker workspace={workspace} />
            </PremiumFeatureGate>
          )}

          {activeSection === 'guide' && (
            <HowToUseView workspace="farms" onNavigate={goToSection} />
          )}

          {activeSection === 'va_overview' && (
            <ValueAddedOverview
              masked={vaultLocked}
              userName={profile?.displayName || user?.displayName || ''}
              onNavigate={goToSection}
              onOpenAskAi={() => setAiOpen(true)}
              onAskAi={askAiWithPrompt}
              liveFeeds={liveFeeds}
              onOpenLiveFeed={() => setLiveFeedOpen(true)}
            />
          )}

          {activeSection === 'value_added' && (
            <AgriValueAddedView onAskAi={askAiWithPrompt} masked={vaultLocked} />
          )}

          {(
            [
              'va_hub',
              'va_units',
              'va_prices',
              'va_planner',
              'va_calculator',
              'va_compare',
              'va_drying',
              'va_lab',
              'va_calendar',
              'va_tools',
              'va_reports',
              'va_database',
              'va_sources',
            ] as VaModuleKey[]
          ).includes(activeSection as VaModuleKey) && (() => {
            const modEl = (
              <ValueAddedModulesView
                module={activeSection as VaModuleKey}
                onNavigate={goToSection}
                onAskAi={askAiWithPrompt}
                masked={vaultLocked}
              />
            );
            const vaGateKey = lockedSectionMap[activeSection];
            return vaGateKey ? (
              <PremiumFeatureGate
                featureKey={vaGateKey}
                workspace="value_added"
                onViewPlans={() => goToSection('va_plans')}
                onAskAi={askAiWithPrompt}
              >
                {modEl}
              </PremiumFeatureGate>
            ) : (
              modEl
            );
          })()}

          {activeSection === 'va_packaging' && (
            <PremiumFeatureGate
              featureKey="va_packaging_export"
              workspace="value_added"
              onViewPlans={() => goToSection('va_plans')}
              onAskAi={askAiWithPrompt}
            >
              <PackagingAndZeroWasteView onAskAi={askAiWithPrompt} masked={vaultLocked} />
            </PremiumFeatureGate>
          )}

          {activeSection === 'va_weather' && <DryerClimateView onAskAi={askAiWithPrompt} />}

          {activeSection === 'va_videos' && <ValueAddedVideosView />}

          {activeSection === 'va_gallery' && <ValueAddedGalleryView />}

          {activeSection === 'va_news' && (
            <FoodProcessingNewsView onAskAi={askAiWithPrompt} />
          )}

          {activeSection === 'va_govt' && <FoodProcessingGovtView />}

          {activeSection === 'va_loans' && (
            <LoansSchemesView
              workspace="value_added"
              onAskAi={askAiWithPrompt}
              masked={vaultLocked}
            />
          )}

          {activeSection === 'va_plans' && (
            <PremiumPlansView
              workspace="value_added"
              onAskAi={askAiWithPrompt}
              onToast={showToast}
            />
          )}

          {activeSection === 'va_guide' && (
            <HowToUseView workspace="value_added" onNavigate={goToSection} />
          )}

          {activeSection === 'support' && (
            <SupportAlertsView
              signedIn={Boolean(user)}
              uid={user?.uid ?? ''}
              defaultName={profile?.displayName || user?.email || ''}
              appSettings={appSettings}
              alerts={alerts}
              tickets={supportTickets}
              feedbacks={feedbacks}
              onOpenAuth={() => openAuthModal('email', 'signin')}
              onOpenVideos={() => goToSection(isValueAddedWorkspace ? 'va_videos' : 'videos')}
              onAskAi={askAiWithPrompt}
              onReload={async () => {
                if (user) await refreshUserRecords(user.uid);
              }}
              onToast={showToast}
              workspace={workspace}
            />
          )}

          {activeSection === 'styles' && (
            <PremiumFeatureGate
              featureKey="ui_styles"
              workspace={workspace}
              onViewPlans={() => goToSection(isValueAddedWorkspace ? 'va_plans' : 'plans')}
              onAskAi={askAiWithPrompt}
            >
              <StylesView onToast={showToast} workspace={workspace} />
            </PremiumFeatureGate>
          )}

          {activeSection === 'animations' && (
            <PremiumFeatureGate
              featureKey="ui_animations"
              workspace={workspace}
              onViewPlans={() => goToSection(isValueAddedWorkspace ? 'va_plans' : 'plans')}
              onAskAi={askAiWithPrompt}
            >
              <AnimationsView onToast={showToast} workspace={workspace} />
            </PremiumFeatureGate>
          )}

          {activeSection === 'account' && (
            <AccountView
              settings={appSettings}
              onSubmitInquiry={handleSubmitInquiry}
              onToast={showToast}
              workspace={workspace}
            />
          )}
        </main>

        {/* Minimal Frosted Footer */}
        <footer className="glass-panel-strong mt-8 border-t border-[#10241B]/10 px-4 py-5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300/80 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 text-center sm:flex-row sm:items-center sm:text-left">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-2.5">
              <img
                src={appLogo}
                alt="AgriProfit AI"
                referrerPolicy="no-referrer"
                className="h-5 w-5 shrink-0 rounded object-cover"
              />
              <p>
                <span className="font-semibold text-[#10241B] dark:text-white">
                  AgriProfit AI
                </span>{' '}
                — Estimates are planning benchmarks; verify live mandi rates before investing.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-end">
              <button
                type="button"
                onClick={() => goToSection(isValueAddedWorkspace ? 'va_sources' : 'sources')}
                className="cursor-pointer hover:text-[#10241B] dark:hover:text-white"
              >
                {isValueAddedWorkspace ? 'Food-Tech Sources' : t.navSources}
              </button>
              <button
                type="button"
                onClick={() => goToSection('account')}
                className="cursor-pointer hover:text-[#10241B] dark:hover:text-white"
              >
                {t.navAccount}
              </button>
              {appSettings.supportEmail && activeSection !== 'videos' && activeSection !== 'va_videos' && (
                <a
                  href={`mailto:${appSettings.supportEmail}`}
                  className="hover:text-[#10241B] dark:hover:text-white"
                >
                  {appSettings.supportEmail}
                </a>
              )}
            </div>
          </div>
        </footer>
      </div>

      {/* Auth Modal (Google Sign-In + Phone OTP) */}
      <AuthModal />

      {/* Global Universal Search Modal */}
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        navPages={[
          ...agriFarmsItems.map((i) => ({ id: i.id, label: i.label, group: 'Agri Farms' })),
          ...valueAddedItems.map((i) => ({ id: i.id, label: i.label, group: 'Value Added' })),
          ...commonNavItems.map((i) => ({ id: i.id, label: i.label, group: 'Settings' })),
        ]}
        onNavigate={goToSection}
        onAskAi={askAiWithPrompt}
      />

      {/* Real-Time Live Feed Upload & Custom Tab Attributes Modal */}
      <LiveFeedUploaderModal
        open={liveFeedOpen}
        onClose={() => setLiveFeedOpen(false)}
        workspace={workspace}
        items={liveFeeds}
        onToast={showToast}
        onAskAi={askAiWithPrompt}
      />

      {/* Vault PIN Unlock Modal */}
      {pinModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleUnlockPin}
            className="glass-panel-strong w-full max-w-xs space-y-4 rounded-2xl border border-white/20 p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-[#10241B] dark:text-white">
              <Lock className="h-4 w-4 text-amber-700 dark:text-[#E8A838]" />
              <h3 className="font-display text-base font-bold">Unlock Farm Vault</h3>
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
              className="glass-sub h-11 w-full rounded-xl px-3 text-center font-mono text-base tracking-widest text-[#10241B] focus:border-emerald-700 focus:outline-none dark:text-white dark:focus:border-[#34D399]"
            />
            {pinError && <p className="text-xs text-rose-600 dark:text-rose-400">{pinError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="glass-sub cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Context-Aware Ask AI Assistant */}
      <AskAIWidget
        catalog={catalog}
        activeSection={activeSection}
        sectionLabel={activeNav.label}
        dashboardContext={dashboardContext}
        workspace={workspace}
        plannerInputs={plannerInputs}
        open={aiOpen}
        onOpenChange={setAiOpen}
        queuedPrompt={queuedAiPrompt}
        onQueuedPromptConsumed={() => setQueuedAiPrompt(null)}
        onViewPlans={() => goToSection(isValueAddedWorkspace ? 'va_plans' : 'plans')}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="liquid-toast fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl px-4 py-3 text-center text-sm font-semibold sm:left-4 sm:w-auto sm:translate-x-0 sm:text-left"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
