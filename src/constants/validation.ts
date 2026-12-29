/**
 * Validation constants synced verbatim with firebase-blueprint.json & firestore.rules
 */
export const FIELD_LIMITS = {
  displayName: { min: 1, max: 80 },
  email: { min: 0, max: 120 },
  phoneOptional: { min: 0, max: 20 },
  phoneRequired: { min: 7, max: 20 },
  state: { min: 1, max: 50 },
  farmName: { min: 1, max: 100 },
  soil: { min: 1, max: 50 },
  water: { min: 1, max: 50 },
  cropId: { min: 1, max: 50 },
  cropName: { min: 1, max: 100 },
  inquiryName: { min: 1, max: 80 },
  location: { min: 1, max: 80 },
  details: { min: 1, max: 500 },
  eventType: { min: 1, max: 40 },
  logDetails: { min: 1, max: 300 },
  pinHashLength: 64,
} as const;

export const FIELD_PATTERNS = {
  id: /^[a-zA-Z0-9_-]+$/,
  phoneOptional: /^(\+?[0-9\s-]{7,18})?$/,
  phoneRequired: /^\+?[0-9\s-]{7,18}$/,
  pinHash: /^([a-f0-9]{64})?$/,
  eventType: /^[A-Z0-9_]+$/,
} as const;

export function sanitizeText(value: unknown, maxLen: number, fallback = ''): string {
  const cleaned = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function sanitizeId(value: unknown, fallback = 'item'): string {
  const cleaned = String(value ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 50);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeEventType(value: string): string {
  const cleaned = value
    .toUpperCase()
    .replace(/[^A-Z0-9_]/g, '_')
    .slice(0, FIELD_LIMITS.eventType.max);
  return cleaned.length > 0 ? cleaned : 'SYSTEM_EVENT';
}

export function normalizePhoneForAuth(raw: string): string {
  const digitsAndPlus = raw.replace(/[^\d+]/g, '');
  if (digitsAndPlus.startsWith('+')) return digitsAndPlus;
  if (digitsAndPlus.length === 11 && digitsAndPlus.startsWith('0')) {
    return `+91${digitsAndPlus.slice(1)}`;
  }
  if (digitsAndPlus.length === 12 && digitsAndPlus.startsWith('91')) {
    return `+${digitsAndPlus}`;
  }
  if (digitsAndPlus.length === 10) return `+91${digitsAndPlus}`;
  return `+${digitsAndPlus}`;
}

export function isValidTimestampDisplay(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    const d = (ts as { toDate: () => Date }).toDate();
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  if (typeof ts === 'string' || typeof ts === 'number') {
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
  }
  return 'Just now';
}
