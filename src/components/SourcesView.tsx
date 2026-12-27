import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { AGRI_SOURCES, GLOBAL_PROFIT_BENCHMARKS, type SourceCategory, type SourceRegion } from '../data/agriSources';

const REGIONS: ('All' | SourceRegion)[] = ['All', 'Global', 'India'];
const CATEGORIES: ('All' | SourceCategory)[] = [
  'All',
  'Market Prices',
  'Subsidies & Credit',
  'Data & Statistics',
  'Research & Guides',
];

export function SourcesView() {
  const [region, setRegion] = useState<'All' | SourceRegion>('All');
  const [category, setCategory] = useState<'All' | SourceCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGRI_SOURCES.filter((s) => {
      if (region !== 'All' && s.region !== region) return false;
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      return `${s.name} ${s.organization} ${s.description} ${s.profitUse}`.toLowerCase().includes(q);
    });
  }, [region, category, query]);

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-500">Global &amp; Indian Reference Directory</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          Sources, Market Data &amp; Profit Benchmarks
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Official worldwide and Indian portals for verifying crop prices, cultivation costs, government subsidies, weather alerts, and bankable agri-business project reports.
        </p>
      </div>

      {/* Regional ROI Benchmarks */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Typical Profit Benchmarks</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Reference ranges used alongside the simulator. Always confirm live local mandi rates before investing.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Region</th>
                <th className="py-3 px-4">Key High-Return Focus</th>
                <th className="py-3 px-4 text-right">Indicative ROI</th>
                <th className="py-3 px-4">Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {GLOBAL_PROFIT_BENCHMARKS.map((row) => (
                <tr key={row.region} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.region}</td>
                  <td className="py-3 px-4 text-slate-700">{row.focus}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#15803D] whitespace-nowrap">
                    {row.typicalRoi}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  region === r ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | SourceCategory)}
            aria-label="Filter source category"
            className="h-9 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-xs font-medium text-slate-800 focus:outline-none focus:border-[#14532D]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAO, e-NAM, NABARD..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-xs text-slate-900 focus:outline-none focus:border-[#14532D]"
          />
        </div>
      </div>

      {/* Sources grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((src) => (
          <article
            key={src.id}
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
          >
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500">
                {src.region} · {src.category}
              </p>
              <div>
                <h3 className="text-base font-bold text-slate-900">{src.name}</h3>
                <p className="text-xs font-medium text-slate-500 mt-0.5">{src.organization}</p>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{src.description}</p>
              <p className="text-xs text-slate-700 pt-2 border-t border-slate-100">
                <span className="font-semibold text-slate-900">Profit use: </span>
                {src.profitUse}
              </p>
            </div>
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline underline-offset-2 self-start"
            >
              Visit official portal
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          No sources match your filter. Try clearing the search or choosing All regions.
        </div>
      )}
    </section>
  );
}
