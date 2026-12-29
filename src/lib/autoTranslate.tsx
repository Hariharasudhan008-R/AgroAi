import { useEffect, useRef } from 'react';
import { UI_DICTS } from './uiDictionary';
import type { AppLang } from './i18n';

const ORIGINAL_TEXT = new WeakMap<Text, string>();
const ORIGINAL_ATTRS = new WeakMap<Element, Record<string, string>>();
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG', 'PATH']);

function getCacheKey(lang: AppLang): string {
  return `agriprofit_tr_cache_${lang}`;
}

function loadCache(lang: AppLang): Record<string, string> {
  try {
    const raw = localStorage.getItem(getCacheKey(lang));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveCache(lang: AppLang, cache: Record<string, string>) {
  try {
    localStorage.setItem(getCacheKey(lang), JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function shouldSkipText(text: string): boolean {
  const t = text.trim();
  if (!t || t.length < 2) return true;
  // Pure numbers, currency, percentages, coordinates, dates, symbols
  if (/^[\d\s.,₹$€%+−\-/*:()°•·|—–/]+$/.test(t)) return true;
  // Emails or URLs
  if (/^https?:\/\//i.test(t) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return true;
  // Already contains non-ASCII native script only (no English letters)
  if (!/[A-Za-z]{2,}/.test(t)) return true;
  // Brand tokens that stay in English
  if (
    t === 'AgriProfit AI' ||
    t === 'AGRO AI' ||
    t === 'e-NAM' ||
    t === 'Agmarknet' ||
    t === 'PM-KISAN' ||
    t === 'KCC' ||
    t === 'Google' ||
    t === 'Firebase' ||
    t === 'PDF' ||
    t === 'CSV' ||
    t === 'JSON' ||
    t === 'ROI' ||
    t === 'INR' ||
    t === 'MSP' ||
    t === 'NPK' ||
    t === 'IoT' ||
    t === 'OTP' ||
    t === 'pH' ||
    t === 'UV' ||
    t === 'km/h' ||
    t === 'hPa'
  ) {
    return true;
  }
  return false;
}

function lookupPattern(lang: AppLang, trimmed: string, dict: Record<string, string>): string | null {
  if (lang === 'ta') {
    const mCount = /^(All States|All Crops|All Markets|All India|Profit \/ Rising|Loss \/ Falling|All Options)\s*\((\d+)\)$/i.exec(
      trimmed,
    );
    if (mCount) {
      const label = dict[mCount[1]] || dict[Object.keys(dict).find((k) => k.toLowerCase() === mCount[1].toLowerCase()) || ''];
      if (label) return `${label} (${mCount[2]})`;
    }
    const mShow = /^Showing\s+(\d+)\s+states\s*&\s*UTs\s*·\s*(\d+)\s+mandi benchmarks$/i.exec(trimmed);
    if (mShow) return `${mShow[1]} மாநிலங்கள் & யூனியன் பிரதேசங்கள் · ${mShow[2]} மண்டி விலைகள்`;
    const mLatest = /^Latest\s*\((.+)\)$/i.exec(trimmed);
    if (mLatest) return `சமீபத்திய (${dict[mLatest[1]] || mLatest[1]})`;
    const mTrend = /^Price Trend Chart\s*[—-]\s*(.+)$/i.exec(trimmed);
    if (mTrend) return `விலை போக்கு வரைபடம் — ${dict[mTrend[1]] || mTrend[1]}`;
    const mAuto = /^Auto-updated\s+(.+)$/i.exec(trimmed);
    if (mAuto) return `தானாக புதுப்பிக்கப்பட்டது ${mAuto[1]}`;
    const mMinAgo = /^(\d+)m ago$/i.exec(trimmed);
    if (mMinAgo) return `${mMinAgo[1]} நிமி. முன்`;
    const mHrAgo = /^(\d+)h ago$/i.exec(trimmed);
    if (mHrAgo) return `${mHrAgo[1]} மணி முன்`;
    const mDaysAgo = /^(\d+)d ago$/i.exec(trimmed);
    if (mDaysAgo) return `${mDaysAgo[1]} நாட்கள் முன்`;
  }
  if (lang === 'hi') {
    const mCount = /^(All States|All Crops|All Markets|All India|Profit \/ Rising|Loss \/ Falling)\s*\((\d+)\)$/i.exec(
      trimmed,
    );
    if (mCount) {
      const label = dict[mCount[1]];
      if (label) return `${label} (${mCount[2]})`;
    }
  }
  return null;
}

function isInsideSkipped(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.hasAttribute('data-no-translate') || cur.classList.contains('notranslate')) return true;
    cur = cur.parentElement;
  }
  return false;
}

function buildCaseInsensitive(dict: Record<string, string>): Map<string, string> {
  const m = new Map<string, string>();
  for (const [k, v] of Object.entries(dict)) {
    m.set(k.toLowerCase(), v);
  }
  return m;
}

export function AutoTranslateObserver({ lang }: { lang: AppLang }) {
  const pendingRef = useRef<Set<string>>(new Set());
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mutatingRef = useRef<boolean>(false);
  const serverDisabledRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    serverDisabledRef.current = false;
    const staticDict = UI_DICTS[lang] ?? {};
    const ciDict = buildCaseInsensitive(staticDict);
    const cache = lang === 'en' ? {} : loadCache(lang);
    const staticValuesSet = new Set(Object.values(staticDict));
    const cacheValuesSet = new Set(Object.values(cache));

    const resolveTranslation = (trimmed: string): string | null => {
      if (staticDict[trimmed]) return staticDict[trimmed];
      if (cache[trimmed]) return cache[trimmed];
      const lower = ciDict.get(trimmed.toLowerCase());
      if (lower) return lower;
      const pattern = lookupPattern(lang, trimmed, staticDict);
      if (pattern) return pattern;
      return null;
    };

    const translateNode = (node: Text, enqueue: Set<string>) => {
      if (!node.parentElement || isInsideSkipped(node.parentElement)) return;
      if (lang === 'en') {
        const orig = ORIGINAL_TEXT.get(node);
        if (orig !== undefined && node.nodeValue !== orig) {
          node.nodeValue = orig;
        }
        return;
      }

      let orig = ORIGINAL_TEXT.get(node);
      const curVal = node.nodeValue ?? '';
      if (orig === undefined) {
        if (shouldSkipText(curVal)) return;
        orig = curVal;
        ORIGINAL_TEXT.set(node, orig);
      } else if (
        curVal !== orig &&
        /[A-Za-z]{2,}/.test(curVal) &&
        !staticValuesSet.has(curVal.trim()) &&
        !cacheValuesSet.has(curVal.trim())
      ) {
        // React updated this node with new dynamic English text — refresh source!
        orig = curVal;
        ORIGINAL_TEXT.set(node, orig);
      }

      const trimmed = orig.trim();
      if (shouldSkipText(trimmed)) return;

      const translated = resolveTranslation(trimmed);
      if (translated) {
        const lead = orig.match(/^\s*/)?.[0] ?? '';
        const trail = orig.match(/\s*$/)?.[0] ?? '';
        const nextVal = `${lead}${translated}${trail}`;
        if (node.nodeValue !== nextVal) {
          node.nodeValue = nextVal;
        }
      } else if (trimmed.length <= 220) {
        enqueue.add(trimmed);
      }
    };

    const translateAttrs = (el: Element, enqueue: Set<string>) => {
      if (isInsideSkipped(el)) return;
      const attrs = ['placeholder', 'title', 'aria-label'];
      if (lang === 'en') {
        const saved = ORIGINAL_ATTRS.get(el);
        if (!saved) return;
        for (const a of attrs) {
          if (saved[a] !== undefined && el.getAttribute(a) !== saved[a]) {
            el.setAttribute(a, saved[a]);
          }
        }
        return;
      }
      let saved = ORIGINAL_ATTRS.get(el);
      for (const a of attrs) {
        const cur = el.getAttribute(a);
        if (!cur) continue;
        if (!saved) {
          saved = {};
          ORIGINAL_ATTRS.set(el, saved);
        }
        if (saved[a] === undefined) {
          if (shouldSkipText(cur)) continue;
          saved[a] = cur;
        }
        const orig = saved[a].trim();
        const translated = resolveTranslation(orig);
        if (translated && el.getAttribute(a) !== translated) {
          el.setAttribute(a, translated);
        } else if (!translated && orig.length <= 160) {
          enqueue.add(orig);
        }
      }
    };

    const walk = (root: Node) => {
      if (mutatingRef.current) return;
      mutatingRef.current = true;
      const enqueue = new Set<string>();
      try {
        if (root.nodeType === Node.TEXT_NODE) {
          translateNode(root as Text, enqueue);
        } else if (root.nodeType === Node.ELEMENT_NODE) {
          const el = root as Element;
          translateAttrs(el, enqueue);
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
          let cur: Node | null = walker.nextNode();
          while (cur) {
            if (cur.nodeType === Node.TEXT_NODE) {
              translateNode(cur as Text, enqueue);
            } else if (cur.nodeType === Node.ELEMENT_NODE) {
              translateAttrs(cur as Element, enqueue);
            }
            cur = walker.nextNode();
          }
        }
      } finally {
        mutatingRef.current = false;
      }

      if (lang !== 'en' && !serverDisabledRef.current && enqueue.size > 0) {
        enqueue.forEach((s) => pendingRef.current.add(s));
        scheduleFlush();
      }
    };

    const scheduleFlush = () => {
      if (flushTimerRef.current || serverDisabledRef.current) return;
      flushTimerRef.current = setTimeout(async () => {
        flushTimerRef.current = null;
        if (lang === 'en' || serverDisabledRef.current || pendingRef.current.size === 0) return;
        const batch = Array.from(pendingRef.current).slice(0, 50);
        batch.forEach((s) => pendingRef.current.delete(s));
        try {
          const res = await fetch('/api/translate-batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetLang: lang, texts: batch }),
          });
          if (!res.ok) return;
          const data = (await res.json()) as {
            translations?: Record<string, string>;
            serverTranslate?: boolean;
          };
          if (data.serverTranslate === false) {
            serverDisabledRef.current = true;
            pendingRef.current.clear();
            return;
          }
          if (data.translations && Object.keys(data.translations).length > 0) {
            Object.assign(cache, data.translations);
            Object.values(data.translations).forEach((v) => cacheValuesSet.add(v));
            saveCache(lang, cache);
            walk(document.body);
          }
        } catch {
          // Graceful no-op when server translation isn't configured
        }
      }, 350);
    };

    walk(document.body);

    const observer = new MutationObserver((mutations) => {
      if (mutatingRef.current) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => walk(n));
        } else if (m.type === 'characterData' && m.target) {
          walk(m.target);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      pendingRef.current.clear();
    };
  }, [lang]);

  return null;
}
