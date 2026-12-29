/**
 * Lightweight in-memory + localStorage TTL cache to cut internet usage
 * and make tab switches instantaneous across Agri Farms & Agri Value Added.
 */

interface CacheEntry<T> {
  ts: number;
  data: T;
}

const memCache = new Map<string, CacheEntry<unknown>>();
const PREFIX = 'agro_cache_v1_';

export function readCached<T>(key: string, ttlMs: number): T | null {
  const now = Date.now();
  const inMem = memCache.get(key) as CacheEntry<T> | undefined;
  if (inMem && now - inMem.ts < ttlMs) return inMem.data;

  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (parsed && typeof parsed.ts === 'number' && now - parsed.ts < ttlMs) {
      memCache.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function writeCached<T>(key: string, data: T): void {
  const entry: CacheEntry<T> = { ts: Date.now(), data };
  memCache.set(key, entry);
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

export function getYoutubeThumbLite(url: string): string {
  const m = url.match(/(?:[?&]v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  // mqdefault.jpg (~10 KB) saves ~65% mobile internet vs hqdefault.jpg (~35 KB)
  return m ? `https://img.youtube.com/vi/${m[1]}/mqdefault.jpg` : '';
}
