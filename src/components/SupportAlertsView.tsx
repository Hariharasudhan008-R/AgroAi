import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ExternalLink,
  FileText,
  Film,
  Mail,
  MessageCircle,
  PhoneCall,
  Plus,
  Send,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  createSupportTicket,
  createUserAlert,
  deleteUserAlert,
  submitUserFeedback,
  toggleAlertRead,
} from '../lib/agroAllFeaturesService';
import { useI18n } from '../lib/i18n';
import type {
  AlertCategory,
  AlertRecord,
  AlertSeverity,
  AppSettings,
  FeedbackRecord,
  SupportTicketRecord,
  SupportTopic,
} from '../types';
import { LiquidSelect } from './LiquidSelect';

type SupportTab = 'support' | 'alerts' | 'feedback';

interface SupportAlertsViewProps {
  signedIn: boolean;
  uid: string;
  defaultName: string;
  appSettings: AppSettings;
  alerts: AlertRecord[];
  tickets: SupportTicketRecord[];
  feedbacks: FeedbackRecord[];
  onOpenAuth: () => void;
  onOpenVideos: () => void;
  onAskAi: (prompt: string) => void;
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  workspace?: 'farms' | 'value_added';
}

const TOPICS: SupportTopic[] = [
  'Technical Help',
  'Crop Advice',
  'Field Agent Visit',
  'Billing / Plan',
  'IoT Setup',
];

export function SupportAlertsView({
  signedIn,
  uid,
  defaultName,
  appSettings,
  alerts,
  tickets,
  feedbacks,
  onOpenAuth,
  onOpenVideos,
  onAskAi,
  onReload,
  onToast,
  workspace = 'farms',
}: SupportAlertsViewProps) {
  const isVa = workspace === 'value_added';
  const { t } = useI18n();
  const [tab, setTab] = useState<SupportTab>('support');

  // Ticket Form
  const [ticketName, setTicketName] = useState(defaultName);
  const [ticketPhone, setTicketPhone] = useState('');
  const [ticketTopic, setTicketTopic] = useState<SupportTopic>('Field Agent Visit');
  const [ticketMsg, setTicketMsg] = useState('');
  const [sendingTicket, setSendingTicket] = useState(false);

  // Alert Form
  const [alertCat, setAlertCat] = useState<AlertCategory>('Weather');
  const [alertSev, setAlertSev] = useState<AlertSeverity>('Warning');
  const [alertMsg, setAlertMsg] = useState('');

  // Feedback Form
  const [rating, setRating] = useState(5);
  const [npsScore, setNpsScore] = useState(9);
  const [fbComment, setFbComment] = useState('');
  const [sendingFb, setSendingFb] = useState(false);

  const unreadAlerts = alerts.filter((a) => !a.read).length;
  const waNumber = '0000000000';
  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none dark:text-white';

  function parseErr(err: unknown, fallback: string): string {
    if (err instanceof Error && err.message) {
      try {
        const parsed = JSON.parse(err.message) as { error?: string };
        if (parsed?.error) return parsed.error;
      } catch {
        // Not JSON
      }
      return err.message;
    }
    return fallback;
  }

  async function handleSendTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!signedIn || !uid) {
      onOpenAuth();
      return;
    }
    setSendingTicket(true);
    try {
      await createSupportTicket(uid, {
        name: ticketName || defaultName || 'Farmer',
        phone: ticketPhone,
        topic: ticketTopic,
        message: ticketMsg,
      });
      setTicketMsg('');
      await onReload();
      onToast('Support request sent. Track status below.');
    } catch (err) {
      onToast(parseErr(err, 'Could not send support request.'));
    } finally {
      setSendingTicket(false);
    }
  }

  async function handleAddAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!signedIn || !uid) {
      onOpenAuth();
      return;
    }
    if (!alertMsg.trim()) return;
    try {
      await createUserAlert(uid, { category: alertCat, severity: alertSev, message: alertMsg });
      setAlertMsg('');
      await onReload();
      onToast('Alert reminder added.');
    } catch (err) {
      onToast(parseErr(err, 'Could not save alert reminder.'));
    }
  }

  async function handleSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!signedIn || !uid) {
      onOpenAuth();
      return;
    }
    setSendingFb(true);
    try {
      await submitUserFeedback(uid, {
        name: defaultName || 'Farmer',
        rating,
        npsScore,
        comment: fbComment,
      });
      setFbComment('');
      await onReload();
      onToast('Thank you! Your rating & NPS feedback is saved.');
    } catch (err) {
      onToast(parseErr(err, 'Could not submit feedback.'));
    } finally {
      setSendingFb(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <p className={`mb-1 font-mono text-xs font-bold uppercase tracking-wider ${isVa ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
          {isVa ? 'Agri Value Added Dashboard' : 'Agri Farms Dashboard'}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
          {isVa ? 'Value-Added Support & Processing Alerts' : t.supportTitle}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          {isVa
            ? 'Get help with FSSAI registration, PMFME subsidies, drying setups, machinery sourcing, and food-processing alerts.'
            : t.supportSubtitle}
        </p>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'support', label: 'Support & Helpline' },
            { id: 'alerts', label: `Alerts (${unreadAlerts} unread)` },
            { id: 'feedback', label: 'Ratings & NPS Feedback' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`glass-sheen cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-[#10241B] text-white shadow-md dark:bg-[#34D399] dark:text-[#060E0B]'
                : 'glass-panel text-[#10241B] dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'support' && (
        <div className="space-y-6">
          {/* Quick Channels */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() =>
                onAskAi('Help me use AgriProfit AI for crop selection, irrigation, and subsidies.')
              }
              className="glass-ai-btn glass-sheen flex cursor-pointer items-center gap-3 rounded-2xl p-4 text-left"
            >
              <Sparkles className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold">Ask AI Chatbot</p>
                <p className="text-xs opacity-80">Voice &amp; text · 23 Indian languages</p>
              </div>
            </button>

            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel glass-hover flex items-center gap-3 rounded-2xl p-4"
            >
              <MessageCircle className="h-5 w-5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
              <div>
                <p className="text-sm font-bold text-[#10241B] dark:text-white">WhatsApp Support</p>
                <p className="font-mono text-xs text-slate-600 dark:text-slate-300">{waNumber}</p>
              </div>
            </a>

            <a
              href="tel:18001801551"
              className="glass-panel glass-hover flex items-center gap-3 rounded-2xl p-4"
            >
              <PhoneCall className="h-5 w-5 shrink-0 text-amber-700 dark:text-[#E8A838]" />
              <div>
                <p className="text-sm font-bold text-[#10241B] dark:text-white">
                  Tamil / Agri Helpline
                </p>
                <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
                  1800-180-1551 (Free)
                </p>
              </div>
            </a>

            <button
              type="button"
              onClick={onOpenVideos}
              className="glass-panel glass-hover flex cursor-pointer items-center gap-3 rounded-2xl p-4 text-left"
            >
              <Film className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-300" />
              <div>
                <p className="text-sm font-bold text-[#10241B] dark:text-white">FAQ Demo Videos</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Step-by-step video guides
                </p>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Ticket Form */}
            <form
              onSubmit={handleSendTicket}
              className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-6"
            >
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                Request Help or Field Agent Visit
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                  placeholder="Your Name"
                  className={inputCls}
                />
                <input
                  value={ticketPhone}
                  onChange={(e) => setTicketPhone(e.target.value)}
                  placeholder="+91 Phone (optional)"
                  className={`${inputCls} font-mono`}
                />
              </div>
              <LiquidSelect
                value={ticketTopic}
                onChange={(e) => setTicketTopic(e.target.value as SupportTopic)}
                className={inputCls}
              >
                {TOPICS.map((tp) => (
                  <option
                    key={tp}
                    value={tp}
                    className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white"
                  >
                    {tp}
                  </option>
                ))}
              </LiquidSelect>
              <textarea
                required
                rows={3}
                maxLength={600}
                value={ticketMsg}
                onChange={(e) => setTicketMsg(e.target.value)}
                placeholder="Describe your farm issue, IoT setup question, or field visit request…"
                className="glass-sub w-full rounded-xl p-3 text-sm text-[#10241B] focus:outline-none dark:text-white"
              />
              <div className="flex items-center justify-between gap-2">
                {appSettings.supportEmail && (
                  <a
                    href={`mailto:${appSettings.supportEmail}`}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:underline dark:text-slate-300"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {appSettings.supportEmail}
                  </a>
                )}
                <button
                  type="submit"
                  disabled={sendingTicket}
                  className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingTicket ? 'Sending…' : 'Submit Ticket'}
                </button>
              </div>
            </form>

            {/* User Tickets List */}
            <div className="glass-panel rounded-2xl p-6 lg:col-span-6">
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                My Support Requests ({tickets.length})
              </h2>
              {!signedIn ? (
                <p className="mt-4 text-xs text-slate-500">
                  Sign in to submit and track your support tickets and field agent visits.
                </p>
              ) : tickets.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">No support requests submitted yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tickets.map((tk) => (
                    <div key={tk.id} className="glass-sub rounded-xl p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[#10241B] dark:text-white">{tk.topic}</p>
                        <span className="rounded-lg bg-emerald-600/15 px-2 py-0.5 font-semibold text-emerald-800 dark:bg-[#34D399]/15 dark:text-[#34D399]">
                          {tk.status}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{tk.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Attached 4-page All Features Blueprint PDF */}
          <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="glass-sub flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                <FileText className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#10241B] dark:text-white">
                  AGRO AI All-Features Blueprint (4-Page PDF)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Full feature, IoT irrigation, subsidy mapping, support, and database design guide.
                </p>
              </div>
            </div>
            <a
              href="/assets/aistudio/AGRO_AI_Web_App_All_Features_6acf3e61.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-sub glass-sheen inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
            >
              View / Download PDF
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {tab === 'alerts' && (
        <div className="space-y-5">
          <form onSubmit={handleAddAlert} className="glass-panel rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
              Add Weather, Soil, Irrigation or Subsidy Alert
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <LiquidSelect
                value={alertCat}
                onChange={(e) => setAlertCat(e.target.value as AlertCategory)}
                className={`${inputCls} sm:col-span-2`}
              >
                {(['Weather', 'Soil', 'Irrigation', 'Subsidy'] as const).map((c) => (
                  <option key={c} value={c} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {c}
                  </option>
                ))}
              </LiquidSelect>
              <LiquidSelect
                value={alertSev}
                onChange={(e) => setAlertSev(e.target.value as AlertSeverity)}
                className={`${inputCls} sm:col-span-2`}
              >
                {(['Info', 'Warning', 'High'] as const).map((s) => (
                  <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {s}
                  </option>
                ))}
              </LiquidSelect>
              <input
                required
                maxLength={300}
                value={alertMsg}
                onChange={(e) => setAlertMsg(e.target.value)}
                placeholder="e.g., Delay spraying if rain > 60% tomorrow morning"
                className={`${inputCls} sm:col-span-6`}
              />
              <button
                type="submit"
                className="glass-sheen inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B] sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          <div className="glass-panel divide-y divide-[#10241B]/10 rounded-2xl dark:divide-white/10">
            {alerts.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                No farm alerts saved yet. Create weather, soil health, irrigation, or subsidy
                deadline reminders above.
              </p>
            ) : (
              alerts.map((al) => (
                <div
                  key={al.id}
                  className={`flex items-start justify-between gap-3 px-5 py-4 ${
                    al.read ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Bell className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-[#E8A838]" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {al.category} · {al.severity}
                      </p>
                      <p className="mt-0.5 text-sm text-[#10241B] dark:text-white">{al.message}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleAlertRead(uid, al, !al.read);
                        await onReload();
                      }}
                      className="glass-sub cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteUserAlert(uid, al.id);
                        await onReload();
                      }}
                      className="cursor-pointer rounded-lg p-1.5 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'feedback' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmitFeedback}
            className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-6"
          >
            <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
              Rate AgriProfit AI (CSAT &amp; NPS)
            </h2>
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Overall Satisfaction ({rating}/5 Stars)
              </p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setRating(st)}
                    className="glass-sub cursor-pointer rounded-xl p-2"
                    aria-label={`Rate ${st} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        st <= rating ? 'fill-[#E8A838] text-[#E8A838]' : 'text-slate-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                How likely are you to recommend us to another farmer? ({npsScore}/10 NPS)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: 11 }, (_, n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNpsScore(n)}
                    className={`h-8 w-8 cursor-pointer rounded-lg font-mono text-xs font-bold ${
                      npsScore === n
                        ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'glass-sub text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              maxLength={500}
              value={fbComment}
              onChange={(e) => setFbComment(e.target.value)}
              placeholder="Share suggestions or crops you want added next…"
              className="glass-sub w-full rounded-xl p-3 text-sm text-[#10241B] focus:outline-none dark:text-white"
            />
            <button
              type="submit"
              disabled={sendingFb}
              className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
            >
              <Send className="h-3.5 w-3.5" />
              {sendingFb ? 'Submitting…' : 'Submit Feedback'}
            </button>
          </form>

          <div className="glass-panel rounded-2xl p-6 lg:col-span-6">
            <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
              Your Submitted Feedback ({feedbacks.length})
            </h2>
            {feedbacks.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">No feedback submitted yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {feedbacks.map((fb) => (
                  <div key={fb.id} className="glass-sub rounded-xl p-3.5 text-xs">
                    <p className="font-mono font-bold text-emerald-700 dark:text-[#34D399]">
                      {fb.rating}/5 Stars · NPS {fb.npsScore}/10
                    </p>
                    {fb.comment && (
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{fb.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
