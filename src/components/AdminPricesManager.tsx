import { useState } from 'react';
import {
  Database,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatINR, INDIAN_STATES } from '../data/agriOptions';
import {
  bulkUploadMarketPrices,
  deleteMarketPrice,
  saveMarketPrice,
  seedSampleMarketPricesToCloud,
} from '../lib/agroExtraService';
import type { MarketPriceRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface AdminPricesManagerProps {
  items: MarketPriceRecord[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

const EMPTY_PRICE: MarketPriceRecord = {
  id: '',
  crop: '',
  market: '',
  state: 'Tamil Nadu',
  pricePerQuintal: 2000,
  priceDate: new Date().toISOString().slice(0, 10),
  sourceNote: 'Uploaded by Admin',
};

export function AdminPricesManager({ items, onReload, onToast }: AdminPricesManagerProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<MarketPriceRecord | null>(null);
  const [csvText, setCsvText] = useState('');
  const [showCsvPanel, setShowCsvPanel] = useState(false);
  const [busy, setBusy] = useState(false);

  const filtered = items
    .filter((row) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        row.crop.toLowerCase().includes(q) ||
        row.market.toLowerCase().includes(q) ||
        row.state.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.priceDate.localeCompare(a.priceDate));

  async function handleSeedSample() {
    setBusy(true);
    try {
      const count = await seedSampleMarketPricesToCloud();
      await onReload();
      onToast(`Synced ${count} sample market price rows to Firestore.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to sync sample prices.');
    } finally {
      setBusy(false);
    }
  }

  function parseCsvRows(raw: string): Omit<MarketPriceRecord, 'id' | 'updatedAt'>[] {
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const out: Omit<MarketPriceRecord, 'id' | 'updatedAt'>[] = [];
    for (const line of lines) {
      const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length < 5) continue;
      if (parts[0].toLowerCase() === 'crop') continue;
      const price = Number(parts[3]);
      if (!Number.isFinite(price) || price <= 0) continue;
      out.push({
        crop: parts[0],
        market: parts[1],
        state: parts[2] || 'Tamil Nadu',
        pricePerQuintal: Math.round(price),
        priceDate: parts[4],
        sourceNote: parts[5] || 'CSV Upload by Admin',
      });
    }
    return out;
  }

  async function handleBulkUpload() {
    const rows = parseCsvRows(csvText);
    if (rows.length === 0) {
      onToast('No valid CSV rows found. Use: crop,market,state,pricePerQuintal,priceDate');
      return;
    }
    setBusy(true);
    try {
      const count = await bulkUploadMarketPrices(rows);
      setCsvText('');
      setShowCsvPanel(false);
      await onReload();
      onToast(`Uploaded ${count} market price rows to Firestore.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to upload CSV prices.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCsvFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
    setShowCsvPanel(true);
  }

  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/45 dark:text-white';

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <label className="glass-sub flex h-10 w-full items-center gap-2 rounded-xl px-3 sm:w-72">
          <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, market, state…"
            className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-500 focus:outline-none dark:text-white"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeedSample()}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] disabled:opacity-60 dark:text-white"
          >
            <Database className="h-3.5 w-3.5" />
            Sync Sample Prices
          </button>
          <button
            type="button"
            onClick={() => setShowCsvPanel((v) => !v)}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            CSV Bulk Upload
          </button>
          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_PRICE })}
            className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Price
          </button>
        </div>
      </div>

      {showCsvPanel && (
        <div className="glass-panel space-y-3 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                Bulk Upload Mandi Prices (CSV)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Format: <code className="font-mono">crop,market,state,pricePerQuintal,priceDate</code>
              </p>
            </div>
            <label className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#10241B] dark:text-white">
              <Upload className="h-3.5 w-3.5" />
              Choose .CSV File
              <input type="file" accept=".csv,text/csv" onChange={handleCsvFileChange} className="hidden" />
            </label>
          </div>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={`Turmeric,Erode Mandi,Tamil Nadu,14600,2026-12-28\nPaddy,Thanjavur,Tamil Nadu,2400,2026-12-28`}
            className="glass-sub w-full rounded-xl p-3 font-mono text-xs text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/45 dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCsvPanel(false)}
              className="glass-sub cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleBulkUpload()}
              className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B]"
            >
              {busy ? 'Uploading…' : 'Upload Rows to Cloud'}
            </button>
          </div>
        </div>
      )}

      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#10241B]/10 bg-white/30 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Market</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">₹ / Quintal</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    No market prices in Firestore yet. Click &ldquo;Sync Sample Prices&rdquo;, add a
                    row, or upload a CSV file.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-white/35 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-semibold text-[#10241B] dark:text-white">
                      {row.crop}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                      {row.market}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {row.state}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {row.priceDate}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                      {formatINR(row.pricePerQuintal)}
                    </td>
                    <td className="space-x-1 whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...row })}
                        className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#10241B] dark:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label="Delete price"
                        onClick={async () => {
                          await deleteMarketPrice(row.id);
                          await onReload();
                          onToast(`Removed ${row.crop} (${row.market}) price.`);
                        }}
                        className="inline-flex cursor-pointer items-center rounded-lg p-1.5 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await saveMarketPrice(editing);
                setEditing(null);
                await onReload();
                onToast(`Saved ${editing.crop} price.`);
              } finally {
                setBusy(false);
              }
            }}
            className="glass-panel-strong w-full max-w-md space-y-4 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                {editing.id ? 'Edit Market Price' : 'Add Market Price'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Crop Name
                </label>
                <input
                  required
                  value={editing.crop}
                  onChange={(e) => setEditing({ ...editing, crop: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Market / Mandi
                </label>
                <input
                  required
                  value={editing.market}
                  onChange={(e) => setEditing({ ...editing, market: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  State
                </label>
                <LiquidSelect
                  value={editing.state}
                  onChange={(e) => setEditing({ ...editing, state: e.target.value })}
                  className={inputCls}
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      {s}
                    </option>
                  ))}
                </LiquidSelect>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Price / Quintal (₹)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={1000000}
                  value={editing.pricePerQuintal}
                  onChange={(e) =>
                    setEditing({ ...editing, pricePerQuintal: Number(e.target.value) })
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Date (YYYY-MM-DD)
                </label>
                <input
                  required
                  type="date"
                  value={editing.priceDate}
                  onChange={(e) => setEditing({ ...editing, priceDate: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Source Note
                </label>
                <input
                  maxLength={120}
                  value={editing.sourceNote}
                  onChange={(e) => setEditing({ ...editing, sourceNote: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="glass-sub cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
              >
                {busy ? 'Saving…' : 'Save Price'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
