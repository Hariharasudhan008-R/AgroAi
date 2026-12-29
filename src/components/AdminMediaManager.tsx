import { useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  Film,
  Images,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import {
  compressImageFileToDataUrl,
  getVideoEmbedInfo,
  IMAGE_CATEGORIES,
  readSmallVideoFileToDataUrl,
  VIDEO_CATEGORIES,
} from '../lib/mediaUtils';
import type { DemoMediaItem, DemoMediaKind } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface AdminMediaManagerProps {
  kind: DemoMediaKind;
  items: DemoMediaItem[];
  onSave: (item: DemoMediaItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onToast: (msg: string) => void;
}

function createEmptyItem(kind: DemoMediaKind): DemoMediaItem {
  return {
    id: `${kind}_${Date.now()}`,
    kind,
    title: '',
    category: kind === 'video' ? VIDEO_CATEGORIES[0] : IMAGE_CATEGORIES[0],
    description: '',
    mediaUrl: '',
    thumbnailUrl: '',
    featured: false,
    active: true,
  };
}

export function AdminMediaManager({
  kind,
  items,
  onSave,
  onDelete,
  onToast,
}: AdminMediaManagerProps) {
  const [editing, setEditing] = useState<DemoMediaItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = items.filter((item) => item.kind === kind);
  const isVideo = kind === 'video';

  async function handleToggleActive(item: DemoMediaItem) {
    setBusyId(item.id);
    try {
      await onSave({ ...item, active: !item.active });
      onToast(`${item.title} is now ${!item.active ? 'visible' : 'hidden'}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not update visibility.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: DemoMediaItem) {
    setBusyId(item.id);
    try {
      await onDelete(item.id);
      onToast(`Deleted "${item.title}".`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete item.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel flex flex-col justify-between gap-3 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
            {isVideo ? 'Manage Demo Videos' : 'Manage Demo Images'} ({filtered.length})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isVideo
              ? 'Upload short MP4/WebM clips (up to 500 KB) or paste YouTube, Vimeo, or direct MP4 URLs. Edit, hide, or delete anytime.'
              : 'Upload farm photos (auto-compressed for instant cloud loading) or paste HTTPS image links. Edit, hide, or delete anytime.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(createEmptyItem(kind))}
          className="glass-sheen inline-flex w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
        >
          <Plus className="h-4 w-4" />
          {isVideo ? 'Upload / Add Video' : 'Upload / Add Image'}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-2xl p-12 text-center">
          <div className="glass-sub flex h-12 w-12 items-center justify-center rounded-xl text-emerald-700 dark:text-[#34D399]">
            {isVideo ? <Film className="h-5 w-5" /> : <Images className="h-5 w-5" />}
          </div>
          <p className="text-sm font-semibold text-[#10241B] dark:text-white">
            No {isVideo ? 'demo videos' : 'demo images'} uploaded yet
          </p>
          <p className="max-w-sm text-xs text-slate-600 dark:text-slate-300">
            Click the button above to publish your first {isVideo ? 'agriculture demo video' : 'farm demo photo'} live for all farmers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const thumb = isVideo
              ? item.thumbnailUrl || getVideoEmbedInfo(item.mediaUrl).youtubeThumb || heroAerialImg
              : item.mediaUrl;
            const isBusy = busyId === item.id;
            return (
              <div
                key={item.id}
                className={`glass-panel overflow-hidden rounded-2xl ${!item.active ? 'opacity-70' : ''}`}
              >
                <div className="relative aspect-video w-full bg-slate-900">
                  <img
                    src={thumb}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  {isVideo && (
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-[#10241B]">
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                    </span>
                  )}
                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        <Sparkles className="h-2.5 w-2.5" />
                        Featured
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.active
                          ? 'bg-emerald-600/90 text-white'
                          : 'bg-slate-800/90 text-slate-200'
                      }`}
                    >
                      {item.active ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 p-4">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                      {item.category}
                    </p>
                    <h3 className="mt-0.5 truncate font-display text-sm font-bold text-[#10241B] dark:text-white">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleActive(item)}
                      className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50 dark:text-slate-200"
                    >
                      {item.active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {item.active ? 'Hide' : 'Show'}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#10241B] dark:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(item)}
                        aria-label={`Delete ${item.title}`}
                        className="cursor-pointer rounded-lg p-1.5 text-rose-700 hover:bg-rose-500/15 disabled:opacity-50 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <MediaEditorModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={async (next) => {
            await onSave(next);
            setEditing(null);
            onToast(`Saved "${next.title}" to ${isVideo ? 'Demo Videos' : 'Demo Images'}.`);
          }}
        />
      )}
    </div>
  );
}

function MediaEditorModal({
  initial,
  onClose,
  onSave,
}: {
  initial: DemoMediaItem;
  onClose: () => void;
  onSave: (next: DemoMediaItem) => Promise<void>;
}) {
  const [form, setForm] = useState<DemoMediaItem>(initial);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isVideo = form.kind === 'video';
  const categories = isVideo ? VIDEO_CATEGORIES : IMAGE_CATEGORIES;

  async function handleMainFile(file: File | undefined) {
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const encoded = isVideo
        ? await readSmallVideoFileToDataUrl(file)
        : await compressImageFileToDataUrl(file, 1080, 240_000);
      setForm((prev) => ({
        ...prev,
        mediaUrl: encoded,
        title: prev.title.trim() ? prev.title : file.name.replace(/\.[^.]+$/, '').slice(0, 80),
      }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process file.');
    } finally {
      setUploading(false);
    }
  }

  async function handleThumbFile(file: File | undefined) {
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const encoded = await compressImageFileToDataUrl(file, 640, 120_000);
      setForm((prev) => ({ ...prev, thumbnailUrl: encoded }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process thumbnail.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    if (!form.title.trim()) {
      setErrorMsg('Please enter a title.');
      return;
    }
    if (!form.mediaUrl.trim()) {
      setErrorMsg(isVideo ? 'Upload a video clip or paste a video URL.' : 'Upload an image or paste an image URL.');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save media item.');
    } finally {
      setSaving(false);
    }
  }

  const embedPreview = isVideo && form.mediaUrl ? getVideoEmbedInfo(form.mediaUrl) : null;
  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="glass-panel-strong my-8 w-full max-w-2xl overflow-hidden rounded-2xl border border-white/25 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#10241B]/10 px-6 py-4 dark:border-white/10">
          <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
            {isVideo ? 'Upload / Edit Demo Video' : 'Upload / Edit Demo Image'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-white/40 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-4 overflow-y-auto p-6">
          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Title
              </label>
              <input
                required
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={isVideo ? 'e.g., Drip Irrigation Setup Demo (Tamil)' : 'e.g., Organic Turmeric Harvest Results'}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Category
              </label>
              <LiquidSelect
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              >
                {categories.map((cat) => (
                  <option
                    key={cat}
                    value={cat}
                    className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white"
                  >
                    {cat}
                  </option>
                ))}
              </LiquidSelect>
            </div>

            <div className="flex items-end gap-4 pb-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                Featured
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                Published
              </label>
            </div>
          </div>

          {/* Upload File Zone */}
          <div className="glass-sub space-y-2.5 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#10241B] dark:text-white">
                {isVideo ? 'Option 1: Upload short demo clip (MP4/WebM ≤ 500 KB)' : 'Option 1: Upload photo from device (auto-compressed)'}
              </p>
              <label className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#10241B] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Processing...' : 'Choose File'}
                <input
                  type="file"
                  accept={isVideo ? 'video/mp4,video/webm,video/ogg' : 'image/jpeg,image/png,image/webp'}
                  className="sr-only"
                  onChange={(e) => {
                    void handleMainFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="pt-1">
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isVideo ? 'Option 2: Paste YouTube, Vimeo, or HTTPS MP4 URL' : 'Option 2: Or paste an HTTPS Image URL'}
              </label>
              <input
                value={form.mediaUrl.startsWith('data:') ? '' : form.mediaUrl}
                onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
                placeholder={
                  form.mediaUrl.startsWith('data:')
                    ? '✓ Uploaded file ready (enter URL here to replace)'
                    : isVideo
                      ? 'https://www.youtube.com/watch?v=... or https://.../demo.mp4'
                      : 'https://example.com/farm-photo.jpg'
                }
                className={inputCls}
              />
            </div>

            {isVideo && (
              <div className="pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Optional Custom Thumbnail Image
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#10241B]/15 px-2.5 py-1 text-[11px] font-semibold text-[#10241B] dark:border-white/15 dark:text-slate-200">
                    <Upload className="h-3 w-3" />
                    Upload Thumb
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        void handleThumbFile(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <input
                  value={form.thumbnailUrl.startsWith('data:') ? '' : form.thumbnailUrl}
                  onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                  placeholder={
                    form.thumbnailUrl.startsWith('data:')
                      ? '✓ Thumbnail uploaded'
                      : 'Optional HTTPS thumbnail URL (auto-fetched for YouTube)'
                  }
                  className={`${inputCls} mt-1.5`}
                />
              </div>
            )}
          </div>

          {/* Live Preview */}
          {form.mediaUrl && (
            <div className="overflow-hidden rounded-xl border border-[#10241B]/10 bg-slate-950 dark:border-white/10">
              {!isVideo ? (
                <img
                  src={form.mediaUrl}
                  alt="Preview"
                  className="max-h-56 w-full object-contain"
                />
              ) : embedPreview?.mode === 'youtube' || embedPreview?.mode === 'vimeo' ? (
                <iframe
                  src={embedPreview.src}
                  title="Video Preview"
                  className="aspect-video w-full"
                  allowFullScreen
                />
              ) : embedPreview?.mode === 'direct' ? (
                <video src={embedPreview.src} controls className="aspect-video w-full object-contain" />
              ) : null}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Description / Caption
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain what farmers can learn from this demo..."
              className="glass-sub w-full rounded-xl p-3 text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#10241B]/10 px-6 py-4 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="glass-sub cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            {saving ? 'Saving...' : 'Save & Publish'}
          </button>
        </div>
      </form>
    </div>
  );
}
