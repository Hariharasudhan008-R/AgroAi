import { Star, Trash2 } from 'lucide-react';
import {
  deleteFeedbackAdmin,
  deleteSupportTicket,
  updateSupportTicketStatusAdmin,
} from '../lib/agroAllFeaturesService';
import type { FeedbackRecord, SupportStatus, SupportTicketRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface AdminSupportManagerProps {
  tickets: SupportTicketRecord[];
  feedbacks: FeedbackRecord[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminSupportManager({
  tickets,
  feedbacks,
  onReload,
  onToast,
}: AdminSupportManagerProps) {
  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
      : '—';
  const avgNps =
    feedbacks.length > 0
      ? (feedbacks.reduce((s, f) => s + f.npsScore, 0) / feedbacks.length).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-[#10241B]/10 px-5 py-3.5 dark:border-white/10">
          <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
            Support Tickets &amp; Field Agent Visits ({tickets.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#10241B]/10 bg-white/30 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <th className="px-4 py-3">Farmer</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No support requests submitted yet.
                  </td>
                </tr>
              ) : (
                tickets.map((tk) => (
                  <tr key={`${tk.ownerId}-${tk.id}`}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#10241B] dark:text-white">{tk.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{tk.phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3 font-medium">{tk.topic}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-600 dark:text-slate-300">
                      {tk.message}
                    </td>
                    <td className="px-4 py-3">
                      <LiquidSelect
                        value={tk.status}
                        onChange={async (e) => {
                          const next = e.target.value as SupportStatus;
                          await updateSupportTicketStatusAdmin(tk.ownerId, tk.id, next);
                          await onReload();
                          onToast(`Updated ticket status to ${next}.`);
                        }}
                        className="glass-sub h-8 rounded-lg px-2 text-xs font-semibold"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </LiquidSelect>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSupportTicket(tk.ownerId, tk.id);
                          await onReload();
                          onToast('Deleted ticket.');
                        }}
                        className="cursor-pointer rounded p-1.5 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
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

      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#10241B]/10 px-5 py-3.5 dark:border-white/10">
          <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
            Farmer Ratings &amp; NPS Feedback ({feedbacks.length})
          </h3>
          <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-[#34D399]">
            Avg Rating: {avgRating}/5 · Avg NPS: {avgNps}/10
          </p>
        </div>
        <div className="divide-y divide-[#10241B]/10 dark:divide-white/10">
          {feedbacks.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No feedback submitted yet.</p>
          ) : (
            feedbacks.map((fb) => (
              <div
                key={`${fb.ownerId}-${fb.id}`}
                className="flex items-start justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-[#10241B] dark:text-white">
                    {fb.name}
                    <span className="inline-flex items-center gap-0.5 font-mono text-[#E8A838]">
                      <Star className="h-3 w-3 fill-[#E8A838]" />
                      {fb.rating}/5
                    </span>
                    <span className="font-mono text-emerald-700 dark:text-[#34D399]">
                      NPS {fb.npsScore}/10
                    </span>
                  </p>
                  {fb.comment && (
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{fb.comment}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteFeedbackAdmin(fb.ownerId, fb.id);
                    await onReload();
                    onToast('Deleted feedback.');
                  }}
                  className="cursor-pointer rounded p-1.5 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
