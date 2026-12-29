import { useMemo } from 'react';
import { jsPDF } from 'jspdf';
import {
  Download,
  ExternalLink,
  FileJson,
  FileSpreadsheet,
  FileText,
  Lock,
} from 'lucide-react';
import { formatINR } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import type { FarmPlanRecord, FarmRecord } from '../types';

interface ReportsViewProps {
  signedIn: boolean;
  userName: string;
  plans: FarmPlanRecord[];
  farms: FarmRecord[];
  masked: boolean;
  onOpenAuth: () => void;
  onToast: (msg: string) => void;
}

export function ReportsView({
  signedIn,
  userName,
  plans,
  farms,
  masked,
  onOpenAuth,
  onToast,
}: ReportsViewProps) {
  const { t } = useI18n();

  const stats = useMemo(() => {
    const totalInvest = plans.reduce((s, p) => s + (Number(p.investment) || 0), 0);
    const totalProfit = plans.reduce((s, p) => s + (Number(p.netProfit) || 0), 0);
    const avgRoi =
      plans.length > 0
        ? Math.round(plans.reduce((s, p) => s + (Number(p.roi) || 0), 0) / plans.length)
        : 0;
    const totalAcres = farms.reduce((s, f) => s + (Number(f.acres) || 0), 0);
    return { totalInvest, totalProfit, avgRoi, totalAcres };
  }, [plans, farms]);

  const fmt = (val: number) => (masked ? '••••••' : formatINR(val));

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(val: unknown): string {
    const raw = String(val ?? '');
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function handleExportCsv() {
    if (plans.length === 0) {
      onToast('No saved farm plans to export yet.');
      return;
    }
    const header = 'Farm Name,Crop,State,Acres,Investment,Expenses,Revenue,Net Profit,ROI %,Risk,Status';
    const lines = plans.map((p) =>
      [
        csvCell(p.farmName),
        csvCell(p.cropName),
        csvCell(p.state),
        Number(p.acres) || 0,
        Number(p.investment) || 0,
        Number(p.expenses) || 0,
        Number(p.revenue) || 0,
        Number(p.netProfit) || 0,
        Number(p.roi) || 0,
        csvCell(p.risk),
        csvCell(p.status),
      ].join(','),
    );
    downloadFile('agriprofit_report.csv', [header, ...lines].join('\n'), 'text/csv;charset=utf-8');
    onToast('Downloaded CSV report.');
  }

  function handleExportJson() {
    const payload = {
      generatedAt: new Date().toISOString(),
      farmer: userName || 'Guest',
      disclaimer: 'Estimates only, not guaranteed profit.',
      summary: stats,
      farms,
      plans,
    };
    downloadFile(
      'agriprofit_report.json',
      JSON.stringify(payload, null, 2),
      'application/json',
    );
    onToast('Downloaded JSON report.');
  }

  function handleDownloadPdf() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const dateStr = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });

    doc.setFillColor(16, 36, 27);
    doc.rect(0, 0, 595, 86, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('AgriProfit AI — Farm Profit Report', 40, 42);
    doc.setFontSize(10);
    doc.setTextColor(200, 240, 220);
    doc.text(`Prepared for: ${userName || 'Farmer Account'}   |   Date: ${dateStr}`, 40, 64);

    doc.setTextColor(20, 35, 28);
    doc.setFontSize(13);
    doc.text('Portfolio Summary', 40, 118);

    doc.setFontSize(10);
    doc.setTextColor(60, 75, 68);
    doc.text(`Saved Farms: ${farms.length} (${stats.totalAcres.toFixed(1)} acres total)`, 40, 138);
    doc.text(`Saved Predictions / Plans: ${plans.length}`, 40, 155);
    doc.text(`Total Planned Investment: Rs. ${stats.totalInvest.toLocaleString('en-IN')}`, 40, 172);
    doc.text(`Total Estimated Net Profit: Rs. ${stats.totalProfit.toLocaleString('en-IN')}`, 40, 189);
    doc.text(`Average ROI: ${stats.avgRoi}%`, 40, 206);

    let y = 240;

    if (farms.length > 0) {
      doc.setTextColor(20, 35, 28);
      doc.setFontSize(13);
      doc.text('Saved Farms', 40, y);
      y += 18;
      doc.setFontSize(9);
      doc.setTextColor(60, 75, 68);
      for (const f of farms.slice(0, 12)) {
        if (y > 760) {
          doc.addPage();
          y = 48;
        }
        doc.text(
          `- ${String(f.name || 'Farm')} | ${String(f.district || '')}, ${String(f.state || '')} | ${Number(f.acres) || 0} ac | ${String(f.soilType || '')} | ${String(f.season || '')} | Budget: Rs. ${(Number(f.budget) || 0).toLocaleString('en-IN')}`,
          44,
          y,
        );
        y += 16;
      }
      y += 14;
    }

    doc.setTextColor(20, 35, 28);
    doc.setFontSize(13);
    doc.text('Prediction & Plan Comparison', 40, y);
    y += 20;

    if (plans.length === 0) {
      doc.setFontSize(10);
      doc.setTextColor(90, 100, 95);
      doc.text('No saved predictions yet. Run the Profit Simulator and click Save Plan.', 44, y);
      y += 20;
    } else {
      doc.setFillColor(235, 242, 238);
      doc.rect(40, y - 12, 515, 18, 'F');
      doc.setFontSize(9);
      doc.setTextColor(16, 36, 27);
      doc.text('Crop / Venture', 46, y);
      doc.text('State / Acres', 200, y);
      doc.text('Cost (Rs)', 315, y);
      doc.text('Net Profit (Rs)', 395, y);
      doc.text('ROI / Risk', 490, y);
      y += 18;

      doc.setTextColor(50, 65, 58);
      for (const p of plans.slice(0, 30)) {
        if (y > 760) {
          doc.addPage();
          y = 48;
        }
        const totalCost = (Number(p.investment) || 0) + (Number(p.expenses) || 0);
        doc.text(String(p.cropName || 'Crop').slice(0, 28), 46, y);
        doc.text(`${String(p.state || '').slice(0, 12)} · ${Number(p.acres) || 0}ac`, 200, y);
        doc.text(totalCost.toLocaleString('en-IN'), 315, y);
        doc.text((Number(p.netProfit) || 0).toLocaleString('en-IN'), 395, y);
        doc.text(`${Number(p.roi) || 0}% · ${String(p.risk || '')}`, 490, y);
        y += 16;
      }
    }

    doc.setFontSize(8);
    doc.setTextColor(120, 125, 120);
    doc.text(
      'Disclaimer: Figures are planning estimates only, not guaranteed profit. Verify live mandi prices on Agmarknet / e-NAM.',
      40,
      805,
    );

    doc.save('AgriProfit_AI_Report.pdf');
    onToast('Downloaded PDF report.');
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.reportsTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.reportsSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="glass-sheen inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            <Download className="h-4 w-4" />
            Download PDF Report
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <FileJson className="h-3.5 w-3.5" />
            JSON
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Saved Farms
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#10241B] dark:text-white">
            {farms.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.totalAcres.toFixed(1)} total acres
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Prediction History
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#10241B] dark:text-white">
            {plans.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Saved cloud plans</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Est. Profit
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 dark:text-[#34D399]">
            {fmt(stats.totalProfit)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Estimates only</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Average ROI
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 dark:text-[#E8A838]">
            {stats.avgRoi}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across saved plans</p>
        </div>
      </div>

      {!signedIn && (
        <div className="glass-panel flex flex-col items-center justify-between gap-4 rounded-2xl p-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="glass-sub flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Lock className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Sign in to include all your cloud-saved farms and crop predictions inside your PDF
              report.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="glass-sheen shrink-0 cursor-pointer rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            {t.signIn}
          </button>
        </div>
      )}

      {/* Comparison Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-[#10241B]/10 px-5 py-4 dark:border-white/10">
          <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
            Side-by-Side Prediction Comparison
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Estimates only, not guaranteed profit. Verify current mandi prices before investing.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#10241B]/10 bg-white/30 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <th className="px-4 py-3">Farm &amp; Crop</th>
                <th className="px-4 py-3">Region / Land</th>
                <th className="px-4 py-3 text-right">Investment</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">Est. Profit</th>
                <th className="px-4 py-3 text-right">ROI / Risk</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
              {plans.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    No saved predictions yet. Open Profit Simulator and save a plan to compare here.
                  </td>
                </tr>
              ) : (
                plans.map((p) => (
                  <tr key={p.id} className="hover:bg-white/35 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#10241B] dark:text-white">{p.cropName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{p.farmName}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {p.state} · {p.acres} ac
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {fmt(p.investment)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-sky-700 dark:text-sky-300">
                      {fmt(p.revenue)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                      {fmt(p.netProfit)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      <span className="font-mono font-semibold text-amber-700 dark:text-[#E8A838]">
                        {p.roi}%
                      </span>{' '}
                      · {p.risk}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#10241B] dark:text-white">
                      {p.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attached AGRO AI Specification Document */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="glass-sub flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
            <FileText className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
              AGRO AI Web App Specification PDF
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Full 3-page product blueprint covering roles, prediction formula, data design, APIs,
              and security standards.
            </p>
          </div>
        </div>
        <a
          href="/assets/aistudio/AGRO_AI_Web_App_Details_16858dfb.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-sub glass-sheen inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
        >
          View / Download PDF
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
