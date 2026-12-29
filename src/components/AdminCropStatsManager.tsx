import { useState } from 'react';
import { BarChart3, Edit3, Plus, Trash2, X } from 'lucide-react';
import { deleteCropStat, saveCropStat } from '../lib/agroAllFeaturesService';
import { formatINR, INDIAN_STATES } from '../data/agriOptions';
import type { CropStatRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface AdminCropStatsManagerProps {
  items: CropStatRecord[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

const EMPTY_STAT: CropStatRecord = {
  id: '',
  cropId: '',
  cropName: '',
  state: 'Maharashtra',
  district: '',
  yieldPerAcre: 0,
  costPerAcre: 0,
  unitLabel: 'quintal',
  source: 'Sample',
  year: new Date().getFullYear(),
};

export function AdminCropStatsManager({
  items,
  onReload,
  onToast,
}: AdminCropStatsManagerProps) {
  const [editing, setEditing] = useState<CropStatRecord | null>(null);
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [busy, setBusy] = useState(false);

  const visibleItems =
    stateFilter === 'All'
      ? items
      : items.filter((item) => item.state === stateFilter || item.state === 'All');

  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none dark:text-white';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Regional Yield &amp; Cost per Acre Benchmarks
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LiquidSelect
            aria-label="Filter crop stats by state"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="glass-sub h-9 rounded-xl px-3 text-xs font-medium text-[#10241B] focus:outline-none dark:text-white"
          >
            <option value="All">All States ({items.length})</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </LiquidSelect>
          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_STAT })}
            className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Crop Stat
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#10241B]/10 bg-white/30 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">State / District</th>
                <th className="px-4 py-3 text-right">Yield / Acre</th>
                <th className="px-4 py-3 text-right">Cost / Acre</th>
                <th className="px-4 py-3">Source &amp; Year</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
              {visibleItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No crop statistics saved in Firestore yet. Click &ldquo;Add Crop Stat&rdquo;
                    to add state- or district-level yield and cost benchmarks.
                  </td>
                </tr>
              ) : (
                visibleItems.map((stat) => (
                  <tr key={stat.id} className="hover:bg-white/35 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#10241B] dark:text-white">
                        {stat.cropName}
                      </p>
                      <p className="font-mono text-[11px] text-emerald-700 dark:text-[#34D399]">
                        {stat.cropId}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
                      {stat.state}
                      {stat.district ? ` · ${stat.district}` : ' (All districts)'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#10241B] dark:text-white">
                      {stat.yieldPerAcre} {stat.unitLabel}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-amber-700 dark:text-[#E8A838]">
                      {formatINR(stat.costPerAcre)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <span>{stat.source || 'Sample'}</span>
                      <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                        ({stat.year})
                      </span>
                    </td>
                    <td className="space-x-1 whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...stat })}
                        className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteCropStat(stat.id);
                            await onReload();
                            onToast(`Removed ${stat.cropName} stat (${stat.state}).`);
                          } catch (err) {
                            onToast(err instanceof Error ? err.message : 'Failed to delete stat.');
                          }
                        }}
                        className="inline-flex cursor-pointer items-center rounded-lg p-1.5 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
                        aria-label="Delete crop stat"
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
                await saveCropStat({
                  ...editing,
                  cropId:
                    editing.cropId.trim() ||
                    editing.cropName
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '_')
                      .replace(/^_|_$/g, '')
                      .slice(0, 50),
                });
                setEditing(null);
                await onReload();
                onToast(`Saved crop stat for "${editing.cropName}".`);
              } catch (err) {
                onToast(err instanceof Error ? err.message : 'Failed to save crop stat.');
              } finally {
                setBusy(false);
              }
            }}
            className="glass-panel-strong w-full max-w-lg space-y-3 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {editing.id ? 'Edit Crop Stat' : 'Add Crop Stat'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Crop Name (e.g. Soybean)"
                value={editing.cropName}
                onChange={(e) => setEditing({ ...editing, cropName: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="Crop ID (auto if blank)"
                value={editing.cropId}
                onChange={(e) => setEditing({ ...editing, cropId: e.target.value })}
                className={`${inputCls} font-mono`}
              />
              <LiquidSelect
                value={editing.state}
                onChange={(e) => setEditing({ ...editing, state: e.target.value })}
                className={inputCls}
              >
                <option value="All">All India</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </LiquidSelect>
              <input
                placeholder="District (optional, e.g. Nashik)"
                value={editing.district}
                onChange={(e) => setEditing({ ...editing, district: e.target.value })}
                className={inputCls}
              />
              <input
                required
                type="number"
                min={0}
                step="0.1"
                placeholder="Yield per Acre"
                value={editing.yieldPerAcre || ''}
                onChange={(e) =>
                  setEditing({ ...editing, yieldPerAcre: Number(e.target.value) || 0 })
                }
                className={`${inputCls} font-mono`}
              />
              <input
                required
                placeholder="Unit (e.g. quintal, kg, tonne)"
                value={editing.unitLabel}
                onChange={(e) => setEditing({ ...editing, unitLabel: e.target.value })}
                className={inputCls}
              />
              <input
                required
                type="number"
                min={0}
                step="100"
                placeholder="Cost per Acre (INR)"
                value={editing.costPerAcre || ''}
                onChange={(e) =>
                  setEditing({ ...editing, costPerAcre: Number(e.target.value) || 0 })
                }
                className={`${inputCls} font-mono`}
              />
              <input
                required
                type="number"
                min={2000}
                max={2100}
                placeholder="Year"
                value={editing.year}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    year: Number(e.target.value) || new Date().getFullYear(),
                  })
                }
                className={`${inputCls} font-mono`}
              />
            </div>
            <input
              placeholder="Source (e.g. Sample, ICAR, State Agri Dept)"
              value={editing.source}
              onChange={(e) => setEditing({ ...editing, source: e.target.value })}
              className={inputCls}
            />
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
                Save Crop Stat
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
