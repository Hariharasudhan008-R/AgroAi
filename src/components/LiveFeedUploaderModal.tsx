import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileUp,
  Loader2,
  Lock,
  PauseCircle,
  Pin,
  Plus,
  Radio,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../lib/authContext';
import {
  LIVE_FEED_TABS,
  deleteLiveFeedItem,
  formatFeedTimeIst,
  publishLiveFeedItem,
  toggleLiveFeedPin,
  type LiveFeedPriority,
  type LiveFeedRecord,
  type LiveFeedTab,
  type LiveFeedWorkspace,
} from '../lib/liveFeedService';
import { LiquidSelect } from './LiquidSelect';
import {
  PREMIUM_FEATURES_TEMPORARILY_DISABLED,
  isFeatureBlocked,
} from '../lib/subscriptionConfig';

interface LiveFeedUploaderModalProps {
  open: boolean;
  onClose: () => void;
  workspace: 'farms' | 'value_added';
  items: LiveFeedRecord[];
  onToast: (msg: string) => void;
  onAskAi?: (prompt: string) => void;
}

export function LiveFeedUploaderModal({
  open,
  onClose,
  workspace,
  items,
  onToast,
  onAskAi,
}: LiveFeedUploaderModalProps) {
  const { user, isAdmin, openAuthModal } = useFirebaseAuth();
  const isVA = workspace === 'value_added';
  const uploadBlocked = isFeatureBlocked('live_feed_upload', workspace);

  const [mode, setMode] = useState<'stream' | 'upload' | 'bulk'>('stream');
  const [filterTab, setFilterTab] = useState<'all' | LiveFeedTab>('all');

  // Single entry form
  const [targetWs, setTargetWs] = useState<LiveFeedWorkspace>(workspace);
  const [tab, setTab] = useState<LiveFeedTab>(isVA ? 'foods_fssai' : 'market');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [stateName, setStateName] = useState('All India');
  const [source, setSource] = useState('AgriProfit Live');
  const [sourceUrl, setSourceUrl] = useState('');
  const [priority, setPriority] = useState<LiveFeedPriority>('important');
  const [attrKey, setAttrKey] = useState('');
  const [attrValue, setAttrValue] = useState('');
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Bulk JSON / CSV uploader
  const [bulkText, setBulkText] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const visibleItems = items.filter((it) => {
    if (filterTab !== 'all' && it.tab !== filterTab) return false;
    return true;
  });

  const sortedItems = [...visibleItems].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !isAdmin) return;
    if (!title.trim()) {
      setErrorMsg('Please enter a headline or attribute title.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await publishLiveFeedItem(
        {
          workspace: targetWs,
          tab,
          title,
          summary,
          state: stateName,
          source,
          sourceUrl,
          priority,
          attrKey,
          attrValue,
          pinned,
        },
        user.uid,
      );
      setTitle('');
      setSummary('');
      setAttrKey('');
      setAttrValue('');
      setSourceUrl('');
      setPinned(false);
      onToast('Live Feed pushed! Updating across all open devices in real time.');
      setMode('stream');
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message.includes('permission')
          ? 'Only the verified owner admin account can broadcast live feeds.'
          : 'Could not publish live feed. Check fields and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFileSelect(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setBulkText(text);
      onToast(`Loaded ${file.name}. Click "Broadcast All Live" to publish.`);
    } catch {
      setErrorMsg('Could not read file. Use a .json or .csv file.');
    }
    ev.target.value = '';
  }

  async function handleBulkPublish() {
    if (!user || !isAdmin) return;
    const raw = bulkText.trim();
    if (!raw) {
      setErrorMsg('Paste JSON array or CSV rows (title,summary,tab,workspace,attrKey,attrValue,state).');
      return;
    }
    setBulkBusy(true);
    setErrorMsg('');
    let entries: Array<Record<string, string>> = [];
    try {
      if (raw.startsWith('[') || raw.startsWith('{')) {
        const parsed = JSON.parse(raw) as unknown;
        entries = (Array.isArray(parsed) ? parsed : [parsed]) as Array<Record<string, string>>;
      } else {
        const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const startIdx = /^title\s*,/i.test(lines[0] || '') ? 1 : 0;
        entries = lines.slice(startIdx).map((line) => {
          const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          return {
            title: cols[0] || '',
            summary: cols[1] || '',
            tab: cols[2] || (isVA ? 'foods_fssai' : 'market'),
            workspace: cols[3] || workspace,
            attrKey: cols[4] || '',
            attrValue: cols[5] || '',
            state: cols[6] || 'All India',
            priority: cols[7] || 'normal',
          };
        });
      }
      const valid = entries.filter((e) => e && typeof e.title === 'string' && e.title.trim()).slice(0, 25);
      if (valid.length === 0) {
        setErrorMsg('No valid rows found. Ensure each entry has a title.');
        setBulkBusy(false);
        return;
      }
      const allowedTabs = new Set(LIVE_FEED_TABS.map((t) => t.id));
      for (const row of valid) {
        const rowTab = allowedTabs.has(row.tab as LiveFeedTab)
          ? (row.tab as LiveFeedTab)
          : isVA
            ? 'foods_fssai'
            : 'market';
        const rowWs: LiveFeedWorkspace =
          row.workspace === 'farms' || row.workspace === 'value_added' || row.workspace === 'both'
            ? row.workspace
            : workspace;
        const rowPri: LiveFeedPriority =
          row.priority === 'urgent' || row.priority === 'important' ? row.priority : 'normal';
        await publishLiveFeedItem(
          {
            workspace: rowWs,
            tab: rowTab,
            title: row.title,
            summary: row.summary || '',
            source: row.source || 'Live Feed Upload',
            sourceUrl: row.sourceUrl || '',
            state: row.state || 'All India',
            priority: rowPri,
            attrKey: row.attrKey || '',
            attrValue: row.attrValue || '',
          },
          user.uid,
        );
      }
      setBulkText('');
      onToast(`Published ${valid.length} live updates in real time!`);
      setMode('stream');
    } catch {
      setErrorMsg('Could not parse bulk input. Check JSON or CSV formatting.');
    } finally {
      setBulkBusy(false);
    }
  }

  const accentBtn = isVA
    ? 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-400 dark:text-[#060E0B]'
    : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]';

  const priorityBadge = (p: LiveFeedPriority) => {
    if (p === 'urgent') return 'bg-rose-500/20 text-rose-700 dark:text-rose-300';
    if (p === 'important') return 'bg-amber-500/20 text-amber-800 dark:text-amber-300';
    return 'bg-emerald-500/15 text-emerald-800 dark:text-[#34D399]';
  };

  return (
    <div
      className="fixed inset-0 z-[72] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Live Feed Upload & Attributes Center"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#10241B]/10 p-4 dark:border-white/10 sm:p-5">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Real-Time Live Feed · Auto-Syncs in Seconds
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#10241B] dark:text-white">
              Live Updates &amp; Custom Tab Attributes
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Push updates, mandi rates, scheme alerts &amp; custom attributes — visible instantaneously across Agri Farms &amp; Value Added.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live feed modal"
            className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 dark:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#10241B]/10 px-4 py-2.5 dark:border-white/10 sm:px-5">
          <button
            type="button"
            onClick={() => {
              setMode('stream');
              setErrorMsg('');
            }}
            className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'stream' ? accentBtn : 'glass-sub text-slate-700 dark:text-slate-200'
            }`}
          >
            Live Stream ({items.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('upload');
              setErrorMsg('');
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'upload' ? accentBtn : 'glass-sub text-slate-700 dark:text-slate-200'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Upload Live Feed
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('bulk');
              setErrorMsg('');
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'bulk' ? accentBtn : 'glass-sub text-slate-700 dark:text-slate-200'
            }`}
          >
            <FileUp className="h-3.5 w-3.5" />
            Bulk CSV / JSON
          </button>
        </div>

        {/* Scroll Body */}
        <div className="glass-scroll flex-1 overflow-y-auto p-4 sm:p-5">
          {mode === 'stream' && (
            <div className="space-y-3">
              <div className="liquid-scroll-x flex items-center gap-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => setFilterTab('all')}
                  className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    filterTab === 'all' ? accentBtn : 'glass-sub text-slate-700 dark:text-slate-200'
                  }`}
                >
                  All ({items.length})
                </button>
                {LIVE_FEED_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilterTab(t.id)}
                    className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      filterTab === t.id ? accentBtn : 'glass-sub text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {sortedItems.length === 0 ? (
                <div className="glass-sub rounded-2xl p-8 text-center">
                  <Radio className="mx-auto h-7 w-7 text-emerald-600/60 dark:text-[#34D399]/60" />
                  <p className="mt-2 text-sm font-semibold text-[#10241B] dark:text-white">
                    Live channel is connected &amp; waiting for updates
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Any update or custom tab attribute uploaded here appears across all screens within seconds automatically.
                  </p>
                </div>
              ) : (
                sortedItems.map((it) => (
                  <article
                    key={it.id}
                    className={`glass-sub rounded-2xl p-3.5 transition ${
                      it.pinned ? 'ring-1 ring-amber-400/60' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        {it.pinned && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-amber-800 dark:text-amber-300">
                            <Pin className="h-2.5 w-2.5" /> PINNED
                          </span>
                        )}
                        <span className={`rounded-md px-1.5 py-0.5 uppercase ${priorityBadge(it.priority)}`}>
                          {it.priority}
                        </span>
                        <span className="rounded-md bg-slate-900/8 px-1.5 py-0.5 text-[#10241B] dark:bg-white/10 dark:text-slate-200">
                          {it.workspace === 'both' ? 'All App' : it.workspace === 'value_added' ? 'Value Added' : 'Agri Farms'}
                        </span>
                        <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 text-sky-800 dark:text-sky-300">
                          {LIVE_FEED_TABS.find((t) => t.id === it.tab)?.label ?? it.tab}
                        </span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          {formatFeedTimeIst(it.updatedAt)}
                        </span>
                      </div>
                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void toggleLiveFeedPin(it.id, !it.pinned)}
                            title={it.pinned ? 'Unpin' : 'Pin to top'}
                            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-white/50 hover:text-amber-600 dark:text-slate-300"
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteLiveFeedItem(it.id)}
                            title="Delete live item"
                            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-600 dark:text-slate-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-sm font-bold text-[#10241B] dark:text-white">
                      {it.title}
                    </h3>
                    {it.summary && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {it.summary}
                      </p>
                    )}

                    {(it.attrKey || it.attrValue) && (
                      <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 dark:text-[#6EE7B7]">
                        <Tag className="h-3 w-3" />
                        <span>{it.attrKey || 'Attribute'}:</span>
                        <span className="font-mono text-[#10241B] dark:text-white">{it.attrValue}</span>
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        {it.state || 'All India'} · {it.source}
                      </span>
                      {it.sourceUrl && (
                        <a
                          href={it.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                        >
                          Source <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {onAskAi && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onAskAi(`Explain this live agri update and what actions farmers/processors should take: "${it.title}". ${it.summary} ${it.attrKey ? `(${it.attrKey}: ${it.attrValue})` : ''}`);
                          }}
                          className="ml-auto inline-flex cursor-pointer items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                        >
                          <Sparkles className="h-3 w-3" /> Ask AI
                        </button>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {(mode === 'upload' || mode === 'bulk') && uploadBlocked && (
            <div className="glass-sub space-y-3 rounded-2xl border border-amber-500/35 p-6 text-center">
              <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                <PauseCircle className="h-3.5 w-3.5" />
                Pro Feature · {PREMIUM_FEATURES_TEMPORARILY_DISABLED ? 'Temporarily Disabled' : 'Locked'}
              </div>
              <Lock className="mx-auto h-7 w-7 text-amber-600 dark:text-[#F6D38A]" />
              <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                Live Feed Publishing Requires {isVA ? 'Value Added' : 'Agri Farms'} Pro
              </h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Uploading live updates and custom tab attributes is locked behind the Pro plan and is currently temporarily disabled. You can continue viewing the Live Stream in real time.
              </p>
            </div>
          )}

          {(mode === 'upload' || mode === 'bulk') && !uploadBlocked && !isAdmin && (
            <div className="glass-sub space-y-3 rounded-2xl p-6 text-center">
              <Lock className="mx-auto h-7 w-7 text-amber-600 dark:text-amber-300" />
              <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                Owner Admin Required to Broadcast Globally
              </h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                To keep live updates verified and secure, only the verified app owner account can push global live feed entries to every device. All users automatically receive updates in real time.
              </p>
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal('google');
                  }}
                  className={`glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${accentBtn}`}
                >
                  Sign In with Google
                </button>
              )}
            </div>
          )}

          {mode === 'upload' && !uploadBlocked && isAdmin && (
            <form onSubmit={(e) => void handlePublish(e)} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    Dashboard Target
                  </span>
                  <LiquidSelect
                    value={targetWs}
                    onChange={(e) => setTargetWs(e.target.value as LiveFeedWorkspace)}
                    className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
                  >
                    <option value="farms">Agri Farms Only</option>
                    <option value="value_added">Agri Value Added Only</option>
                    <option value="both">Both Dashboards (Global)</option>
                  </LiquidSelect>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    Tab / Section Category
                  </span>
                  <LiquidSelect
                    value={tab}
                    onChange={(e) => setTab(e.target.value as LiveFeedTab)}
                    className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
                  >
                    {LIVE_FEED_TABS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </LiquidSelect>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Headline / Update Title *
                </span>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., TN Paddy MSP Revised or New PMFME Cold-Chain Subsidy"
                  className="glass-sub h-10 w-full rounded-xl px-3 text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Details / Action Summary
                </span>
                <textarea
                  rows={3}
                  maxLength={600}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Add full info, rates, eligibility, or quick farmer/processor tip..."
                  className="glass-sub w-full rounded-xl p-3 text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
                />
              </label>

              {/* Custom Tab Attribute Key / Value */}
              <div className="glass-sub grid gap-2.5 rounded-xl p-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                    <Tag className="h-3 w-3" /> Attribute Name (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={60}
                    value={attrKey}
                    onChange={(e) => setAttrKey(e.target.value)}
                    placeholder="e.g., MSP Rate / Grant % / Moisture"
                    className="h-9 w-full rounded-lg border border-white/15 bg-white/40 px-2.5 text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:bg-black/25 dark:text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                    Attribute Value (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={160}
                    value={attrValue}
                    onChange={(e) => setAttrValue(e.target.value)}
                    placeholder="e.g., ₹2,300/quintal or 35% Subsidy"
                    className="h-9 w-full rounded-lg border border-white/15 bg-white/40 px-2.5 text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:bg-black/25 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">State / Region</span>
                  <input
                    type="text"
                    maxLength={60}
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="glass-sub h-9 w-full rounded-xl px-2.5 text-xs text-[#10241B] focus:outline-none dark:text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Priority</span>
                  <LiquidSelect
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as LiveFeedPriority)}
                    className="glass-sub h-9 w-full rounded-xl px-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
                  >
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent Alert</option>
                  </LiquidSelect>
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Source Name</span>
                  <input
                    type="text"
                    maxLength={100}
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="glass-sub h-9 w-full rounded-xl px-2.5 text-xs text-[#10241B] focus:outline-none dark:text-white"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#10241B] dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  Pin to top banner of Overview
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="Optional https:// portal link"
                  className="glass-sub h-9 w-full rounded-xl px-3 text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white sm:w-64"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`glass-sheen inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold shadow-md transition disabled:opacity-50 ${accentBtn}`}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {submitting ? 'Broadcasting Live...' : 'Publish Live Feed Now (Updates Instantly)'}
              </button>
            </form>
          )}

          {mode === 'bulk' && !uploadBlocked && isAdmin && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Upload a <strong>.csv</strong> or <strong>.json</strong> file (or paste rows below) to push up to 25 live updates &amp; tab attributes at once across all connected screens.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.json,.txt"
                  onChange={(e) => void handleFileSelect(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
                >
                  <FileUp className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                  Choose CSV / JSON File
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBulkText(
                      `title,summary,tab,workspace,attrKey,attrValue,state,priority\nTN Paddy MSP Update,Direct procurement active at delta mandis,market,farms,MSP Rate,₹2300/qtl,Tamil Nadu,important\nPMFME Solar Dryer Grant,35% capital grant for micro dehydration units,foods_fssai,value_added,Grant %,35% up to ₹10L,All India,important`,
                    )
                  }
                  className="glass-sub cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-[#34D399]"
                >
                  Load Sample CSV
                </button>
              </div>

              <textarea
                rows={7}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder="title,summary,tab,workspace,attrKey,attrValue,state,priority"
                className="glass-sub w-full rounded-xl p-3 font-mono text-[11px] text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
              />

              {errorMsg && (
                <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => void handleBulkPublish()}
                className={`glass-sheen inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold shadow-md transition disabled:opacity-50 ${accentBtn}`}
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {bulkBusy ? 'Publishing Batch...' : 'Broadcast All Live'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
