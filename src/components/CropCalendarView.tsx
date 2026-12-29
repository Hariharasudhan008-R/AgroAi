import { useMemo, useState } from 'react';
import { CalendarRange, Sparkles } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { LiquidSelect } from './LiquidSelect';
import { AGRI_OPTIONS } from '../data/agriOptions';
import type { AgriOption } from '../types';

type SeasonTag = 'Kharif' | 'Rabi' | 'Zaid' | 'Year-Round';
type Phase = 'idle' | 'sow' | 'grow' | 'harvest';

interface CalendarEntry {
  id: string;
  name: string;
  category: 'crop' | 'venture';
  season: SeasonTag;
  note: string;
  months: Phase[]; // 12 items: Jan (0) -> Dec (11)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CALENDAR_DATA: CalendarEntry[] = [
  {
    id: 'turmeric',
    name: 'Turmeric (High-Curcumin)',
    category: 'crop',
    season: 'Kharif',
    note: 'Plant May–Jun; cure & harvest Jan–Mar',
    months: ['harvest', 'harvest', 'harvest', 'idle', 'sow', 'sow', 'grow', 'grow', 'grow', 'grow', 'grow', 'grow'],
  },
  {
    id: 'banana_g9',
    name: 'G9 Tissue Culture Banana',
    category: 'crop',
    season: 'Year-Round',
    note: 'Staggered planting; 11–12 month bunch cycle',
    months: ['grow', 'grow', 'harvest', 'harvest', 'sow', 'sow', 'grow', 'grow', 'grow', 'grow', 'grow', 'harvest'],
  },
  {
    id: 'paddy_sri',
    name: 'SRI Specialty Paddy',
    category: 'crop',
    season: 'Kharif',
    note: 'Kuruvai / Samba transplanting window',
    months: ['harvest', 'idle', 'idle', 'idle', 'idle', 'sow', 'sow', 'grow', 'grow', 'grow', 'harvest', 'harvest'],
  },
  {
    id: 'millets',
    name: 'Nutri-Millets (Ragi / Bajra)',
    category: 'crop',
    season: 'Kharif',
    note: 'Drought-resilient monsoon grain',
    months: ['idle', 'idle', 'idle', 'idle', 'idle', 'sow', 'grow', 'grow', 'harvest', 'harvest', 'idle', 'idle'],
  },
  {
    id: 'cotton_bt',
    name: 'High-Density Cotton',
    category: 'crop',
    season: 'Kharif',
    note: 'Best on deep black cotton soils',
    months: ['harvest', 'idle', 'idle', 'idle', 'idle', 'sow', 'grow', 'grow', 'grow', 'grow', 'harvest', 'harvest'],
  },
  {
    id: 'groundnut',
    name: 'Groundnut (Oilseed)',
    category: 'crop',
    season: 'Rabi',
    note: 'Irrigated Rabi window gives higher oil yield',
    months: ['grow', 'grow', 'harvest', 'harvest', 'idle', 'sow', 'grow', 'grow', 'harvest', 'idle', 'sow', 'sow'],
  },
  {
    id: 'organic_veg',
    name: 'Seasonal High-Value Vegetables',
    category: 'crop',
    season: 'Zaid',
    note: 'Fast 3-month tomato / okra / brinjal rounds',
    months: ['grow', 'harvest', 'sow', 'grow', 'harvest', 'sow', 'grow', 'harvest', 'sow', 'grow', 'harvest', 'grow'],
  },
  {
    id: 'moringa',
    name: 'PKM-1 Drumstick (Moringa)',
    category: 'crop',
    season: 'Year-Round',
    note: 'Peak pod harvests Feb–Apr & Aug–Sep',
    months: ['grow', 'harvest', 'harvest', 'harvest', 'grow', 'sow', 'grow', 'harvest', 'harvest', 'grow', 'grow', 'grow'],
  },
  {
    id: 'mushroom',
    name: 'Oyster Mushroom Unit',
    category: 'venture',
    season: 'Year-Round',
    note: 'Continuous monthly shed flushes',
    months: ['harvest', 'harvest', 'grow', 'grow', 'grow', 'sow', 'harvest', 'harvest', 'harvest', 'harvest', 'harvest', 'harvest'],
  },
  {
    id: 'polyhouse',
    name: 'Polyhouse Colored Capsicum',
    category: 'venture',
    season: 'Year-Round',
    note: 'Off-season climate-controlled harvest',
    months: ['harvest', 'harvest', 'harvest', 'grow', 'sow', 'grow', 'grow', 'harvest', 'harvest', 'harvest', 'harvest', 'harvest'],
  },
  {
    id: 'beekeeping',
    name: 'Apiculture (Honey Flow)',
    category: 'venture',
    season: 'Year-Round',
    note: 'Peak nectar collection during flowering months',
    months: ['grow', 'harvest', 'harvest', 'harvest', 'grow', 'grow', 'grow', 'grow', 'sow', 'grow', 'harvest', 'harvest'],
  },
  {
    id: 'vermicompost',
    name: 'Commercial Vermicompost',
    category: 'venture',
    season: 'Year-Round',
    note: 'Harvest beds every 60 days',
    months: ['harvest', 'grow', 'harvest', 'grow', 'harvest', 'grow', 'harvest', 'grow', 'harvest', 'grow', 'harvest', 'grow'],
  },
];

function deriveCalendarEntry(opt: AgriOption): CalendarEntry {
  const hay = `${opt.id} ${opt.name} ${opt.payback}`.toLowerCase();
  if (opt.type === 'venture' || /year|perennial|long-life|orchard/.test(hay)) {
    return {
      id: opt.id,
      name: opt.name,
      category: opt.type,
      season: 'Year-Round',
      note: `${opt.payback} · ${opt.waterNeed} water`,
      months: ['grow', 'harvest', 'harvest', 'grow', 'sow', 'grow', 'grow', 'harvest', 'harvest', 'grow', 'grow', 'harvest'],
    };
  }
  if (/rabi|wheat|mustard|chickpea|gram|barley|peas|carrot|beetroot|cabbage|cauliflower|broccoli|knol_khol|lettuce|kale|fennel|ajwain|cumin|coriander|fenugreek|garlic|onion|shallot|potato|strawberry|linseed|safflower|kalonji/.test(hay)) {
    return {
      id: opt.id,
      name: opt.name,
      category: opt.type,
      season: 'Rabi',
      note: `${opt.payback} · Cool-season sowing Oct–Nov`,
      months: ['grow', 'grow', 'harvest', 'harvest', 'idle', 'idle', 'idle', 'idle', 'idle', 'sow', 'sow', 'grow'],
    };
  }
  if (/melon|cucumber|pumpkin|summer|zaid|amaranth|keerai|gongura|basella|spring_onion/.test(hay)) {
    return {
      id: opt.id,
      name: opt.name,
      category: opt.type,
      season: 'Zaid',
      note: `${opt.payback} · Fast warm-season cycle`,
      months: ['sow', 'sow', 'grow', 'harvest', 'harvest', 'sow', 'grow', 'harvest', 'idle', 'idle', 'idle', 'idle'],
    };
  }
  return {
    id: opt.id,
    name: opt.name,
    category: opt.type,
    season: 'Kharif',
    note: `${opt.payback} · Monsoon sowing Jun–Jul`,
    months: ['idle', 'idle', 'idle', 'idle', 'sow', 'sow', 'grow', 'grow', 'grow', 'harvest', 'harvest', 'idle'],
  };
}

const ALL_CALENDAR_ENTRIES: CalendarEntry[] = (() => {
  const existingIds = new Set(CALENDAR_DATA.map((e) => e.id));
  const extras = AGRI_OPTIONS.filter((opt) => !existingIds.has(opt.id)).map(deriveCalendarEntry);
  return [...CALENDAR_DATA, ...extras];
})();

const PHASE_STYLE: Record<Phase, string> = {
  idle: 'bg-slate-100 text-slate-400 dark:bg-[#192921]/70 dark:text-slate-600',
  sow: 'bg-sky-100 text-sky-900 dark:bg-sky-500/25 dark:text-sky-200',
  grow: 'bg-emerald-100 text-emerald-900 dark:bg-[#34D399]/22 dark:text-[#7CE8BE]',
  harvest: 'bg-amber-200 text-amber-950 dark:bg-[#E8A838]/30 dark:text-[#F8D791]',
};

const PHASE_SHORT: Record<Phase, string> = {
  idle: '—',
  sow: 'S',
  grow: 'G',
  harvest: 'H',
};

interface CropCalendarViewProps {
  onAskAi: (question: string) => void;
}

export function CropCalendarView({ onAskAi }: CropCalendarViewProps) {
  const { t } = useI18n();
  const [seasonFilter, setSeasonFilter] = useState<'All' | SeasonTag>('All');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'crop' | 'venture'>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  const currentMonthIdx = new Date().getMonth();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CALENDAR_ENTRIES.filter((entry) => {
      if (seasonFilter !== 'All' && entry.season !== seasonFilter) return false;
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (q && !`${entry.name} ${entry.note} ${entry.season}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [seasonFilter, categoryFilter, search]);

  const visibleEntries = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#13261B] dark:text-white md:text-3xl">
            {t.calendarTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.calendarSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskAi(
              `Which crops or agri-ventures should I start sowing in ${MONTHS[currentMonthIdx]} for best profit and low water risk?`,
            )
          }
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-300/80 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-950 transition hover:bg-amber-100 dark:border-[#E8A838]/35 dark:bg-[#E8A838]/12 dark:text-[#F6D38A]"
        >
          <Sparkles className="h-4 w-4 text-amber-700 dark:text-[#E8A838]" />
          Best crops for {MONTHS[currentMonthIdx]}
        </button>
      </div>

      {/* Filters & Legend */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Kharif', 'Rabi', 'Zaid', 'Year-Round'] as const).map((season) => (
            <button
              key={season}
              type="button"
              onClick={() => setSeasonFilter(season)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                seasonFilter === season
                  ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#0C1410]'
                  : 'border border-[#DDE3D8] bg-[#F5F6F2] text-slate-700 hover:border-emerald-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300'
              }`}
            >
              {season}
            </button>
          ))}
          <LiquidSelect
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as 'all' | 'crop' | 'venture');
              setVisibleCount(24);
            }}
            className="ml-1 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 py-1.5 text-xs font-semibold text-[#13261B] focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white"
          >
            <option value="all">{t.allOptions} ({ALL_CALENDAR_ENTRIES.length})</option>
            <option value="crop">{t.cropsOnly}</option>
            <option value="venture">{t.agriVentures}</option>
          </LiquidSelect>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(24);
            }}
            placeholder={`Search ${ALL_CALENDAR_ENTRIES.length} crops…`}
            className="glass-sub h-8 w-44 rounded-lg px-2.5 text-xs text-[#13261B] focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded bg-sky-200 dark:bg-sky-500/40" />
            S: Sowing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded bg-emerald-200 dark:bg-[#34D399]/40" />
            G: Growth
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded bg-amber-300 dark:bg-[#E8A838]/50" />
            H: Harvest
          </span>
        </div>
      </div>

      {/* 12-Month Matrix */}
      <div className="glass-panel overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#DDE3D8] bg-[#F5F6F2]/80 text-xs uppercase tracking-wider text-slate-500 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-400">
              <th className="sticky left-0 z-10 min-w-[230px] bg-[#F5F6F2] px-4 py-3 font-medium dark:bg-[#192921]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarRange className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                  Crop / Venture
                </span>
              </th>
              <th className="px-2 py-3 text-center font-medium">Season</th>
              {MONTHS.map((m, idx) => (
                <th
                  key={m}
                  className={`px-1.5 py-3 text-center font-mono font-semibold ${
                    idx === currentMonthIdx
                      ? 'text-amber-700 dark:text-[#E8A838]'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3D8]/70 dark:divide-[#24382E]/80">
            {visibleEntries.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-[#192921]/45">
                <td className="sticky left-0 z-10 bg-white/85 px-4 py-3 backdrop-blur-md dark:bg-[#0D1A15]/85">
                  <p className="font-medium text-[#13261B] dark:text-white">{entry.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{entry.note}</p>
                </td>
                <td className="px-2 py-3 text-center text-xs font-medium text-slate-600 dark:text-slate-300">
                  {entry.season}
                </td>
                {entry.months.map((phase, i) => (
                  <td key={MONTHS[i]} className="px-1 py-2 text-center">
                    <div
                      title={`${entry.name} · ${MONTHS[i]}: ${phase}`}
                      className={`mx-auto flex h-7 w-10 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                        PHASE_STYLE[phase]
                      } ${i === currentMonthIdx ? 'ring-1 ring-amber-500/80 dark:ring-[#E8A838]/70' : ''}`}
                    >
                      {PHASE_SHORT[phase]}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > visibleCount && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 36)}
            className="glass-panel cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold text-[#10241B] transition hover:border-emerald-500/40 dark:text-white"
          >
            Load More Crops ({visibleEntries.length} of {filtered.length})
          </button>
        </div>
      )}
    </div>
  );
}
