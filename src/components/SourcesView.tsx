import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import {
  AGRI_SOURCES,
  GLOBAL_PROFIT_BENCHMARKS,
  type SourceCategory,
  type SourceRegion,
} from '../data/agriSources';
import { FARMING_LOW_BUDGET_SOURCING_GUIDE } from '../data/indianEdibleExpansion';
import { useI18n } from '../lib/i18n';
import { LiquidSelect } from './LiquidSelect';

const REGIONS: ('All' | SourceRegion)[] = ['All', 'Global', 'India'];
const CATEGORIES: ('All' | SourceCategory)[] = [
  'All',
  'Market Prices',
  'Subsidies & Credit',
  'Data & Statistics',
  'Research & Guides',
];

export function SourcesView() {
  const { t } = useI18n();
  const [region, setRegion] = useState<'All' | SourceRegion>('All');
  const [category, setCategory] = useState<'All' | SourceCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGRI_SOURCES.filter((s) => {
      if (region !== 'All' && s.region !== region) return false;
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      return `${s.name} ${s.organization} ${s.description} ${s.profitUse}`
        .toLowerCase()
        .includes(q);
    });
  }, [region, category, query]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#13261B] dark:text-white md:text-3xl">
          {t.sourcesTitle}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          {t.sourcesSubtitle}
        </p>
      </div>

      {/* Low-Budget Farming Materials & Sourcing Guide */}
      <div className="glass-panel rounded-2xl p-5">
        <h2 className="font-display text-base font-bold text-[#13261B] dark:text-white">
          Low-Budget Farming Materials &amp; Where to Source Cheaply (India)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Practical ways to cut seed, fertilizer, machinery, drip, and selling costs across every Indian farm.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {FARMING_LOW_BUDGET_SOURCING_GUIDE.map((item) => (
            <div key={item.id} className="glass-sub flex flex-col justify-between gap-2 rounded-xl p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                  {item.approxSaving}
                </p>
                <h3 className="mt-0.5 font-display text-sm font-bold text-[#13261B] dark:text-white">
                  {item.need}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong>Where:</strong> {item.whereToGet}
                </p>
              </div>
              <p className="border-t border-[#10241B]/10 pt-2 text-[11px] leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                <strong className="text-[#13261B] dark:text-white">Tip:</strong> {item.howToSave}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Regional ROI Benchmarks */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-[#DDE3D8] px-5 py-4 dark:border-[#24382E]">
          <h2 className="font-display text-base font-bold text-[#13261B] dark:text-white">
            Typical Profit Benchmarks
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Reference ranges used alongside the simulator. Always confirm live local mandi rates before investing.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#DDE3D8] bg-[#F5F6F2] text-xs font-semibold text-slate-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300">
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Key High-Return Focus</th>
                <th className="px-4 py-3 text-right">Indicative ROI</th>
                <th className="px-4 py-3">Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3D8]/70 text-sm dark:divide-[#24382E]/80">
              {GLOBAL_PROFIT_BENCHMARKS.map((row) => (
                <tr key={row.region} className="hover:bg-slate-50/70 dark:hover:bg-[#192921]/50">
                  <td className="px-4 py-3 font-semibold text-[#13261B] dark:text-white">
                    {row.region}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.focus}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                    {row.typicalRoi}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {row.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#F5F6F2] p-1 dark:bg-[#192921]">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  region === r
                    ? 'bg-white text-[#13261B] shadow-xs dark:bg-[#0C1410] dark:text-white'
                    : 'text-slate-600 hover:text-[#13261B] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <LiquidSelect
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | SourceCategory)}
            aria-label="Filter source category"
            className="h-9 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-xs font-medium text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </LiquidSelect>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAO, e-NAM, NABARD..."
            className="h-9 w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] pl-8 pr-3 text-xs text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
          />
        </div>
      </div>

      {/* Sources grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((src) => (
          <article
            key={src.id}
            className="glass-panel glass-hover flex flex-col justify-between gap-4 rounded-2xl p-5"
          >
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {src.region} · {src.category}
              </p>
              <div>
                <h3 className="font-display text-base font-bold text-[#13261B] dark:text-white">
                  {src.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {src.organization}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {src.description}
              </p>
              <p className="border-t border-[#DDE3D8] pt-2 text-xs text-slate-700 dark:border-[#24382E] dark:text-slate-300">
                <span className="font-semibold text-[#13261B] dark:text-white">Profit use: </span>
                {src.profitUse}
              </p>
            </div>
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-[#34D399]"
            >
              Visit official portal
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-[#DDE3D8] bg-white p-10 text-center text-sm text-slate-500 dark:border-[#24382E] dark:bg-[#131F19] dark:text-slate-400">
          No sources match your filter. Try clearing the search or choosing All regions.
        </div>
      )}
    </section>
  );
}
