import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface IndiaLiveClockProps {
  variant?: 'compact' | 'full';
  tone?: 'auto' | 'dark';
}

function getIstSnapshot() {
  const now = new Date();
  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(now)
    .toUpperCase();
  const date = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(now);
  return { time, date };
}

export function IndiaLiveClock({ variant = 'compact', tone = 'auto' }: IndiaLiveClockProps) {
  const [snap, setSnap] = useState(getIstSnapshot);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSnap(getIstSnapshot());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (variant === 'full') {
    const darkHero = tone === 'dark';
    return (
      <div
        className={`liquid-clock-chip inline-flex items-center gap-3 rounded-2xl px-4 py-2.5 backdrop-blur-xl ${
          darkHero
            ? 'border border-white/25 bg-black/40 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_-10px_rgba(0,0,0,0.5)]'
            : 'glass-sub border border-emerald-500/25'
        }`}
      >
        <span
          className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            darkHero
              ? 'bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/35'
              : 'bg-emerald-600/15 text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]'
          }`}
        >
          <Clock className="h-4.5 w-4.5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        </span>
        <div className="leading-tight">
          <p
            className={`font-mono text-sm font-bold tabular-nums ${
              darkHero ? 'text-white' : 'text-[#10241B] dark:text-white'
            }`}
          >
            {snap.time}{' '}
            <span
              className={`text-[11px] font-semibold ${
                darkHero ? 'text-emerald-300' : 'text-emerald-700 dark:text-[#34D399]'
              }`}
            >
              IST
            </span>
          </p>
          <p
            className={`text-[11px] font-medium ${
              darkHero ? 'text-emerald-50/85' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            India Live Time · {snap.date}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      title={`India Live Time (IST): ${snap.date} ${snap.time}`}
      className="glass-sub hidden items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-[#10241B] dark:text-slate-100 xl:inline-flex"
    >
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
      <span className="font-mono tabular-nums">{snap.time}</span>
      <span className="text-[10px] font-bold text-emerald-700 dark:text-[#34D399]">IST</span>
    </div>
  );
}
