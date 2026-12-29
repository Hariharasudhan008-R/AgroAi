import { useState } from 'react';
import { formatCompactINR, formatINR } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import { useTheme } from '../lib/themeContext';
import type { CropRecommendation } from '../types';

interface ComparisonChartProps {
  items: CropRecommendation[];
}

export function ComparisonChart({ items }: ComparisonChartProps) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === 'dark';

  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    detail: string;
  } | null>(null);

  if (items.length === 0) return null;

  const width = 760;
  const height = 280;
  const pad = { top: 26, right: 20, bottom: 54, left: 66 };
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;

  const maxVal = Math.max(50000, ...items.flatMap((i) => [i.investment, i.expenses, i.netProfit]));
  const niceMax = Math.ceil(maxVal / 50000) * 50000;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const groupWidth = chartW / items.length;
  const barW = Math.min(34, (groupWidth - 36) / 3);
  const barGap = 8;
  const totalBarsW = barW * 3 + barGap * 2;

  const bestProfit = Math.max(...items.map((i) => i.netProfit));
  const bestROI = Math.max(...items.map((i) => i.roi));

  const gridStroke = isDark ? '#24382E' : '#DDE3D8';
  const axisStroke = isDark ? '#334E40' : '#B8C4B4';
  const tickFill = isDark ? '#94A3B8' : '#64748B';
  const labelFill = isDark ? '#F1F5F9' : '#13261B';
  const valFill = isDark ? '#CBD5E1' : '#334155';

  const investColor = isDark ? '#38BDF8' : '#0369A1';
  const expenseColor = isDark ? '#E8A838' : '#B45309';
  const profitColor = isDark ? '#34D399' : '#047857';

  return (
    <div className="glass-panel space-y-6 rounded-2xl p-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Side-by-side comparison
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-[#13261B] dark:text-white">
            {t.investment} vs. {t.expenses} vs. {t.netProfit}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0369A1] dark:bg-[#38BDF8]" />
            {t.investment}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#B45309] dark:bg-[#E8A838]" />
            {t.expenses}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#047857] dark:bg-[#34D399]" />
            {t.netProfit}
          </span>
        </div>
      </div>

      <div className="glass-sub relative overflow-x-auto rounded-xl p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[540px] select-none"
          role="img"
          aria-label="Grouped comparison bar chart of investment, operating expenses, and net profit"
        >
          {ticks.map((ratio) => {
            const val = niceMax * ratio;
            const y = pad.top + chartH - ratio * chartH;
            return (
              <g key={ratio}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke={gridStroke}
                  strokeDasharray="4 4"
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill={tickFill}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {formatCompactINR(val)}
                </text>
              </g>
            );
          })}

          <line
            x1={pad.left}
            y1={pad.top + chartH}
            x2={width - pad.right}
            y2={pad.top + chartH}
            stroke={axisStroke}
            strokeWidth="1.25"
          />

          {items.map((item, index) => {
            const centerX = pad.left + groupWidth * index + groupWidth / 2;
            const startX = centerX - totalBarsW / 2;
            const series = [
              { label: t.investment, val: item.investment, color: investColor },
              { label: t.expenses, val: item.expenses, color: expenseColor },
              { label: t.netProfit, val: item.netProfit, color: profitColor },
            ];
            const shortName = item.name.length > 20 ? `${item.name.slice(0, 19)}…` : item.name;

            return (
              <g key={item.id}>
                {series.map((s, sIdx) => {
                  const barH = Math.max(4, (s.val / niceMax) * chartH);
                  const x = startX + sIdx * (barW + barGap);
                  const y = pad.top + chartH - barH;
                  return (
                    <g key={s.label}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx="3"
                        fill={s.color}
                        className="cursor-pointer transition-opacity duration-150 hover:opacity-80"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                          if (!rect) return;
                          setTooltip({
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top,
                            title: item.name,
                            detail: `${s.label}: ${formatINR(s.val)}`,
                          });
                        }}
                        onMouseMove={(e) => {
                          const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                          if (!rect) return;
                          setTooltip({
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top,
                            title: item.name,
                            detail: `${s.label}: ${formatINR(s.val)}`,
                          });
                        }}
                        onMouseLeave={() => setTooltip(null)}
                      />
                      <text
                        x={x + barW / 2}
                        y={y - 6}
                        textAnchor="middle"
                        fill={valFill}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {formatCompactINR(s.val)}
                      </text>
                    </g>
                  );
                })}
                <text
                  x={centerX}
                  y={height - 25}
                  textAnchor="middle"
                  fill={labelFill}
                  fontSize="12"
                  fontWeight="600"
                >
                  {shortName}
                </text>
                <text
                  x={centerX}
                  y={height - 9}
                  textAnchor="middle"
                  fill={tickFill}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ROI {item.roi}% · {item.risk}
                </text>
              </g>
            );
          })}
        </svg>

        {tooltip && (
          <div
            className="pointer-events-none absolute z-10 rounded-lg border border-[#24382E] bg-[#0C1410] px-3 py-2 text-xs text-white shadow-xl"
            style={{
              left: Math.max(8, tooltip.x + 12),
              top: Math.max(8, tooltip.y - 48),
            }}
          >
            <p className="whitespace-nowrap font-semibold text-[#E8A838]">{tooltip.title}</p>
            <p className="whitespace-nowrap font-mono tabular-nums">{tooltip.detail}</p>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#DDE3D8] dark:border-[#24382E]">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#DDE3D8] bg-[#F5F6F2] text-xs font-semibold text-slate-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300">
              <th className="px-4 py-3">Crop or venture</th>
              <th className="px-4 py-3 text-right">{t.investment}</th>
              <th className="px-4 py-3 text-right">{t.expenses}</th>
              <th className="px-4 py-3 text-right">{t.netProfit}</th>
              <th className="px-4 py-3 text-right">ROI</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Water Need</th>
              <th className="px-4 py-3">Payback</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3D8]/70 text-sm dark:divide-[#24382E]/80">
            {items.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-[#192921]/60"
              >
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#13261B] dark:text-white">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.scaleLabel} · Eco {item.sustainability}/5
                  </p>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-sky-700 dark:text-sky-300">
                  {formatINR(item.investment)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-700 dark:text-[#E8A838]">
                  {formatINR(item.expenses)}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      item.netProfit === bestProfit
                        ? 'text-emerald-700 dark:text-[#34D399]'
                        : 'text-[#13261B] dark:text-white'
                    }`}
                  >
                    {formatINR(item.netProfit)}
                  </span>
                  {item.netProfit === bestProfit && (
                    <span className="block text-[11px] font-medium text-emerald-700 dark:text-[#34D399]">
                      Highest profit
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                  <span
                    className={
                      item.roi === bestROI
                        ? 'text-amber-700 dark:text-[#E8A838]'
                        : 'text-slate-700 dark:text-slate-300'
                    }
                  >
                    {item.roi}%
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">{item.risk}</td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                  {item.waterNeed}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[#13261B] dark:text-slate-200">
                  {item.payback}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
