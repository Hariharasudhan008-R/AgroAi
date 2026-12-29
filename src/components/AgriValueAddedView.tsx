import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Landmark,
  Leaf,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  VALUE_ADDED_GOVT_SCHEMES,
  VALUE_ADDED_ITEMS,
  VALUE_ADDED_PROCESS_LABELS,
  type ValueAddedKind,
  type ValueAddedProcess,
  type ValueAddedProductTip,
} from '../data/agriValueAddedData';
import { formatINR } from '../data/agriOptions';
import { getValueAddedSetupGuide } from '../data/valueAddedExpansion';
import { useI18n } from '../lib/i18n';
import { useAiVoice } from '../lib/voiceContext';
import { VoiceModelPicker } from './VoiceModelPicker';

interface AgriValueAddedViewProps {
  onAskAi: (prompt: string) => void;
  masked?: boolean;
}

export function AgriValueAddedView({ onAskAi, masked = false }: AgriValueAddedViewProps) {
  const { lang } = useI18n();
  const { voice } = useAiVoice();

  const [kindFilter, setKindFilter] = useState<'all' | ValueAddedKind>('all');
  const [processFilter, setProcessFilter] = useState<'all' | ValueAddedProcess>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ValueAddedProductTip | null>(null);
  const [showSchemes, setShowSchemes] = useState(false);

  // Interactive value-addition calculator inside modal
  const [rawKg, setRawKg] = useState<number>(100);
  const [buyRate, setBuyRate] = useState<number>(30);
  const [sellRate, setSellRate] = useState<number>(260);
  const [procCostPerKg, setProcCostPerKg] = useState<number>(22);

  // Voice readout
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VALUE_ADDED_ITEMS.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (processFilter !== 'all' && item.processCategory !== processFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.tamilName.toLowerCase().includes(q) ||
        item.topStates.toLowerCase().includes(q) ||
        item.valueAddedProducts.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [kindFilter, processFilter, search]);

  const fruitCount = VALUE_ADDED_ITEMS.filter((i) => i.kind === 'fruit').length;
  const vegCount = VALUE_ADDED_ITEMS.filter((i) => i.kind === 'vegetable').length;

  function openDetail(item: ValueAddedProductTip) {
    setSelected(item);
    setRawKg(100);
    setBuyRate(item.rawPricePerKg);
    setSellRate(item.finishedPricePerKg);
    setProcCostPerKg(Math.max(12, Math.round(item.rawPricePerKg * 0.6)));
  }

  function stopVoice() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }

  async function readTipAloud(item: ValueAddedProductTip) {
    if (speakingId === item.id) {
      stopVoice();
      return;
    }
    stopVoice();
    setSpeakingId(item.id);
    const script = `${item.name}. Turn fresh produce costing about ${item.rawPricePerKg} rupees per kg into high-value products selling around ${item.finishedPricePerKg} rupees per kg (${item.valueMultiplierLabel}). Top products: ${item.valueAddedProducts.slice(0, 4).join(', ')}. Shelf life grows from ${item.rawShelfLife} to ${item.processedShelfLife}. Tip: ${item.exportAndMarketTip}`;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: script.slice(0, 880),
          language: lang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const audio = audioRef.current ?? new Audio();
          audioRef.current = audio;
          audio.src = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          audio.onended = () => setSpeakingId(null);
          audio.onerror = () => setSpeakingId(null);
          await audio.play();
          return;
        }
      }
      throw new Error('fallback');
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(script);
        u.pitch = voice.fallbackPitch;
        u.rate = voice.fallbackRate;
        u.onend = () => setSpeakingId(null);
        u.onerror = () => setSpeakingId(null);
        window.speechSynthesis.speak(u);
      } else {
        setSpeakingId(null);
      }
    }
  }

  // Modal live profit computation
  const finishedKg = selected ? Number(((rawKg * selected.yieldPct) / 100).toFixed(1)) : 0;
  const rawCostTotal = rawKg * buyRate;
  const procCostTotal = rawKg * procCostPerKg;
  const totalCost = rawCostTotal + procCostTotal;
  const revenue = finishedKg * sellRate;
  const netProfit = revenue - totalCost;
  const roiPct = totalCost > 0 ? Math.round((netProfit / totalCost) * 100) : 0;
  const money = (v: number) => (masked ? '₹••••' : formatINR(Math.round(v)));

  return (
    <div className="min-w-0 space-y-6">
      {/* Hero Header */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <Package className="h-4 w-4" />
              Agri Value Added Products · India Fruits &amp; Vegetables
            </p>
            <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white sm:text-3xl">
              Turn Fresh Produce Into 2× to 6× Higher-Profit Products
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Practical processing tips for Indian fruits and vegetables — powders, chips, pulps, pickles, cold-pressed oils, flours, and juices — with shelf-life gains, machinery lists, FSSAI packaging rules, profit calculator, and PMFME subsidy guidance.
            </p>
          </div>

          <div className="glass-sub grid shrink-0 grid-cols-3 gap-3 rounded-2xl p-3.5 text-center">
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-amber-600 dark:text-amber-300">{fruitCount}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Fruits</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-emerald-700 dark:text-[#34D399]">{vegCount}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Vegetables</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-sky-600 dark:text-sky-300">35%</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">PMFME Grant</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#10241B]/10 pt-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchemes(false)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                !showSchemes
                  ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 dark:text-slate-200'
              }`}
            >
              28 Fruits &amp; Veg Blueprints
            </button>
            <button
              type="button"
              onClick={() => setShowSchemes(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                showSchemes
                  ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 dark:text-slate-200'
              }`}
            >
              <Landmark className="h-3.5 w-3.5" />
              PMFME Subsidies &amp; FSSAI Guide
            </button>
          </div>
          <VoiceModelPicker compact />
        </div>
      </section>

      {showSchemes ? (
        <section className="grid gap-4 md:grid-cols-2">
          {VALUE_ADDED_GOVT_SCHEMES.map((sc) => (
            <article key={sc.id} className="glass-panel flex flex-col justify-between gap-3 rounded-2xl p-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {sc.agency}
                </span>
                <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {sc.title}
                </h3>
                <p className="text-sm font-medium text-emerald-700 dark:text-[#34D399]">
                  {sc.benefit}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong>Eligible:</strong> {sc.whoCanApply}
                </p>
                <div className="glass-sub rounded-xl p-3 text-xs text-slate-700 dark:text-slate-200">
                  <strong>Pro Tip:</strong> {sc.tip}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `Explain step-by-step how a new agribusiness founder in India can apply for ${sc.title} (${sc.agency}) for a fruit and vegetable value-added processing unit, including required documents.`,
                  )
                }
                className="glass-sheen inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI How to Apply
              </button>
            </article>
          ))}
        </section>
      ) : (
        <>
          {/* Filter Bar */}
          <section className="glass-panel flex flex-col gap-3 rounded-2xl p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {(['all', 'fruit', 'vegetable'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKindFilter(k)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                      kindFilter === k
                        ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'glass-sub text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {k === 'all' ? `All (${VALUE_ADDED_ITEMS.length})` : k === 'fruit' ? `Fruits (${fruitCount})` : `Vegetables (${vegCount})`}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search mango, banana chips, moringa..."
                  className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs font-medium text-[#10241B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(VALUE_ADDED_PROCESS_LABELS) as ('all' | ValueAddedProcess)[]).map((proc) => (
                <button
                  key={proc}
                  type="button"
                  onClick={() => setProcessFilter(proc)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    processFilter === proc
                      ? 'bg-amber-600/90 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                      : 'glass-sub text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {VALUE_ADDED_PROCESS_LABELS[proc]}
                </button>
              ))}
            </div>
          </section>

          {/* Cards Grid */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="glass-panel group flex min-w-0 flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <button
                  type="button"
                  onClick={() => openDetail(item)}
                  className="relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-slate-950 text-left"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${item.accentTone} opacity-45 mix-blend-multiply`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-lg bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                    {item.kind === 'fruit' ? 'Fruit' : 'Vegetable'} · {item.scale}
                  </span>
                  <span className="absolute right-3 top-3 rounded-lg bg-amber-500/90 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                    {item.valueMultiplierLabel}
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <p className="text-[11px] font-semibold text-lime-200">{item.tamilName}</p>
                    <h3 className="truncate font-display text-base font-bold text-white">
                      {item.name}
                    </h3>
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {item.valueAddedProducts.slice(0, 3).map((prod) => (
                        <span
                          key={prod}
                          className="glass-sub rounded-lg px-2 py-0.5 text-[10px] font-semibold text-[#10241B] dark:text-emerald-100"
                        >
                          {prod}
                        </span>
                      ))}
                      {item.valueAddedProducts.length > 3 && (
                        <span className="rounded-lg bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-[#34D399]">
                          +{item.valueAddedProducts.length - 3} more
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="glass-sub rounded-lg px-2.5 py-1.5">
                        <p className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <TrendingUp className="h-3 w-3 text-emerald-600 dark:text-[#34D399]" />
                          Price Jump
                        </p>
                        <p className="mt-0.5 font-mono font-bold text-[#10241B] dark:text-white">
                          {masked ? '•••' : `₹${item.rawPricePerKg} → ₹${item.finishedPricePerKg}`}
                        </p>
                      </div>
                      <div className="glass-sub rounded-lg px-2.5 py-1.5">
                        <p className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3 text-amber-600 dark:text-amber-300" />
                          Shelf Life
                        </p>
                        <p className="mt-0.5 truncate font-semibold text-[#10241B] dark:text-white">
                          {item.processedShelfLife}
                        </p>
                      </div>
                    </div>
                    {(() => {
                      const g = getValueAddedSetupGuide(item);
                      return (
                        <details className="glass-sub rounded-xl px-2.5 py-2 text-[11px]">
                          <summary className="cursor-pointer select-none font-semibold text-amber-800 dark:text-amber-300">
                            Place, Situation, Materials &amp; Low-Budget
                          </summary>
                          <div className="mt-1.5 space-y-1.5 border-t border-[#10241B]/10 pt-1.5 leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                            <p><strong className="text-[#10241B] dark:text-white">Place ({g.areaSqFt}):</strong> {g.idealPlace}</p>
                            <p><strong className="text-[#10241B] dark:text-white">Situation:</strong> {g.climateCondition}</p>
                            <p><strong className="text-[#10241B] dark:text-white">Materials:</strong> {g.materialsList.slice(0, 4).join(', ')}</p>
                            <p><strong className="text-emerald-700 dark:text-[#34D399]">Low-Budget:</strong> {g.cheapestSources[0]}</p>
                          </div>
                        </details>
                      );
                    })()}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#10241B]/10 pt-2.5 dark:border-white/10">
                    <span className="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      States: {item.topStates}
                    </span>
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-[#34D399]"
                    >
                      Guide &amp; Calc
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          {filtered.length === 0 && (
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching fruits or vegetables found. Try clearing filters or searching another name.
            </div>
          )}
        </>
      )}

      {/* Detail + Interactive Profit Multiplier Calculator Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-5"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            stopVoice();
            setSelected(null);
          }}
        >
          <div
            className="glass-panel-strong max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#10241B]/10 px-5 py-4 dark:border-white/10">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {selected.kind === 'fruit' ? 'Fruit' : 'Vegetable'} · {selected.scale} · Startup: {selected.startupCostRange}
                </p>
                <h2 className="font-display text-xl font-bold text-[#10241B] dark:text-white">
                  {selected.name} <span className="text-base font-medium text-emerald-700 dark:text-[#34D399]">({selected.tamilName})</span>
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void readTipAloud(selected)}
                  className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#10241B] dark:text-white"
                >
                  {speakingId === selected.id ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />}
                  {speakingId === selected.id ? 'Stop' : `Listen (${voice.name})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopVoice();
                    setSelected(null);
                  }}
                  aria-label="Close detail modal"
                  className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 dark:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-5">
              {/* Top Grid: Image + Key Products */}
              <div className="grid gap-4 md:grid-cols-12">
                <img
                  src={selected.image}
                  alt={selected.name}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full rounded-xl object-cover md:col-span-5"
                />
                <div className="space-y-3 md:col-span-7">
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                      <Leaf className="h-3.5 w-3.5" />
                      Value-Added Products You Can Make
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.valueAddedProducts.map((p) => (
                        <span
                          key={p}
                          className="glass-sub rounded-lg px-2.5 py-1 text-xs font-semibold text-[#10241B] dark:text-white"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="glass-sub rounded-xl p-2.5">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Fresh Shelf Life</p>
                      <p className="font-bold text-[#10241B] dark:text-white">{selected.rawShelfLife}</p>
                    </div>
                    <div className="glass-sub rounded-xl p-2.5">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Processed Shelf Life</p>
                      <p className="font-bold text-emerald-700 dark:text-[#34D399]">{selected.processedShelfLife}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Value-Added Profit Calculator */}
              <div className="glass-sub rounded-2xl border border-emerald-500/30 p-4 space-y-3">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                  <Calculator className="h-4 w-4" />
                  Live Batch Profit Multiplier Estimator (Yield: ~{selected.yieldPct}%)
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="space-y-1 text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Raw Quantity (kg)</span>
                    <input
                      type="number"
                      min={10}
                      max={100000}
                      value={rawKg}
                      onChange={(e) => setRawKg(Math.max(0, Number(e.target.value) || 0))}
                      className="glass-panel h-9 w-full rounded-lg px-2.5 font-mono text-xs font-bold text-[#10241B] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Raw Cost (₹/kg)</span>
                    <input
                      type="number"
                      min={1}
                      value={buyRate}
                      onChange={(e) => setBuyRate(Math.max(0, Number(e.target.value) || 0))}
                      className="glass-panel h-9 w-full rounded-lg px-2.5 font-mono text-xs font-bold text-[#10241B] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Process &amp; Pack (₹/raw kg)</span>
                    <input
                      type="number"
                      min={0}
                      value={procCostPerKg}
                      onChange={(e) => setProcCostPerKg(Math.max(0, Number(e.target.value) || 0))}
                      className="glass-panel h-9 w-full rounded-lg px-2.5 font-mono text-xs font-bold text-[#10241B] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Finished Price (₹/kg)</span>
                    <input
                      type="number"
                      min={1}
                      value={sellRate}
                      onChange={(e) => setSellRate(Math.max(0, Number(e.target.value) || 0))}
                      className="glass-panel h-9 w-full rounded-lg px-2.5 font-mono text-xs font-bold text-[#10241B] dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
                  <div className="rounded-xl bg-white/50 p-2.5 dark:bg-slate-900/50">
                    <p className="text-[10px] text-slate-500">Finished Output</p>
                    <p className="font-mono text-sm font-bold text-[#10241B] dark:text-white">{finishedKg} kg</p>
                  </div>
                  <div className="rounded-xl bg-white/50 p-2.5 dark:bg-slate-900/50">
                    <p className="text-[10px] text-slate-500">Total Batch Cost</p>
                    <p className="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">{money(totalCost)}</p>
                  </div>
                  <div className="rounded-xl bg-white/50 p-2.5 dark:bg-slate-900/50">
                    <p className="text-[10px] text-slate-500">Expected Revenue</p>
                    <p className="font-mono text-sm font-bold text-amber-700 dark:text-amber-300">{money(revenue)}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-600/15 p-2.5">
                    <p className="text-[10px] text-emerald-800 dark:text-emerald-200">Net Profit ({roiPct}% ROI)</p>
                    <p className={`font-mono text-sm font-bold ${netProfit >= 0 ? 'text-emerald-700 dark:text-[#34D399]' : 'text-rose-600'}`}>
                      {money(netProfit)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Processing Steps + Equipment */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Step-by-Step Processing Tips
                  </p>
                  <ul className="space-y-1.5">
                    {selected.processingSteps.map((st, idx) => (
                      <li key={st} className="glass-sub flex items-start gap-2 rounded-xl p-2.5 text-xs text-[#10241B] dark:text-slate-100">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-mono text-[10px] font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Recommended Machinery / Tools
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.equipmentNeeded.map((eq) => (
                        <span key={eq} className="glass-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#10241B] dark:text-slate-100">
                          <CheckCircle2 className="h-3 w-3 text-emerald-700 dark:text-[#34D399]" />
                          {eq}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="glass-sub rounded-xl p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    <p className="font-bold text-[#10241B] dark:text-white">FSSAI &amp; Packaging</p>
                    <p className="mt-1">{selected.fssaiAndPackaging}</p>
                  </div>

                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                    <strong>Market &amp; Export Tip:</strong> {selected.exportAndMarketTip}
                  </div>
                </div>
              </div>

              {/* Place, Climate Situation, Materials & Low-Budget Sourcing */}
              {(() => {
                const guide = getValueAddedSetupGuide(selected);
                return (
                  <div className="glass-sub space-y-3 rounded-2xl border border-amber-500/25 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      Place, Climate Situation, Materials &amp; Low-Budget Sourcing
                    </p>
                    <div className="grid gap-3 text-xs sm:grid-cols-2">
                      <div className="rounded-xl bg-white/45 p-3 dark:bg-slate-950/35">
                        <p className="font-bold text-[#10241B] dark:text-white">Ideal Place &amp; Room ({guide.areaSqFt})</p>
                        <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">{guide.idealPlace}</p>
                      </div>
                      <div className="rounded-xl bg-white/45 p-3 dark:bg-slate-950/35">
                        <p className="font-bold text-[#10241B] dark:text-white">Climate &amp; Buy Timing</p>
                        <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">{guide.climateCondition} {guide.peakBuyWindow}</p>
                      </div>
                    </div>
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Required Materials &amp; Consumables
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {guide.materialsList.map((mat) => (
                          <span key={mat} className="rounded-lg bg-white/55 px-2.5 py-1 text-[11px] font-semibold text-[#10241B] dark:bg-white/10 dark:text-slate-100">
                            {mat}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="grid gap-3 text-xs sm:grid-cols-2">
                      <div className="space-y-1">
                        <p className="font-bold text-emerald-700 dark:text-[#34D399]">Low-Budget Setup Tips</p>
                        {guide.lowBudgetTips.map((tip) => (
                          <p key={tip} className="leading-relaxed text-slate-600 dark:text-slate-300">• {tip}</p>
                        ))}
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-amber-700 dark:text-amber-300">Cheapest Sources (India)</p>
                        {guide.cheapestSources.map((src) => (
                          <p key={src} className="leading-relaxed text-slate-600 dark:text-slate-300">• {src}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    stopVoice();
                    const topic = selected.name;
                    setSelected(null);
                    onAskAi(
                      `Give me a practical small-business project report outline for setting up a value-added processing unit for ${topic} in India: best product to start first, machinery cost, FSSAI steps, PMFME subsidy eligibility, and profit tips.`,
                    );
                  }}
                  className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask AI for Detailed DPR &amp; Recipe
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
