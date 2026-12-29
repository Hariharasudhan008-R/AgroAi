import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type LiveFeedWorkspace = 'farms' | 'value_added' | 'both';
export type LiveFeedTab =
  | 'market'
  | 'schemes'
  | 'seeds_inputs'
  | 'foods_fssai'
  | 'loans'
  | 'weather'
  | 'news'
  | 'attributes';
export type LiveFeedPriority = 'normal' | 'important' | 'urgent';

export interface LiveFeedRecord {
  id: string;
  workspace: LiveFeedWorkspace;
  tab: LiveFeedTab;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  state: string;
  priority: LiveFeedPriority;
  attrKey: string;
  attrValue: string;
  pinned: boolean;
  active: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LiveFeedInput {
  workspace: LiveFeedWorkspace;
  tab: LiveFeedTab;
  title: string;
  summary?: string;
  source?: string;
  sourceUrl?: string;
  state?: string;
  priority?: LiveFeedPriority;
  attrKey?: string;
  attrValue?: string;
  pinned?: boolean;
}

export const LIVE_FEED_TABS: { id: LiveFeedTab; label: string }[] = [
  { id: 'news', label: 'Live News' },
  { id: 'market', label: 'Market & Prices' },
  { id: 'schemes', label: 'Govt Schemes' },
  { id: 'loans', label: 'Loans & Finance' },
  { id: 'seeds_inputs', label: 'Seeds & Inputs' },
  { id: 'foods_fssai', label: 'Foods & FSSAI' },
  { id: 'weather', label: 'Weather Alert' },
  { id: 'attributes', label: 'Custom Attributes' },
];

const COLLECTION = 'live_feeds';

function clampText(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function safeHttpsUrl(raw: string | undefined): string {
  const cleaned = (raw ?? '').trim().slice(0, 300);
  if (!cleaned) return '';
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return '';
}

function makeFeedId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `lf_${Date.now()}_${rand}`.slice(0, 60);
}

/**
 * Subscribe to real-time live feed updates across all connected clients.
 * Firestore pushes changes within seconds via onSnapshot.
 */
export function subscribeLiveFeeds(
  onItems: (items: LiveFeedRecord[], meta: { addedIds: string[]; initialLoad: boolean }) => void,
  onError?: (err: unknown) => void,
): () => void {
  let initialLoad = true;
  const knownIds = new Set<string>();
  const q = query(
    collection(db, COLLECTION),
    where('active', '==', true),
    orderBy('updatedAt', 'desc'),
    limit(60),
  );

  return onSnapshot(
    q,
    (snap) => {
      const items: LiveFeedRecord[] = snap.docs.map((d) => d.data() as LiveFeedRecord);
      const addedIds: string[] = [];
      for (const item of items) {
        if (!knownIds.has(item.id)) {
          if (!initialLoad) addedIds.push(item.id);
          knownIds.add(item.id);
        }
      }
      onItems(items, { addedIds, initialLoad });
      initialLoad = false;
    },
    (err) => {
      if (onError) onError(err);
      else console.error('Live feed subscription error:', err);
    },
  );
}

/**
 * Publish a single live update or custom tab attribute (Sole Verified Admin).
 */
export async function publishLiveFeedItem(
  input: LiveFeedInput,
  uid: string,
): Promise<string> {
  const id = makeFeedId();
  const title = clampText(input.title, 140);
  if (!title) throw new Error('Title is required.');

  const payload = {
    id,
    workspace: input.workspace,
    tab: input.tab,
    title,
    summary: clampText(input.summary, 600),
    source: clampText(input.source || 'AgriProfit Live', 100),
    sourceUrl: safeHttpsUrl(input.sourceUrl),
    state: clampText(input.state || 'All India', 60),
    priority: input.priority ?? 'normal',
    attrKey: clampText(input.attrKey, 60),
    attrValue: clampText(input.attrValue, 160),
    pinned: Boolean(input.pinned),
    active: true,
    createdBy: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, COLLECTION, id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${COLLECTION}/${id}`);
  }
}

export async function toggleLiveFeedPin(id: string, pinned: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, COLLECTION, id), {
      pinned,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${COLLECTION}/${id}`);
  }
}

export async function deleteLiveFeedItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTION}/${id}`);
  }
}

export function formatFeedTimeIst(ts?: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    const dt = typeof ts.toDate === 'function' ? ts.toDate() : new Date();
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(dt);
  } catch {
    return 'Live';
  }
}
