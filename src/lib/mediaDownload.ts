import { SUPPORTED_LANGUAGES, type AppLang } from './i18n';
import type { AiVoiceModel } from './voiceContext';

export interface DownloadChapter {
  id: string;
  title: string;
  narration: string;
  image: string;
  category?: string;
  bullets?: string[];
  durationSec?: number;
}

export interface ExportProgress {
  phase: 'translating' | 'synthesizing' | 'recording' | 'packaging' | 'done';
  percent: number;
  message: string;
}

export function sanitizeFilename(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 64) || 'agro_media'
  );
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1500);
}

export function base64ToBlob(base64: string, mimeType = 'audio/wav'): Blob {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function downloadImageFile(
  url: string,
  title: string,
): Promise<'downloaded' | 'opened'> {
  const baseName = sanitizeFilename(title);
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error('Image fetch failed');
    const blob = await res.blob();
    const mime = blob.type || 'image/jpeg';
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
    triggerBlobDownload(blob, `${baseName}.${ext}`);
    return 'downloaded';
  } catch {
    // Fallback for cross-origin images that disallow CORS blob reading
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}.jpg`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => document.body.removeChild(a), 300);
    return 'opened';
  }
}

export function downloadTextScript(
  title: string,
  lang: AppLang,
  chapters: { title: string; text: string }[],
): void {
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];
  const header = `${title}\nLanguage: ${langMeta.nativeName} (${langMeta.label})\nGenerated from AgriProfit AI\n${'='.repeat(48)}\n\n`;
  const body = chapters
    .map((c, idx) => `${idx + 1}. ${c.title}\n${c.text}\n`)
    .join('\n');
  const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, `${sanitizeFilename(title)}_${lang}_script.txt`);
}

/**
 * Generates translated narration + real Gemini TTS audio for a single chapter
 * via /api/dub-video (or falls back to /api/ask-ai + /api/tts).
 */
export async function generateChapterDub(
  chapter: DownloadChapter,
  targetLang: AppLang,
  voice: AiVoiceModel,
): Promise<{
  title: string;
  script: string;
  audioBlob: Blob | null;
  mimeType: string;
}> {
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang) ?? SUPPORTED_LANGUAGES[0];
  let translatedTitle = chapter.title;
  let script = chapter.narration;

  // 1) Translate chapter narration into the requested Indian language
  if (targetLang !== 'en') {
    try {
      const trRes = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: targetLang,
          activeSection: 'guide',
          message: `Translate the following tutorial/video text faithfully and naturally into spoken ${langMeta.label} (${langMeta.nativeName}) using its authentic native script. Return ONLY two parts separated by "|||" as: TRANSLATED_TITLE ||| TRANSLATED_SPOKEN_SCRIPT. No markdown, no bullets.\nTitle: ${chapter.title}\nText: ${chapter.narration}`,
        }),
      });
      if (trRes.ok) {
        const data = (await trRes.json()) as { reply?: string };
        const raw = String(data.reply || '').replace(/[*#_`]+/g, ' ').trim();
        const parts = raw.split('|||');
        if (parts.length >= 2) {
          translatedTitle = parts[0].trim() || translatedTitle;
          script = parts.slice(1).join(' ').trim() || script;
        } else if (raw.length > 15) {
          script = raw;
        }
      }
    } catch {
      // Keep original narration if translation endpoint busy
    }
  }

  // 2) Synthesize dubbed audio with the user's selected Male / Female AI voice
  let audioBlob: Blob | null = null;
  let mimeType = 'audio/wav';
  try {
    const ttsRes = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: script.slice(0, 880),
        language: targetLang,
        voice: voice.apiVoice,
        voiceStyle: voice.style,
      }),
    });
    if (ttsRes.ok) {
      const data = (await ttsRes.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        mimeType = data.mimeType || 'audio/wav';
        audioBlob = base64ToBlob(data.audioBase64, mimeType);
      }
    }
  } catch {
    // Try /api/dub-video fallback if /api/tts failed
  }

  if (!audioBlob) {
    try {
      const dubRes = await fetch('/api/dub-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: chapter.title,
          description: chapter.narration.slice(0, 420),
          category: chapter.category || 'Agriculture',
          targetLang,
          existingScript: script.slice(0, 880),
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });
      if (dubRes.ok) {
        const data = (await dubRes.json()) as {
          script?: string;
          audioBase64?: string;
          mimeType?: string;
        };
        if (data.script) script = data.script;
        if (data.audioBase64) {
          mimeType = data.mimeType || 'audio/wav';
          audioBlob = base64ToBlob(data.audioBase64, mimeType);
        }
      }
    } catch {
      // No TTS available right now
    }
  }

  return { title: translatedTitle, script, audioBlob, mimeType };
}

/**
 * Encodes an AudioBuffer as standard 16-bit PCM WAV Blob.
 */
function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

function concatAudioBuffers(ctx: AudioContext, buffers: AudioBuffer[]): AudioBuffer {
  const sampleRate = buffers[0].sampleRate;
  const channels = Math.max(...buffers.map((b) => b.numberOfChannels));
  const gapFrames = Math.floor(sampleRate * 0.45);
  const totalLength = buffers.reduce((sum, b) => sum + b.length, 0) + gapFrames * Math.max(0, buffers.length - 1);
  const out = ctx.createBuffer(channels, totalLength, sampleRate);
  let cursor = 0;
  for (const buf of buffers) {
    for (let c = 0; c < channels; c++) {
      const src = buf.getChannelData(Math.min(c, buf.numberOfChannels - 1));
      out.getChannelData(c).set(src, cursor);
    }
    cursor += buf.length + gapFrames;
  }
  return out;
}

export async function exportDubbedAudio(opts: {
  title: string;
  chapters: DownloadChapter[];
  targetLang: AppLang;
  voice: AiVoiceModel;
  onProgress: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<{ downloaded: boolean; scripts: { title: string; text: string }[] }> {
  const { title, chapters, targetLang, voice, onProgress, signal } = opts;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const decoded: AudioBuffer[] = [];
  const scripts: { title: string; text: string }[] = [];

  try {
    for (let i = 0; i < chapters.length; i++) {
      if (signal?.aborted) throw new Error('CANCELLED');
      onProgress({
        phase: 'synthesizing',
        percent: Math.round(((i + 0.15) / chapters.length) * 85),
        message: `Translating & dubbing part ${i + 1} of ${chapters.length}...`,
      });
      const result = await generateChapterDub(chapters[i], targetLang, voice);
      scripts.push({ title: result.title, text: result.script });
      if (result.audioBlob) {
        try {
          const arr = await result.audioBlob.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr);
          decoded.push(buf);
        } catch {
          // Skip undecodable audio chunk
        }
      }
      onProgress({
        phase: 'synthesizing',
        percent: Math.round(((i + 1) / chapters.length) * 85),
        message: `Prepared audio ${i + 1} of ${chapters.length}`,
      });
    }

    if (decoded.length === 0) {
      downloadTextScript(title, targetLang, scripts);
      onProgress({
        phase: 'done',
        percent: 100,
        message: 'Voice server busy — downloaded translated script (.txt) instead.',
      });
      return { downloaded: false, scripts };
    }

    onProgress({ phase: 'packaging', percent: 94, message: 'Saving dubbed audio file...' });
    const wavBlob =
      decoded.length === 1
        ? audioBufferToWavBlob(decoded[0])
        : audioBufferToWavBlob(concatAudioBuffers(ctx, decoded));

    const filename = `${sanitizeFilename(title)}_${targetLang}_${voice.id}.wav`;
    triggerBlobDownload(wavBlob, filename);
    onProgress({ phase: 'done', percent: 100, message: `Saved ${filename}` });
    return { downloaded: true, scripts };
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

function loadSafeCanvasImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 6000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function drawChapterFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  img: HTMLImageElement | null,
  chapterTitle: string,
  subtitle: string,
  chapterNum: number,
  totalChapters: number,
  langLabel: string,
  progress01: number,
  isVA: boolean,
  bullets?: string[],
) {
  // Background fill
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (isVA) {
    bgGrad.addColorStop(0, '#1a1206');
    bgGrad.addColorStop(1, '#2b1b08');
  } else {
    bgGrad.addColorStop(0, '#04120c');
    bgGrad.addColorStop(1, '#0c2a1e');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Image with subtle Ken Burns zoom
  if (img) {
    const zoom = 1 + progress01 * 0.07;
    const iw = img.naturalWidth || w;
    const ih = img.naturalHeight || h;
    const scale = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  // Dark vignette overlay for readable subtitles
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(3, 12, 8, 0.72)');
  shade.addColorStop(0.45, 'rgba(3, 12, 8, 0.18)');
  shade.addColorStop(1, 'rgba(3, 12, 8, 0.92)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  // Top chapter & branding bar
  const accent = isVA ? '#fbbf24' : '#34d399';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.beginPath();
  ctx.roundRect(36, 28, Math.min(w - 280, 760), 50, 14);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  const badgeTxt = totalChapters > 1 ? `CH ${chapterNum}/${totalChapters}` : 'AGRO AI';
  ctx.fillText(badgeTxt, 56, 60);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(chapterTitle.slice(0, 48), totalChapters > 1 ? 158 : 168, 60);

  // Language pill on top-right
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.roundRect(w - 224, 28, 188, 50, 14);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Dub: ${langLabel.slice(0, 14)}`, w - 130, 60);
  ctx.textAlign = 'left';

  // Optional bullet chips
  if (bullets && bullets.length > 0) {
    let bx = 36;
    const by = h - 188;
    ctx.font = '600 17px system-ui, -apple-system, sans-serif';
    for (const b of bullets.slice(0, 3)) {
      const text = `✓ ${b.slice(0, 36)}`;
      const tw = ctx.measureText(text).width + 28;
      if (bx + tw > w - 36) break;
      ctx.fillStyle = 'rgba(5, 22, 16, 0.72)';
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 36, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ecfdf5';
      ctx.fillText(text, bx + 14, by + 24);
      bx += tw + 12;
    }
  }

  // Bottom Subtitle Bar
  ctx.fillStyle = 'rgba(2, 10, 7, 0.86)';
  ctx.beginPath();
  ctx.roundRect(36, h - 132, w - 72, 92, 16);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  const lines = wrapCanvasText(ctx, subtitle, w - 128, 2);
  lines.forEach((line, idx) => {
    ctx.fillText(line, 64, h - 92 + idx * 32);
  });

  // Progress bar along very bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(36, h - 22, w - 72, 6);
  ctx.fillStyle = accent;
  const overall = ((chapterNum - 1 + progress01) / Math.max(1, totalChapters)) * (w - 72);
  ctx.fillRect(36, h - 22, overall, 6);
}

/**
 * Exports a real downloadable .webm video with Ken Burns visual frames,
 * translated subtitles in the selected Indian language, and the real
 * AI dubbed voice track muxed directly into the video file!
 */
export async function exportDubbedVideo(opts: {
  title: string;
  chapters: DownloadChapter[];
  targetLang: AppLang;
  voice: AiVoiceModel;
  isVA?: boolean;
  onProgress: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<{ ok: boolean; fallbackText?: string }> {
  const { title, chapters, targetLang, voice, isVA = false, onProgress, signal } = opts;
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang) ?? SUPPORTED_LANGUAGES[0];

  if (typeof MediaRecorder === 'undefined') {
    onProgress({
      phase: 'synthesizing',
      percent: 15,
      message: 'Browser video export not supported — downloading dubbed audio (.wav) instead...',
    });
    await exportDubbedAudio({ title, chapters, targetLang, voice, onProgress, signal });
    return { ok: true, fallbackText: 'Audio downloaded instead (MediaRecorder unavailable).' };
  }

  // Step 1: Prepare all chapters (image + translated script + AI audio)
  const prepared: {
    title: string;
    script: string;
    img: HTMLImageElement | null;
    audioBlob: Blob | null;
    bullets?: string[];
    fallbackSec: number;
  }[] = [];

  for (let i = 0; i < chapters.length; i++) {
    if (signal?.aborted) throw new Error('CANCELLED');
    onProgress({
      phase: 'translating',
      percent: Math.round(((i + 0.1) / chapters.length) * 45),
      message: `Translating & generating ${langMeta.nativeName} voice (${i + 1}/${chapters.length})...`,
    });
    const [img, dub] = await Promise.all([
      loadSafeCanvasImage(chapters[i].image),
      generateChapterDub(chapters[i], targetLang, voice),
    ]);
    prepared.push({
      title: dub.title,
      script: dub.script,
      img,
      audioBlob: dub.audioBlob,
      bullets: chapters[i].bullets,
      fallbackSec: Math.min(8, Math.max(4, Math.ceil(dub.script.split(/\s+/).length / 2.6))),
    });
  }

  if (signal?.aborted) throw new Error('CANCELLED');

  // Step 2: Setup Canvas (1280x720) + AudioContext muxing + MediaRecorder
  const width = 1280;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx2d = canvas.getContext('2d');
  if (!ctx2d) throw new Error('Canvas 2D unavailable');

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();
  const audioDest = audioCtx.createMediaStreamDestination();

  const videoStream = canvas.captureStream(24);
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioDest.stream.getAudioTracks(),
  ]);

  const mimeCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const recorder = new MediaRecorder(
    combinedStream,
    chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 1_800_000 } : undefined,
  );
  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  try {
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => undefined);
    }

    const stoppedPromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: chosenMime || 'video/webm' }));
      };
    });

    recorder.start(250);

    for (let i = 0; i < prepared.length; i++) {
      if (signal?.aborted) {
        recorder.stop();
        throw new Error('CANCELLED');
      }

      const ch = prepared[i];
      let durationSec = ch.fallbackSec;
      let audioSource: AudioBufferSourceNode | null = null;

      if (ch.audioBlob) {
        try {
          const arr = await ch.audioBlob.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arr);
          durationSec = Math.max(2.5, decoded.duration + 0.35);
          audioSource = audioCtx.createBufferSource();
          audioSource.buffer = decoded;
          audioSource.connect(audioDest);
          audioSource.start();
        } catch {
          audioSource = null;
        }
      }

      // Split narration across display subtitle windows synced to playback time
      const sentences = ch.script
        .split(/(?<=[.!?।])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const startTime = performance.now();
      const durationMs = durationSec * 1000;

      await new Promise<void>((resolve) => {
        const tick = () => {
          if (signal?.aborted) {
            try {
              audioSource?.stop();
            } catch {
              // ignore
            }
            resolve();
            return;
          }
          const elapsedMs = performance.now() - startTime;
          const p01 = Math.min(1, elapsedMs / durationMs);
          const sentIdx =
            sentences.length > 0
              ? Math.min(sentences.length - 1, Math.floor(p01 * sentences.length))
              : 0;
          const sub = sentences[sentIdx] || ch.script;

          drawChapterFrame(
            ctx2d,
            width,
            height,
            ch.img,
            ch.title,
            sub,
            i + 1,
            prepared.length,
            langMeta.nativeName,
            p01,
            isVA,
            ch.bullets,
          );

          const overallPct = 45 + Math.round(((i + p01) / prepared.length) * 50);
          onProgress({
            phase: 'recording',
            percent: Math.min(96, overallPct),
            message: `Recording dubbed video (${i + 1}/${prepared.length}) · ${overallPct}%`,
          });

          if (elapsedMs >= durationMs) {
            resolve();
          } else {
            setTimeout(tick, 42); // ~24 fps smooth even in backgrounded tabs
          }
        };
        tick();
      });
    }

    onProgress({ phase: 'packaging', percent: 98, message: 'Saving dubbed video to device...' });
    recorder.stop();
    const finalBlob = await stoppedPromise;
    const filename = `${sanitizeFilename(title)}_${targetLang}_${voice.id}.webm`;
    triggerBlobDownload(finalBlob, filename);
    onProgress({ phase: 'done', percent: 100, message: `Saved ${filename}` });
    return { ok: true };
  } finally {
    videoStream.getTracks().forEach((t) => t.stop());
    await audioCtx.close().catch(() => undefined);
  }
}
