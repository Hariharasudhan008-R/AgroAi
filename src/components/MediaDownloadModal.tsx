import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileAudio,
  FileText,
  Film,
  Image as ImageIcon,
  Languages,
  Loader2,
  Lock,
  PauseCircle,
  X,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, useI18n, type AppLang } from '../lib/i18n';
import { useAiVoice } from '../lib/voiceContext';
import {
  downloadImageFile,
  downloadTextScript,
  exportDubbedAudio,
  exportDubbedVideo,
  type DownloadChapter,
  type ExportProgress,
} from '../lib/mediaDownload';
import { LiquidSelect } from './LiquidSelect';
import { VoiceModelPicker } from './VoiceModelPicker';
import {
  PREMIUM_FEATURES_TEMPORARILY_DISABLED,
  isFeatureBlocked,
} from '../lib/subscriptionConfig';

interface MediaDownloadModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  coverImage: string;
  chapters: DownloadChapter[];
  defaultLang?: AppLang;
  workspace?: 'farms' | 'value_added';
}

export function MediaDownloadModal({
  open,
  onClose,
  title,
  coverImage,
  chapters,
  defaultLang,
  workspace = 'farms',
}: MediaDownloadModalProps) {
  const { lang } = useI18n();
  const { voice } = useAiVoice();
  const isVA = workspace === 'value_added';
  const dubbingBlocked = isFeatureBlocked('dubbed_video_download', workspace);

  const [selectedLang, setSelectedLang] = useState<AppLang>(defaultLang || lang);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [notice, setNotice] = useState<string>('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedLang(defaultLang || lang);
      setProgress(null);
      setNotice('');
      setBusy(false);
    } else {
      abortRef.current?.abort();
    }
  }, [open, defaultLang, lang]);

  if (!open) return null;

  const langMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang) ?? SUPPORTED_LANGUAGES[0];

  function handleCancel() {
    abortRef.current?.abort();
    setBusy(false);
    setProgress(null);
    setNotice('Download cancelled.');
  }

  async function handleDownloadVideo() {
    setBusy(true);
    setNotice('');
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await exportDubbedVideo({
        title,
        chapters,
        targetLang: selectedLang,
        voice,
        isVA,
        onProgress: setProgress,
        signal: ctrl.signal,
      });
      setNotice(
        res.fallbackText ||
          `Dubbed video (.webm) saved in ${langMeta.nativeName} with ${voice.name} voice!`,
      );
    } catch (err) {
      if ((err as Error)?.message === 'CANCELLED') {
        setNotice('Video download cancelled.');
      } else {
        setNotice('Could not finish video export. Try downloading Dubbed Audio (.wav) or Image instead.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadAudio() {
    setBusy(true);
    setNotice('');
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await exportDubbedAudio({
        title,
        chapters,
        targetLang: selectedLang,
        voice,
        onProgress: setProgress,
        signal: ctrl.signal,
      });
      setNotice(
        res.downloaded
          ? `Dubbed audio (.wav) saved in ${langMeta.nativeName} (${voice.name})!`
          : 'Voice service busy — saved translated script (.txt) instead.',
      );
    } catch (err) {
      if ((err as Error)?.message === 'CANCELLED') {
        setNotice('Audio download cancelled.');
      } else {
        setNotice('Could not export dubbed audio right now. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadImage() {
    const res = await downloadImageFile(coverImage, title);
    setNotice(
      res === 'downloaded'
        ? 'Image saved directly to your device storage!'
        : 'Opened image in a new tab — long-press or save to device.',
    );
  }

  function handleDownloadScript() {
    downloadTextScript(
      title,
      selectedLang,
      chapters.map((c) => ({ title: c.title, text: c.narration })),
    );
    setNotice('Narration script (.txt) saved to your device storage.');
  }

  const accentBtn = isVA
    ? 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-400 dark:text-[#060E0B]'
    : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Download Dubbed Video & Media"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="glass-panel-strong max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/25 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#10241B]/10 pb-3 dark:border-white/10">
          <div className="min-w-0">
            <p className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
              <Download className="h-3.5 w-3.5" />
              Save to Device Storage
            </p>
            <h2 className="mt-0.5 truncate font-display text-lg font-bold text-[#10241B] dark:text-white">
              {title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {chapters.length} {chapters.length === 1 ? 'scene' : 'chapters'} · Pick any language &amp; AI voice to dub &amp; download
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close download dialog"
            className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 disabled:opacity-40 dark:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cover Preview */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/15 bg-slate-950/35 p-2.5">
          <img
            src={coverImage}
            alt={title}
            referrerPolicy="no-referrer"
            className="h-14 w-20 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{title}</p>
            <p className="text-[11px] text-emerald-200/80">
              Dub language: {langMeta.nativeName} · Voice: {voice.name}
            </p>
          </div>
        </div>

        {/* Language & AI Voice Selectors */}
        <div className="mt-4 space-y-3">
          <label className="block space-y-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#10241B] dark:text-slate-200">
              <Languages className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
              Choose Dubbing Language (23 Indian Languages)
            </span>
            <LiquidSelect
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value as AppLang)}
              aria-label="Choose download dubbing language"
              data-no-translate="true"
              className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.label})
                </option>
              ))}
            </LiquidSelect>
          </label>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#10241B] dark:text-slate-200">
              Choose Male / Female AI Voice Model
            </span>
            <VoiceModelPicker compact workspace={workspace} />
          </div>
        </div>

        {/* Progress Bar */}
        {progress && (
          <div className="glass-sub mt-4 space-y-2 rounded-xl p-3">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#10241B] dark:text-white">
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                {busy ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-emerald-600 dark:text-[#34D399]" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
                )}
                <span className="truncate">{progress.message}</span>
              </span>
              <span className="shrink-0 font-mono text-emerald-700 dark:text-[#34D399]">
                {progress.percent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  isVA
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                    : 'bg-gradient-to-r from-emerald-500 to-lime-400'
                }`}
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            {busy && (
              <button
                type="button"
                onClick={handleCancel}
                className="cursor-pointer text-[11px] font-bold text-rose-600 hover:underline dark:text-rose-400"
              >
                Cancel Export
              </button>
            )}
          </div>
        )}

        {notice && !busy && (
          <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200">
            {notice}
          </div>
        )}

        {/* Premium Lock Notice */}
        {dubbingBlocked && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/12 p-3 text-xs text-amber-900 dark:text-[#F6D38A]">
            <PauseCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Premium Feature — Locked{PREMIUM_FEATURES_TEMPORARILY_DISABLED ? ' & Temporarily Disabled' : ''}.</strong>{' '}
              23-language dubbed video &amp; audio downloads require a <strong>{isVA ? 'Value Added' : 'Agri Farms'} Premium</strong> plan.
            </p>
          </div>
        )}

        {/* Download Buttons */}
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy || dubbingBlocked}
            onClick={() => void handleDownloadVideo()}
            className={`glass-sheen inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold shadow-md transition sm:col-span-2 ${
              dubbingBlocked
                ? 'cursor-not-allowed border border-amber-500/35 bg-amber-500/12 text-amber-800 opacity-85 dark:text-[#F6D38A]'
                : `cursor-pointer disabled:opacity-50 ${accentBtn}`
            }`}
          >
            {dubbingBlocked ? <Lock className="h-4 w-4" /> : <Film className="h-4 w-4" />}
            {dubbingBlocked
              ? `Locked · Dubbed Video (${langMeta.nativeName}) — Temporarily Disabled`
              : `Download Dubbed Video (.webm) — ${langMeta.nativeName}`}
          </button>

          <button
            type="button"
            disabled={busy || dubbingBlocked}
            onClick={() => void handleDownloadAudio()}
            className={`glass-sub inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
              dubbingBlocked
                ? 'cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                : 'cursor-pointer text-[#10241B] hover:bg-white/75 disabled:opacity-50 dark:text-white dark:hover:bg-white/15'
            }`}
          >
            {dubbingBlocked ? (
              <Lock className="h-4 w-4 text-amber-600 dark:text-[#F6D38A]" />
            ) : (
              <FileAudio className="h-4 w-4 text-sky-600 dark:text-sky-300" />
            )}
            {dubbingBlocked ? 'Audio Locked (Premium)' : 'Dubbed Audio (.wav)'}
          </button>

          <button
            type="button"
            disabled={busy || dubbingBlocked}
            onClick={() => void handleDownloadImage()}
            className={`glass-sub inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
              dubbingBlocked
                ? 'cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                : 'cursor-pointer text-[#10241B] hover:bg-white/75 disabled:opacity-50 dark:text-white dark:hover:bg-white/15'
            }`}
          >
            {dubbingBlocked ? (
              <Lock className="h-4 w-4 text-amber-600 dark:text-[#F6D38A]" />
            ) : (
              <ImageIcon className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            )}
            {dubbingBlocked ? 'Image Locked (Premium)' : 'Save Image (.jpg)'}
          </button>

          <button
            type="button"
            disabled={busy || dubbingBlocked}
            onClick={handleDownloadScript}
            className={`glass-sub inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition sm:col-span-2 ${
              dubbingBlocked
                ? 'cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                : 'cursor-pointer text-[#10241B] hover:bg-white/75 disabled:opacity-50 dark:text-white dark:hover:bg-white/15'
            }`}
          >
            {dubbingBlocked ? (
              <Lock className="h-4 w-4 text-amber-600 dark:text-[#F6D38A]" />
            ) : (
              <FileText className="h-4 w-4 text-violet-600 dark:text-violet-300" />
            )}
            {dubbingBlocked ? 'Download Script Locked (Premium)' : 'Download Narration Script (.txt)'}
          </button>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          Files are rendered directly on your device and saved to your Downloads folder. Keep this tab open while dubbed video recording finishes.
        </p>
      </div>
    </div>
  );
}
