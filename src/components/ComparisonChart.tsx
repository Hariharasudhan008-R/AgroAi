import { useState } from 'react';
import { formatCompactINR, formatINR } from '../data/agriOptions';
import type { CropRecommendation } from '../types';

interface ComparisonChartProps {
  items: CropRecommendation[];
}

export function ComparisonChart({ items }: ComparisonChartProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    detail: string;
  } | null>(null);

  if (items.length === 0) return null;

  const width = 760;
  const height = 276;
  const pad = { top: 24, right: 20, bottom: 52, left: 64 };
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

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Side-by-side comparison</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">
            Investment vs. Operating Expenses vs. Net Profit
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#14532D]" />
            Investment
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#D97706]" />
            Expenses
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#16A34A]" />
            Net Profit
          </span>
        </div>
      </div>

      <div className="relative bg-[#F7F9F7] border border-slate-200/80 rounded-lg p-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[540px] h-auto select-none"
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
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748B"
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
            stroke="#CBD5E1"
            strokeWidth="1.25"
          />

          {items.map((item, index) => {
            const centerX = pad.left + groupWidth * index + groupWidth / 2;
            const startX = centerX - totalBarsW / 2;
            const series = [
              { label: 'Investment', val: item.investment, color: '#14532D' },
              { label: 'Expenses', val: item.expenses, color: '#D97706' },
              { label: 'Net Profit', val: item.netProfit, color: '#16A34A' },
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
                        fill="#334155"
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
                  y={height - 24}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="12"
                  fontWeight="600"
                >
                  {shortName}
                </text>
                <text
                  x={centerX}
                  y={height - 8}
                  textAnchor="middle"
                  fill="#64748B"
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
            className="pointer-events-none absolute z-10 bg-slate-900 text-white px-3 py-2 rounded-lg shadow-lg text-xs"
            style={{
              left: Math.max(8, tooltip.x + 12),
              top: Math.max(8, tooltip.y - 48),
            }}
          >
            <p className="font-semibold text-amber-300 whitespace-nowrap">{tooltip.title}</p>
            <p className="font-mono tabular-nums whitespace-nowrap">{tooltip.detail}</p>
          </div>
        )}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-[#F7F9F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Crop or venture</th>
              <th className="py-3 px-4 text-right">Investment</th>
              <th className="py-3 px-4 text-right">Expenses</th>
              <th className="py-3 px-4 text-right">Net Profit</th>
              <th className="py-3 px-4 text-right">ROI</th>
              <th className="py-3 px-4">Risk</th>
              <th className="py-3 px-4">Water Need</th>
              <th className="py-3 px-4">Payback</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.scaleLabel} · Eco {item.sustainability}/5
                  </p>
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(item.investment)}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#B45309]">
                  {formatINR(item.expenses)}
                </td>
                <td className="py-3 px-4 text-right">
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      item.netProfit === bestProfit ? 'text-[#15803D]' : 'text-slate-900'
                    }`}
                  >
                    {formatINR(item.netProfit)}
                  </span>
                  {item.netProfit === bestProfit && (
                    <span className="block text-[11px] text-[#15803D] font-medium">Highest profit</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                  <span className={item.roi === bestROI ? 'text-[#14532D]' : 'text-slate-700'}>
                    {item.roi}%
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-slate-700">{item.risk}</td>
                <td className="py-3 px-4 text-xs text-slate-600">{item.waterNeed}</td>
                <td className="py-3 px-4 text-xs font-medium text-slate-800 whitespace-nowrap">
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
