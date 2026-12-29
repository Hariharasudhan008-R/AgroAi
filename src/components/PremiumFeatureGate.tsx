import { Crown, Lock, PauseCircle, Sparkles } from 'lucide-react';
import {
  PREMIUM_FEATURES_TEMPORARILY_DISABLED,
  PREMIUM_FEATURE_MAP,
  SUBSCRIPTIONS_TEMPORARILY_DISABLED,
  TIER_LABELS,
  isFeatureBlocked,
  type PremiumFeatureKey,
  type SubscriptionTierId,
  type WorkspaceKind,
} from '../lib/subscriptionConfig';

export function PremiumLockBadge({
  tier,
  compact = false,
}: {
  tier: SubscriptionTierId;
  compact?: boolean;
}) {
  const tone =
    tier === 'pro_plus'
      ? 'bg-amber-500/20 text-amber-800 dark:text-[#F6D38A] border-amber-500/35'
      : tier === 'pro'
        ? 'bg-sky-500/18 text-sky-800 dark:text-sky-300 border-sky-500/35'
        : 'bg-emerald-500/18 text-emerald-800 dark:text-[#34D399] border-emerald-500/35';

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-bold uppercase tracking-wide ${tone} ${
        compact ? 'text-[9px]' : 'text-[10px]'
      }`}
    >
      <Lock className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      {TIER_LABELS[tier]}
    </span>
  );
}

interface PremiumFeatureGateProps {
  featureKey: PremiumFeatureKey;
  workspace: WorkspaceKind;
  onViewPlans: () => void;
  onAskAi?: (prompt: string) => void;
  children: React.ReactNode;
}

export function PremiumFeatureGate({
  featureKey,
  workspace,
  onViewPlans,
  onAskAi,
  children,
}: PremiumFeatureGateProps) {
  const meta = PREMIUM_FEATURE_MAP[featureKey];
  const blocked = isFeatureBlocked(featureKey, workspace);

  if (!blocked) return <>{children}</>;

  const isVA = workspace === 'value_added';

  return (
    <div className="space-y-4">
      <div className="glass-panel-strong relative overflow-hidden rounded-3xl border border-amber-500/30 p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <PremiumLockBadge tier={meta.requiredTier} />
              {PREMIUM_FEATURES_TEMPORARILY_DISABLED && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                  <PauseCircle className="h-3 w-3" />
                  Temporarily Disabled
                </span>
              )}
              <span className="glass-sub rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                {isVA ? 'Agri Value Added' : 'Agri Farms'}
              </span>
            </div>

            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#10241B] dark:text-white sm:text-2xl">
              <Lock className="h-5 w-5 shrink-0 text-amber-600 dark:text-[#F6D38A]" />
              {meta.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {meta.summary}
            </p>
            <p className="text-xs font-medium text-amber-800 dark:text-[#F6D38A]">
              {PREMIUM_FEATURES_TEMPORARILY_DISABLED || SUBSCRIPTIONS_TEMPORARILY_DISABLED
                ? `Requires ${TIER_LABELS[meta.requiredTier]} plan. Subscriptions and this premium feature are currently temporarily disabled.`
                : `Upgrade to ${TIER_LABELS[meta.requiredTier]} to unlock this feature.`}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onViewPlans}
              className="glass-sheen inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#10241B] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-90 dark:bg-[#34D399] dark:text-[#060E0B]"
            >
              <Crown className="h-4 w-4" />
              View {isVA ? 'VA' : 'Farms'} Plans
            </button>
            {onAskAi && (
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `Tell me what "${meta.title}" does in ${isVA ? 'Agri Value Added' : 'Agri Farms'} and which ${TIER_LABELS[meta.requiredTier]} plan includes it.`,
                  )
                }
                className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Blurred, non-interactive locked preview of the feature behind the gate */}
      <div className="relative overflow-hidden rounded-3xl">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none opacity-45 blur-[2px] saturate-75"
        >
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/15 backdrop-blur-[1px]">
          <div className="glass-panel-strong flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-[#10241B] shadow-xl dark:text-white">
            <Lock className="h-4 w-4 text-amber-600 dark:text-[#F6D38A]" />
            Locked · {TIER_LABELS[meta.requiredTier]} Required (Temporarily Disabled)
          </div>
        </div>
      </div>
    </div>
  );
}
