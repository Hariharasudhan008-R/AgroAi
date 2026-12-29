import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  History,
  Package,
  Search,
  Sparkles,
  Sprout,
  Wallet,
  X,
} from 'lucide-react';
import { AGRI_OPTIONS } from '../data/agriOptions';
import { VALUE_ADDED_ITEMS } from '../data/agriValueAddedData';
import { FARMS_LOANS_SCHEMES, VALUE_ADDED_LOANS_SCHEMES } from '../data/loansAndSchemesData';
import { FARMS_15YR_ARCHIVE, VA_15YR_ARCHIVE } from '../data/historicalArchiveData';
import { HOW_TO_USE_STEPS } from '../data/howToUseGuide';
import { VA_HOW_TO_USE_STEPS } from '../data/vaHowToUseGuide';
import type { AppSection } from '../types';

type SearchKind = 'all' | 'page' | 'crop' | 'value_added' | 'loan' | 'archive' | 'guide';

interface SearchEntry {
  id: string;
  kind: Exclude<SearchKind, 'all'>;
  title: string;
  subtitle: string;
  section: AppSection;
  badge: string;
  searchBlob: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  navPages: { id: AppSection; label: string; group: string }[];
  onNavigate: (section: AppSection) => void;
  onAskAi: (prompt: string) => void;
}

export function GlobalSearchModal({
  open,
  onClose,
  navPages,
  onNavigate,
  onAskAi,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<SearchKind>('all');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setKind('all');
    }
  }, [open]);

  const index = useMemo<SearchEntry[]>(() => {
    const pages: SearchEntry[] = navPages.map((p) => ({
      id: `pg_${p.id}_${p.group}`,
      kind: 'page',
      title: p.label,
      subtitle: p.group,
      section: p.id,
      badge: p.group,
      searchBlob: `${p.label} ${p.group} ${p.id}`.toLowerCase(),
    }));

    const crops: SearchEntry[] = AGRI_OPTIONS.map((c) => ({
      id: `cr_${c.id}`,
      kind: 'crop',
      title: c.name,
      subtitle: `${c.type === 'crop' ? 'Indian Crop' : 'Agri Venture'} · ${c.highlight}`,
      section: 'calculator',
      badge: 'Agri Farms',
      searchBlob: `${c.name} ${c.type} ${c.highlight} ${c.states.join(' ')} ${c.soils.join(' ')}`.toLowerCase(),
    }));

    const vaProducts: SearchEntry[] = VALUE_ADDED_ITEMS.map((v) => ({
      id: `va_${v.id}`,
      kind: 'value_added',
      title: v.name,
      subtitle: `${v.valueAddedProducts.slice(0, 2).join(', ')} · ${v.valueMultiplierLabel}`,
      section: 'value_added',
      badge: 'Value Added',
      searchBlob: `${v.name} ${v.tamilName} ${v.kind} ${v.processCategory} ${v.topStates} ${v.valueAddedProducts.join(' ')} ${v.fssaiAndPackaging} ${v.exportAndMarketTip}`.toLowerCase(),
    }));

    const farmLoans: SearchEntry[] = FARMS_LOANS_SCHEMES.map((l) => ({
      id: `fl_${l.id}`,
      kind: 'loan',
      title: l.title,
      subtitle: `${l.agency} · ${l.interestOrSubsidy}`,
      section: 'loans',
      badge: `Farms · ${l.provider.toUpperCase()}`,
      searchBlob: `${l.title} ${l.agency} ${l.provider} ${l.purpose} ${l.maxAmount}`.toLowerCase(),
    }));

    const vaLoans: SearchEntry[] = VALUE_ADDED_LOANS_SCHEMES.map((l) => ({
      id: `vl_${l.id}`,
      kind: 'loan',
      title: l.title,
      subtitle: `${l.agency} · ${l.interestOrSubsidy}`,
      section: 'va_loans',
      badge: `VA · ${l.provider.toUpperCase()}`,
      searchBlob: `${l.title} ${l.agency} ${l.provider} ${l.purpose} ${l.maxAmount}`.toLowerCase(),
    }));

    const archive: SearchEntry[] = [...FARMS_15YR_ARCHIVE, ...VA_15YR_ARCHIVE].map((a) => ({
      id: `ar_${a.id}`,
      kind: 'archive',
      title: `${a.year} · ${a.title}`,
      subtitle: `${a.source} — ${a.impact}`,
      section: a.workspace === 'value_added' ? 'va_overview' : 'overview',
      badge: a.workspace === 'value_added' ? 'VA Archive' : 'Farms Archive',
      searchBlob: `${a.year} ${a.title} ${a.source} ${a.impact} ${a.category}`.toLowerCase(),
    }));

    const guides: SearchEntry[] = [
      ...HOW_TO_USE_STEPS.map((s) => ({
        id: `gf_${s.id}`,
        kind: 'guide' as const,
        title: `Farms Guide #${s.step}: ${s.title}`,
        subtitle: s.summary,
        section: (s.targetSection || 'guide') as AppSection,
        badge: 'Farms Guide',
        searchBlob: `${s.title} ${s.summary} ${s.details.join(' ')}`.toLowerCase(),
      })),
      ...VA_HOW_TO_USE_STEPS.map((s) => ({
        id: `gv_${s.id}`,
        kind: 'guide' as const,
        title: `VA Guide #${s.step}: ${s.title}`,
        subtitle: s.summary,
        section: (s.targetSection || 'va_guide') as AppSection,
        badge: 'VA Guide',
        searchBlob: `${s.title} ${s.summary} ${s.details.join(' ')}`.toLowerCase(),
      })),
    ];

    return [...pages, ...farmLoans, ...vaLoans, ...crops, ...vaProducts, ...archive, ...guides];
  }, [navPages]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = kind === 'all' ? index : index.filter((e) => e.kind === kind);
    if (!q) return pool.slice(0, 18);
    return pool.filter((e) => e.searchBlob.includes(q)).slice(0, 30);
  }, [index, kind, query]);

  if (!open) return null;

  const iconFor = (k: Exclude<SearchKind, 'all'>) => {
    if (k === 'page') return <Compass className="h-4 w-4 text-sky-600 dark:text-sky-300" />;
    if (k === 'crop') return <Sprout className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />;
    if (k === 'value_added') return <Package className="h-4 w-4 text-amber-600 dark:text-amber-300" />;
    if (k === 'loan') return <Wallet className="h-4 w-4 text-violet-600 dark:text-violet-300" />;
    if (k === 'archive') return <History className="h-4 w-4 text-rose-600 dark:text-rose-300" />;
    return <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-300" />;
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center bg-slate-950/70 p-3 pt-10 backdrop-blur-md sm:p-6 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Universal App Search"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 border-b border-[#10241B]/10 px-4 py-3 dark:border-white/10">
          <Search className="h-5 w-5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crops, 76 VA foods, loans, 2012–2026 schemes, videos, guides..."
            className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-500 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="liquid-scroll-x flex items-center gap-1.5 border-b border-[#10241B]/10 px-3 py-2 dark:border-white/10">
          {(
            [
              { id: 'all', label: `All (${index.length})` },
              { id: 'page', label: 'Pages' },
              { id: 'crop', label: 'Crops (162)' },
              { id: 'value_added', label: 'VA Products (76)' },
              { id: 'loan', label: 'Loans & Schemes' },
              { id: 'archive', label: '15-Yr Archive' },
              { id: 'guide', label: 'Guides (60)' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setKind(c.id)}
              className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                kind === c.id
                  ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 dark:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {query.trim().length > 1 && (
            <button
              type="button"
              onClick={() => {
                const q = query.trim();
                onClose();
                onAskAi(q);
              }}
              className="glass-ai-btn mb-2 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold"
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span className="truncate">Ask AI about “{query.trim()}”</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}

          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onClose();
                onNavigate(item.section);
              }}
              className="glass-sub flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-left transition hover:bg-white/75 dark:hover:bg-white/15"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 dark:bg-white/10">
                {iconFor(item.kind)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#10241B] dark:text-white">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {item.subtitle}
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-[#34D399]">
                {item.badge}
              </span>
            </button>
          ))}

          {results.length === 0 && (
            <p className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No direct match found for “{query}”. Tap <strong>Ask AI</strong> above for an instant answer.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
