import { Radio, Tag, Upload } from 'lucide-react';
import { formatFeedTimeIst, type LiveFeedRecord } from '../lib/liveFeedService';

interface LiveFeedBannerProps {
  workspace: 'farms' | 'value_added';
  items: LiveFeedRecord[];
  onOpenModal: () => void;
}

export function LiveFeedBanner({ workspace, items, onOpenModal }: LiveFeedBannerProps) {
  const isVA = workspace === 'value_added';
  const relevant = items
    .filter((it) => it.workspace === 'both' || it.workspace === workspace)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .slice(0, 4);

  return (
    <section className="glass-panel rounded-2xl p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            <Radio className="h-3 w-3 animate-pulse" />
            Live Feed
          </span>
          <p className="truncate text-xs font-semibold text-[#10241B] dark:text-white">
            {relevant.length > 0
              ? `${relevant.length} real-time update${relevant.length === 1 ? '' : 's'} synced`
              : 'Auto-synced real-time channel ready'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
            isVA
              ? 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-400 dark:text-[#060E0B]'
              : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]'
          }`}
        >
          <Upload className="h-3 w-3" />
          Upload Live Feed
        </button>
      </div>

      {relevant.length > 0 && (
        <div className="liquid-scroll-x mt-2.5 flex items-stretch gap-2.5 pb-1">
          {relevant.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={onOpenModal}
              className="glass-sub flex min-w-[230px] max-w-[300px] shrink-0 cursor-pointer flex-col justify-between gap-1 rounded-xl p-2.5 text-left transition hover:bg-white/75 dark:hover:bg-white/12"
            >
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span className={`font-bold uppercase ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
                  {it.pinned ? '📌 ' : ''}{it.state || 'All India'}
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {formatFeedTimeIst(it.updatedAt)}
                </span>
              </div>
              <p className="line-clamp-1 text-xs font-bold text-[#10241B] dark:text-white">
                {it.title}
              </p>
              {(it.attrKey || it.attrValue) && (
                <span className="inline-flex w-fit items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 dark:text-[#6EE7B7]">
                  <Tag className="h-2.5 w-2.5" />
                  {it.attrKey}: {it.attrValue}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
