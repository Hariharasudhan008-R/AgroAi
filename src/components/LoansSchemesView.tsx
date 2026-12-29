import { useMemo, useState } from 'react';
import {
  BadgePercent,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  Landmark,
  Search,
  Sparkles,
  Store,
  Wallet,
} from 'lucide-react';
import {
  FARMS_LOANS_SCHEMES,
  VALUE_ADDED_LOANS_SCHEMES,
  type LoanProviderType,
  type LoanSchemeRecord,
} from '../data/loansAndSchemesData';
import { HistoricalUpdatesPanel } from './HistoricalUpdatesPanel';

interface LoansSchemesViewProps {
  workspace: 'farms' | 'value_added';
  onAskAi: (prompt: string) => void;
  masked?: boolean;
}

function formatINR(value: number, masked?: boolean): string {
  if (masked) return '₹ ••••••';
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function LoansSchemesView({ workspace, onAskAi, masked }: LoansSchemesViewProps) {
  const isVA = workspace === 'value_added';
  const schemes = isVA ? VALUE_ADDED_LOANS_SCHEMES : FARMS_LOANS_SCHEMES;

  const [providerFilter, setProviderFilter] = useState<'all' | LoanProviderType>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(schemes[0]?.id ?? null);

  // Interactive EMI & Subsidy Net-Cost Calculator
  const [calcAmount, setCalcAmount] = useState<number>(isVA ? 1000000 : 500000);
  const [calcRate, setCalcRate] = useState<number>(isVA ? 9.5 : 4.0);
  const [calcYears, setCalcYears] = useState<number>(isVA ? 5 : 3);
  const [calcSubsidyPct, setCalcSubsidyPct] = useState<number>(isVA ? 35 : 0);
  const [calcLabel, setCalcLabel] = useState<string>(
    isVA ? 'PMFME Food Unit Sample (35% Grant)' : 'KCC Crop Loan Sample (4% Rate)',
  );

  const counts = useMemo(() => {
    return {
      all: schemes.length,
      bank: schemes.filter((s) => s.provider === 'bank').length,
      government: schemes.filter((s) => s.provider === 'government').length,
      private: schemes.filter((s) => s.provider === 'private').length,
    };
  }, [schemes]);

  const filteredSchemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schemes.filter((item) => {
      if (providerFilter !== 'all' && item.provider !== providerFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.agency.toLowerCase().includes(q) ||
        item.purpose.toLowerCase().includes(q) ||
        item.interestOrSubsidy.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [schemes, providerFilter, search]);

  const emiResult = useMemo(() => {
    const principal = Math.max(0, calcAmount);
    const subsidySaved = (principal * Math.min(100, Math.max(0, calcSubsidyPct))) / 100;
    const netLoan = Math.max(0, principal - subsidySaved);
    const months = Math.max(1, Math.round(calcYears * 12));
    const monthlyRate = Math.max(0, calcRate) / 12 / 100;

    if (netLoan === 0) {
      return { subsidySaved, netLoan: 0, emi: 0, totalInterest: 0, totalPayable: 0 };
    }
    if (monthlyRate === 0) {
      return {
        subsidySaved,
        netLoan,
        emi: netLoan / months,
        totalInterest: 0,
        totalPayable: netLoan,
      };
    }
    const factor = Math.pow(1 + monthlyRate, months);
    const emi = (netLoan * monthlyRate * factor) / (factor - 1);
    const totalPayable = emi * months;
    const totalInterest = Math.max(0, totalPayable - netLoan);
    return { subsidySaved, netLoan, emi, totalInterest, totalPayable };
  }, [calcAmount, calcRate, calcYears, calcSubsidyPct]);

  function loadSchemeIntoCalculator(item: LoanSchemeRecord) {
    setCalcAmount(item.maxAmountValue);
    setCalcRate(item.sampleRatePct);
    setCalcYears(item.sampleTenureYears);
    setCalcSubsidyPct(item.sampleSubsidyPct);
    setCalcLabel(item.title);
    const el = document.getElementById('loan-emi-calc');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const accentBadge = isVA
    ? 'text-amber-700 dark:text-amber-300'
    : 'text-emerald-700 dark:text-[#34D399]';
  const accentBtn = isVA
    ? 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-400 dark:text-[#060E0B] dark:hover:bg-amber-300'
    : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]';
  const accentRing = isVA ? 'ring-amber-500/45' : 'ring-emerald-500/45';

  const providerBadgeStyle = (p: LoanProviderType) => {
    if (p === 'bank') {
      return 'bg-sky-500/15 text-sky-800 border-sky-500/25 dark:text-sky-300';
    }
    if (p === 'government') {
      return 'bg-emerald-500/15 text-emerald-800 border-emerald-500/25 dark:text-[#34D399]';
    }
    return 'bg-violet-500/15 text-violet-800 border-violet-500/25 dark:text-violet-300';
  };

  const providerLabel = (p: LoanProviderType) => {
    if (p === 'bank') return 'Bank Loan';
    if (p === 'government') return 'Govt Scheme';
    return 'Private / NBFC';
  };

  const providerIcon = (p: LoanProviderType) => {
    if (p === 'bank') return <Building2 className="h-3.5 w-3.5" />;
    if (p === 'government') return <Landmark className="h-3.5 w-3.5" />;
    return <Store className="h-3.5 w-3.5" />;
  };

  return (
    <div className="min-w-0 space-y-6">
      {/* Header Hero */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <p className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${accentBadge}`}>
              <Wallet className="h-4 w-4" />
              {isVA ? 'Agri Value Added Finance Hub' : 'Agri Farms Finance Hub'} · Bank · Govt · Private
            </p>
            <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white sm:text-3xl">
              {isVA
                ? 'Food Processing Loans, Subsidies & Private Credit'
                : 'Farming Loans, Govt Subsidies & Private Agri Credit'}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {isVA
                ? 'Compare Bank SME loans, Government schemes (PMFME 35%, PMEGP, CGTMSE, ODOP, APEDA), and Private NBFCs/co-packers strictly for value-added food businesses.'
                : 'Compare Bank loans (KCC, SBI, HDFC, ICICI, Axis, NABARD), Government schemes (PM-KISAN, PMFBY, PMKSY, PM-KUSUM, AIF, SMAM, MIDH), and Private agritech lenders strictly for farming.'}
            </p>
          </div>

          <div className="glass-sub grid shrink-0 grid-cols-2 gap-3 rounded-2xl p-3.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            <div className="px-2">
              <p className={`font-mono text-xl font-bold ${accentBadge}`}>{counts.all}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Schemes</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-sky-700 dark:text-sky-300">{counts.bank}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Bank Loans</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-emerald-700 dark:text-[#34D399]">{counts.government}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Govt Subsidies</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-violet-700 dark:text-violet-300">{counts.private}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Private / NBFC</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive EMI & Subsidy Net-Cost Calculator */}
      <section id="loan-emi-calc" className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#10241B] dark:text-white">
              <Calculator className={`h-5 w-5 ${accentBadge}`} />
              EMI &amp; Subsidy Net-Cost Calculator
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Active preset: <span className="font-semibold text-[#10241B] dark:text-white">{calcLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskAi(
                isVA
                  ? `Compare the best loan/subsidy combo in India for a ₹${calcAmount.toLocaleString('en-IN')} food processing value-added unit with ${calcSubsidyPct}% subsidy. Tell me PMFME vs PMEGP vs CGTMSE vs Bank loan pros & cons.`
                  : `Compare the best loan/subsidy combo in India for a ₹${calcAmount.toLocaleString('en-IN')} farming project (KCC vs AIF vs PMKSY vs PM-KUSUM vs NBFC). List eligibility and document checklist.`,
              )
            }
            className={`glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${accentBtn}`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI Best Loan Mix
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="glass-sub block rounded-xl p-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Project / Loan Amount (₹)
              </span>
              <input
                type="number"
                min={0}
                step={25000}
                value={calcAmount}
                onChange={(e) => setCalcAmount(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full bg-transparent font-mono text-lg font-bold text-[#10241B] focus:outline-none dark:text-white"
              />
            </label>

            <label className="glass-sub block rounded-xl p-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Govt Subsidy / Grant (%)
              </span>
              <input
                type="number"
                min={0}
                max={100}
                step={5}
                value={calcSubsidyPct}
                onChange={(e) => setCalcSubsidyPct(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                className="mt-1 w-full bg-transparent font-mono text-lg font-bold text-emerald-700 focus:outline-none dark:text-[#34D399]"
              />
            </label>

            <label className="glass-sub block rounded-xl p-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Interest Rate (% p.a.)
              </span>
              <input
                type="number"
                min={0}
                max={36}
                step={0.25}
                value={calcRate}
                onChange={(e) => setCalcRate(Math.min(36, Math.max(0, Number(e.target.value) || 0)))}
                className="mt-1 w-full bg-transparent font-mono text-lg font-bold text-[#10241B] focus:outline-none dark:text-white"
              />
            </label>

            <label className="glass-sub block rounded-xl p-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Tenure (Years)
              </span>
              <input
                type="number"
                min={1}
                max={20}
                step={1}
                value={calcYears}
                onChange={(e) => setCalcYears(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                className="mt-1 w-full bg-transparent font-mono text-lg font-bold text-[#10241B] focus:outline-none dark:text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="glass-sub flex flex-col justify-between rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Subsidy Saved
              </span>
              <p className="mt-1 font-mono text-lg font-extrabold text-emerald-700 dark:text-[#34D399]">
                {formatINR(emiResult.subsidySaved, masked)}
              </p>
            </div>
            <div className="glass-sub flex flex-col justify-between rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Net Loan Needed
              </span>
              <p className="mt-1 font-mono text-lg font-extrabold text-[#10241B] dark:text-white">
                {formatINR(emiResult.netLoan, masked)}
              </p>
            </div>
            <div className={`glass-sub flex flex-col justify-between rounded-xl p-3.5 ring-1 ${accentRing}`}>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Estimated Monthly EMI
              </span>
              <p className={`mt-1 font-mono text-xl font-extrabold ${accentBadge}`}>
                {formatINR(emiResult.emi, masked)}
              </p>
            </div>
            <div className="glass-sub flex flex-col justify-between rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Total Interest
              </span>
              <p className="mt-1 font-mono text-lg font-extrabold text-amber-700 dark:text-amber-300">
                {formatINR(emiResult.totalInterest, masked)}
              </p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          Planning estimate only. Final interest rates, processing fees, moratorium periods, and subsidy eligibility depend on your bank/state portal appraisal.
        </p>
      </section>

      {/* Filter Tabs + Search */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'bank', label: `Bank Loans (${counts.bank})` },
                { id: 'government', label: `Govt Schemes (${counts.government})` },
                { id: 'private', label: `Private / NBFC (${counts.private})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProviderFilter(tab.id)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  providerFilter === tab.id
                    ? `${accentBtn} shadow-sm`
                    : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isVA ? 'Search PMFME, SBI, SIDBI, ONDC...' : 'Search KCC, AIF, PMKSY, HDFC...'}
              className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs font-medium text-[#10241B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:text-white"
            />
          </div>
        </div>

        {/* Schemes Grid */}
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredSchemes.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <article
                key={item.id}
                className={`glass-panel flex min-w-0 flex-col justify-between gap-3 rounded-2xl p-5 transition hover:shadow-lg ${
                  isOpen ? `ring-1 ${accentRing}` : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Provider Tag & Max Amount */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${providerBadgeStyle(item.provider)}`}
                    >
                      {providerIcon(item.provider)}
                      {providerLabel(item.provider)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <BadgePercent className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                      {item.tenure}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.agency}
                    </p>
                  </div>

                  {/* Key Numbers Strip */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="glass-sub rounded-xl px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Max Limit / Benefit
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#10241B] dark:text-white">
                        {masked ? '₹ ••••••' : item.maxAmount}
                      </p>
                    </div>
                    <div className="glass-sub rounded-xl px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Interest / Subsidy
                      </p>
                      <p className={`mt-0.5 text-xs font-bold ${accentBadge}`}>
                        {item.interestOrSubsidy}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.purpose}
                  </p>

                  {/* Highlights */}
                  <div className="flex flex-wrap gap-1.5">
                    {item.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900/5 px-2 py-1 text-[11px] font-medium text-[#10241B] dark:bg-white/10 dark:text-slate-200"
                      >
                        <CheckCircle2 className={`h-3 w-3 shrink-0 ${accentBadge}`} />
                        {h}
                      </span>
                    ))}
                  </div>

                  {/* Expandable Eligibility & Documents */}
                  {isOpen && (
                    <div className="space-y-3 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="glass-sub rounded-xl p-3">
                          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#10241B] dark:text-white">
                            <CheckCircle2 className={`h-3.5 w-3.5 ${accentBadge}`} />
                            Eligibility
                          </p>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {item.eligibility.map((e) => (
                              <li key={e} className="leading-snug">• {e}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="glass-sub rounded-xl p-3">
                          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#10241B] dark:text-white">
                            <FileCheck2 className={`h-3.5 w-3.5 ${accentBadge}`} />
                            Documents Checklist
                          </p>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {item.documents.map((d) => (
                              <li key={d} className="leading-snug">• {d}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                        <strong>Smart Tip:</strong> {item.applyTip}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                      className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#10241B] dark:text-white"
                    >
                      {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      {isOpen ? 'Hide Checklist' : 'Eligibility & Docs'}
                    </button>

                    <button
                      type="button"
                      onClick={() => loadSchemeIntoCalculator(item)}
                      className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#10241B] dark:text-white"
                    >
                      <Calculator className={`h-3.5 w-3.5 ${accentBadge}`} />
                      Estimate EMI
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(
                          `Give me step-by-step application guidance for "${item.title}" (${item.agency}). Who is eligible, what documents are needed, and how can I avoid rejection?`,
                        )
                      }
                      className={`glass-sheen inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${accentBtn}`}
                    >
                      <Sparkles className="h-3 w-3" />
                      Ask AI
                    </button>
                    <a
                      href={item.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-sub inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#10241B] hover:underline dark:text-white"
                    >
                      Portal
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredSchemes.length === 0 && (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            No loan or subsidy scheme matches your search. Clear the filter to view all {schemes.length} options.
          </div>
        )}
      </section>

      {/* 15-Year Historical Archive (2012–2026) & Live Auto-Updates */}
      <HistoricalUpdatesPanel workspace={workspace} onAskAi={onAskAi} />
    </div>
  );
}
