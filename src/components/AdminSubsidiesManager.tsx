import { useState } from 'react';
import { Database, Edit3, Plus, Trash2, X } from 'lucide-react';
import {
  deleteSubsidy,
  saveSubsidy,
  seedSampleSubsidiesToCloud,
} from '../lib/agroAllFeaturesService';
import { INDIAN_STATES } from '../data/agriOptions';
import type { SubsidyRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface AdminSubsidiesManagerProps {
  items: SubsidyRecord[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

const EMPTY_SUBSIDY: SubsidyRecord = {
  id: '',
  cropId: 'ALL',
  state: 'All',
  name: '',
  benefit: '',
  eligibility: '',
  portalUrl: 'https://',
};

export function AdminSubsidiesManager({
  items,
  onReload,
  onToast,
}: AdminSubsidiesManagerProps) {
  const [editing, setEditing] = useState<SubsidyRecord | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSeed() {
    setBusy(true);
    try {
      const count = await seedSampleSubsidiesToCloud();
      await onReload();
      onToast(`Synced ${count} sample subsidy mappings to Firestore.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to sync subsidies.');
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none dark:text-white';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleSeed()}
          className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
        >
          <Database className="h-3.5 w-3.5" />
          Sync Sample Subsidies
        </button>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_SUBSIDY })}
          className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Subsidy
        </button>
      </div>

      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#10241B]/10 bg-white/30 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <th className="px-4 py-3">Scheme Name</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Crop ID</th>
                <th className="px-4 py-3">Benefit</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No subsidies saved in Firestore yet. Click &ldquo;Sync Sample Subsidies&rdquo;
                    or add one.
                  </td>
                </tr>
              ) : (
                items.map((sub) => (
                  <tr key={sub.id} className="hover:bg-white/35 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-semibold text-[#10241B] dark:text-white">
                      {sub.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
                      {!sub.state || sub.state === 'All' ? 'All India (Central)' : sub.state}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-emerald-700 dark:text-[#34D399]">
                      {sub.cropId}
                    </td>
                    <td className="max-w-md px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {sub.benefit}
                    </td>
                    <td className="space-x-1 whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...sub })}
                        className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSubsidy(sub.id);
                          await onReload();
                          onToast(`Removed ${sub.name}.`);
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
                await saveSubsidy(editing);
                setEditing(null);
                await onReload();
                onToast(`Saved subsidy "${editing.name}".`);
              } finally {
                setBusy(false);
              }
            }}
            className="glass-panel-strong w-full max-w-md space-y-3 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {editing.id ? 'Edit Subsidy' : 'Add Subsidy'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              required
              placeholder="Scheme Name"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className={inputCls}
            />
            <input
              required
              placeholder="Crop ID (e.g. ALL, turmeric, banana_g9)"
              value={editing.cropId}
              onChange={(e) => setEditing({ ...editing, cropId: e.target.value })}
              className={`${inputCls} font-mono`}
            />
            <LiquidSelect
              aria-label="Scheme state"
              value={editing.state || 'All'}
              onChange={(e) => setEditing({ ...editing, state: e.target.value })}
              className={inputCls}
            >
              <option value="All">All India (Central Scheme)</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </LiquidSelect>
            <textarea
              required
              rows={2}
              placeholder="Benefit Summary"
              value={editing.benefit}
              onChange={(e) => setEditing({ ...editing, benefit: e.target.value })}
              className="glass-sub w-full rounded-xl p-3 text-sm focus:outline-none"
            />
            <input
              placeholder="Eligibility"
              value={editing.eligibility}
              onChange={(e) => setEditing({ ...editing, eligibility: e.target.value })}
              className={inputCls}
            />
            <input
              placeholder="Official Portal URL (https://...)"
              value={editing.portalUrl}
              onChange={(e) => setEditing({ ...editing, portalUrl: e.target.value })}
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
                Save Subsidy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
