/**
 * Safe URL parsing and client-side image compression helpers
 * for Admin-uploaded Demo Videos & Demo Images stored in Firestore.
 */

export const VIDEO_CATEGORIES = [
  'Crop Guide',
  'Irrigation',
  'Organic Farming',
  'Machinery',
  'Profit Tips',
] as const;

export const IMAGE_CATEGORIES = [
  'Crops',
  'Soil',
  'Irrigation',
  'Harvest',
  'Farm Setup',
] as const;

export function isSafeMediaUrl(url: string, kind: 'video' | 'image'): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https?:\/\/.+/i.test(trimmed)) return true;
  if (kind === 'image' && /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)) return true;
  if (kind === 'video' && /^data:video\/(mp4|webm|ogg);base64,/i.test(trimmed)) return true;
  return false;
}

export function getVideoEmbedInfo(
  url: string,
  langCode = 'en',
): {
  mode: 'youtube' | 'vimeo' | 'direct' | 'invalid';
  src: string;
  youtubeThumb?: string;
  videoId?: string;
} {
  const trimmed = url.trim();
  if (!isSafeMediaUrl(trimmed, 'video')) {
    return { mode: 'invalid', src: '' };
  }

  const safeLang = /^[a-z]{2,3}$/i.test(langCode) ? langCode.toLowerCase() : 'en';

  // YouTube patterns (watch?v=, youtu.be/, embed/, shorts/)
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  if (ytMatch) {
    const videoId = ytMatch[1];
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      hl: safeLang,
      cc_lang_pref: safeLang,
      cc_load_policy: '1',
      enablejsapi: '1',
    });
    return {
      mode: 'youtube',
      src: `https://www.youtube.com/embed/${videoId}?${params.toString()}`,
      youtubeThumb: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      videoId,
    };
  }

  // Vimeo pattern
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if (vimeoMatch) {
    return {
      mode: 'vimeo',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  return { mode: 'direct', src: trimmed };
}

/**
 * Compresses an uploaded image file via HTML5 canvas into a compact JPEG data URL
 * so it fits safely inside Firestore's 1 MB document limit while looking crisp.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1080,
  maxBytes = 240_000,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode the selected image.'));
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxWidth / Math.max(1, img.width));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable in this browser.');
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.82;
  let output = canvas.toDataURL('image/jpeg', quality);
  while (output.length > maxBytes && quality > 0.35) {
    quality -= 0.1;
    output = canvas.toDataURL('image/jpeg', quality);
  }

  if (output.length > maxBytes) {
    // Second pass at smaller width
    const smallScale = Math.min(1, 720 / Math.max(1, img.width));
    canvas.width = Math.max(1, Math.round(img.width * smallScale));
    canvas.height = Math.max(1, Math.round(img.height * smallScale));
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    output = canvas.toDataURL('image/jpeg', 0.62);
  }

  if (output.length > maxBytes * 1.15) {
    throw new Error('Image is still too large after compression. Try a smaller photo.');
  }

  return output;
}

/**
 * Reads a small demo video file (< 520 KB raw -> < 700 KB base64) for direct Firestore storage.
 */
export async function readSmallVideoFileToDataUrl(file: File): Promise<string> {
  if (!['video/mp4', 'video/webm', 'video/ogg'].includes(file.type)) {
    throw new Error('Supported video formats are MP4, WebM, and OGG.');
  }
  const MAX_RAW_BYTES = 520 * 1024;
  if (file.size > MAX_RAW_BYTES) {
    throw new Error(
      'Direct cloud upload supports clips up to 500 KB. For full HD videos, upload to YouTube/Vimeo or paste a direct MP4 link below.',
    );
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected video file.'));
    reader.readAsDataURL(file);
  });
}
