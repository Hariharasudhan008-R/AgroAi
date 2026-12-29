import { useState } from 'react';
import {
  Check,
  Crown,
  Lock,
  PauseCircle,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  PREMIUM_FEATURES_TEMPORARILY_DISABLED,
  PREMIUM_FEATURE_MAP,
  SUBSCRIPTIONS_TEMPORARILY_DISABLED,
  TIER_LABELS,
  getPlansForWorkspace,
  type BillingCycle,
  type PlanOption,
  type SubscriptionTierId,
  type WorkspaceKind,
} from '../lib/subscriptionConfig';
import { PremiumLockBadge } from './PremiumFeatureGate';

interface PremiumPlansViewProps {
  workspace: WorkspaceKind;
  onAskAi?: (prompt: string) => void;
  onToast?: (msg: string) => void;
}

export function PremiumPlansView({ workspace, onAskAi, onToast }: PremiumPlansViewProps) {
  const isVA = workspace === 'value_added';
  const plans = getPlansForWorkspace(workspace);

  const [cycleView, setCycleView] = useState<'monthly' | 'yearly' | 'all'>('monthly');
  const [selectedOptionByTier, setSelectedOptionByTier] = useState<Record<string, string>>({});

  const workspaceFeatures = Object.values(PREMIUM_FEATURE_MAP).filter(
    (f) => f.workspace === 'both' || f.workspace === workspace,
  );

  function getActiveOption(tierId: SubscriptionTierId, options: [PlanOption, PlanOption]): PlanOption {
    const picked = selectedOptionByTier[`${tierId}_${cycleView}`];
    return options.find((o) => o.id === picked) ?? options[0];
  }

  function handleSubscribeAttempt(tierName: string, option: PlanOption) {
    if (SUBSCRIPTIONS_TEMPORARILY_DISABLED) {
      onToast?.(
        `Subscriptions are temporarily disabled. ${isVA ? 'Value Added' : 'Agri Farms'} ${tierName} (${option.label}) will open soon.`,
      );
    }
  }

  const accentText = isVA
    ? 'text-amber-700 dark:text-[#F6D38A]'
    : 'text-emerald-700 dark:text-[#34D399]';
  const accentBg = isVA
    ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
    : 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]';

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className={`mb-1 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${accentText}`}>
            <Crown className="h-3.5 w-3.5" />
            {isVA ? 'Agri Value Added' : 'Agri Farms'} · Separate Subscriptions
          </p>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {isVA ? 'Value Added Plans & Premium' : 'Agri Farms Plans & Premium'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            3 separate tiers (<strong>Premium</strong>, <strong>Pro</strong>, and <strong>Pro Plus</strong>) — each with <strong>2 Monthly plans</strong> and <strong>2 Yearly plans</strong> exclusively for{' '}
            {isVA ? 'Agri Value Added processing units' : 'Agri Farms crop & farm operations'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onAskAi && (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Compare the 3 ${isVA ? 'Agri Value Added' : 'Agri Farms'} tiers (Premium, Pro, Pro Plus) with their 2 monthly and 2 yearly plan options and tell me which one fits my budget best.`,
                )
              }
              className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI Plan Advisor
            </button>
          )}
        </div>
      </div>

      {/* Master Temporary Disable Status Banner */}
      {(SUBSCRIPTIONS_TEMPORARILY_DISABLED || PREMIUM_FEATURES_TEMPORARILY_DISABLED) && (
        <div className="glass-panel-strong flex flex-col gap-3 rounded-2xl border border-amber-500/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-[#F6D38A]">
              <PauseCircle className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#10241B] dark:text-white">
                Subscriptions &amp; Premium Features — Temporarily Disabled
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Checkout and all locked premium capabilities are currently paused during rollout. Plan details remain visible so you can review tiers ahead of launch.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
              <PauseCircle className="h-3 w-3" />
              Subscribe: Paused
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-800 dark:text-[#F6D38A]">
              <Lock className="h-3 w-3" />
              Premium: Locked
            </span>
          </div>
        </div>
      )}

      {/* Billing Cycle Filter (Mobile Horizontal Scroll Safe) */}
      <div className="liquid-scroll-x flex items-center gap-2 pb-1">
        {(
          [
            { id: 'monthly', label: 'Monthly Plans (2 per Tier)' },
            { id: 'yearly', label: 'Yearly Plans (2 per Tier)' },
            { id: 'all', label: 'Compare All (2 Monthly + 2 Yearly)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCycleView(tab.id)}
            className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${
              cycleView === tab.id
                ? `${accentBg} shadow-md`
                : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3 Separate Tier Cards: Premium, Pro, Pro Plus */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {plans.map((tier) => {
          const isPro = tier.id === 'pro';
          const isProPlus = tier.id === 'pro_plus';
          const activeCycle: BillingCycle = cycleView === 'yearly' ? 'yearly' : 'monthly';
          const options = activeCycle === 'yearly' ? tier.yearlyPlans : tier.monthlyPlans;
          const activeOpt = getActiveOption(tier.id, options);

          return (
            <article
              key={tier.id}
              className={`glass-panel cv-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 ${
                tier.popular
                  ? isVA
                    ? 'ring-2 ring-amber-500/50'
                    : 'ring-2 ring-emerald-500/50'
                  : ''
              }`}
            >
              <div className="space-y-4">
                {/* Tier Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-extrabold text-[#10241B] dark:text-white">
                        {tier.name}
                      </h2>
                      {tier.popular && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${accentBg}`}>
                          Popular
                        </span>
                      )}
                      {isProPlus && (
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:text-[#F6D38A]">
                          Full Suite
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {tier.tagline}
                    </p>
                  </div>
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      isProPlus
                        ? 'bg-amber-500/20 text-amber-700 dark:text-[#F6D38A]'
                        : isPro
                          ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
                          : 'bg-emerald-500/20 text-emerald-700 dark:text-[#34D399]'
                    }`}
                  >
                    {isProPlus ? (
                      <Crown className="h-5 w-5" />
                    ) : isPro ? (
                      <Zap className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    )}
                  </span>
                </div>

                {/* Plan Options (2 Monthly & 2 Yearly) */}
                {cycleView === 'all' ? (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Monthly (2 Plans)
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                        {tier.monthlyPlans.map((opt) => (
                          <div key={opt.id} className="glass-sub rounded-xl p-2.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate text-[11px] font-bold text-[#10241B] dark:text-white">
                                {opt.label}
                              </span>
                              {opt.badge && (
                                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 dark:text-[#34D399]">
                                  {opt.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-mono text-base font-extrabold text-[#10241B] dark:text-white">
                              ₹{opt.priceInr.toLocaleString('en-IN')}
                              <span className="ml-1 text-[10px] font-medium text-slate-500">/mo</span>
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              {opt.durationLabel}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Yearly (2 Plans)
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                        {tier.yearlyPlans.map((opt) => (
                          <div key={opt.id} className="glass-sub rounded-xl p-2.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate text-[11px] font-bold text-[#10241B] dark:text-white">
                                {opt.label}
                              </span>
                              {opt.savingsNote && (
                                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 dark:text-[#F6D38A]">
                                  {opt.savingsNote}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-mono text-base font-extrabold text-[#10241B] dark:text-white">
                              ₹{opt.priceInr.toLocaleString('en-IN')}
                              <span className="ml-1 text-[10px] font-medium text-slate-500">/yr</span>
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              {opt.durationLabel}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {options.map((opt) => {
                        const selected = activeOpt.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedOptionByTier((prev) => ({
                                ...prev,
                                [`${tier.id}_${cycleView}`]: opt.id,
                              }))
                            }
                            className={`cursor-pointer rounded-xl border p-2.5 text-left transition ${
                              selected
                                ? isVA
                                  ? 'border-amber-500/60 bg-amber-500/15'
                                  : 'border-emerald-500/60 bg-emerald-500/15'
                                : 'glass-sub border-transparent hover:bg-white/60 dark:hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate text-[10px] font-bold text-[#10241B] dark:text-white">
                                {opt.label}
                              </span>
                            </div>
                            <p className="mt-1 font-mono text-sm font-extrabold text-[#10241B] dark:text-white">
                              ₹{opt.priceInr.toLocaleString('en-IN')}
                            </p>
                            {opt.savingsNote ? (
                              <span className="text-[9px] font-bold text-emerald-700 dark:text-[#34D399]">
                                {opt.savingsNote}
                              </span>
                            ) : (
                              <span className="text-[9px] text-slate-500 dark:text-slate-400">
                                {opt.durationLabel}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-3xl font-extrabold tabular-nums text-[#10241B] dark:text-white">
                          ₹{activeOpt.priceInr.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          / {activeCycle === 'yearly' ? 'year' : 'month'} ({activeOpt.label})
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Feature Checklist */}
                <ul className="space-y-2 border-t border-[#10241B]/10 pt-4 text-xs dark:border-white/10">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
                      <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${accentText}`} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button (Disabled when Subscriptions Temporarily Disabled) */}
              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  disabled={SUBSCRIPTIONS_TEMPORARILY_DISABLED}
                  onClick={() => handleSubscribeAttempt(tier.name, activeOpt)}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${
                    SUBSCRIPTIONS_TEMPORARILY_DISABLED
                      ? 'cursor-not-allowed border border-amber-500/35 bg-amber-500/12 text-amber-800 opacity-85 dark:text-[#F6D38A]'
                      : `${accentBg} glass-sheen cursor-pointer shadow-md`
                  }`}
                >
                  {SUBSCRIPTIONS_TEMPORARILY_DISABLED ? (
                    <>
                      <PauseCircle className="h-4 w-4" />
                      Subscribe (Temporarily Disabled)
                    </>
                  ) : (
                    <>
                      <Crown className="h-4 w-4" />
                      Subscribe to {tier.name}
                    </>
                  )}
                </button>
                <p className="text-center text-[10px] text-slate-500 dark:text-slate-400">
                  Separate {isVA ? 'Agri Value Added' : 'Agri Farms'} billing · Locked until enabled
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Locked Premium Features Matrix */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#10241B] dark:text-white">
              <Lock className={`h-4 w-4 ${accentText}`} />
              Locked Premium Features ({isVA ? 'Agri Value Added' : 'Agri Farms'})
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              These features are locked behind their required tier and are temporarily disabled while subscriptions are paused.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {workspaceFeatures.map((feat) => (
            <div
              key={feat.key}
              className="glass-sub flex flex-col justify-between gap-2 rounded-2xl p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-[#10241B] dark:text-white">{feat.title}</p>
                <PremiumLockBadge tier={feat.requiredTier} compact />
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {feat.summary}
              </p>
              <div className="flex items-center gap-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                <PauseCircle className="h-3.5 w-3.5" />
                Locked · Requires {TIER_LABELS[feat.requiredTier]} (Temporarily Disabled)
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
