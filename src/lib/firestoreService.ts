import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  clampNumber,
  FIELD_LIMITS,
  FIELD_PATTERNS,
  sanitizeEventType,
  sanitizeId,
  sanitizeText,
} from '../constants/validation';
import type {
  ActivityLogRecord,
  FarmPlanRecord,
  InquiryRecord,
  InquiryStatus,
  InquiryType,
  LogSeverity,
  PlanStatus,
  RiskLevel,
} from '../types';

export interface NewFarmPlanInput {
  farmName: string;
  state: string;
  acres: number;
  soil: string;
  water: string;
  budget: number;
  cropId: string;
  cropName: string;
  investment: number;
  expenses: number;
  revenue: number;
  netProfit: number;
  roi: number;
  risk: RiskLevel;
}

export interface NewInquiryInput {
  type: InquiryType;
  name: string;
  phone: string;
  location: string;
  details: string;
  status?: 'New' | 'Scheduled';
}

function plansCollection(uid: string) {
  return collection(db, 'users', uid, 'farm_plans');
}

function inquiriesCollection(uid: string) {
  return collection(db, 'users', uid, 'inquiries');
}

function logsCollection(uid: string) {
  return collection(db, 'users', uid, 'activity_logs');
}

export async function logActivity(
  uid: string,
  eventType: string,
  severity: LogSeverity,
  details: string,
): Promise<void> {
  const path = `users/${uid}/activity_logs`;
  try {
    await addDoc(logsCollection(uid), {
      ownerId: uid,
      eventType: sanitizeEventType(eventType),
      severity,
      details: sanitizeText(details, FIELD_LIMITS.logDetails.max, 'Activity recorded'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function toMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') return Date.parse(val) || 0;
  if (typeof val === 'object') {
    const rec = val as { toMillis?: () => number; seconds?: number };
    if (typeof rec.toMillis === 'function') return rec.toMillis();
    if (typeof rec.seconds === 'number') return rec.seconds * 1000;
  }
  return 0;
}

function sortByCreatedAtDesc<T extends { createdAt?: unknown }>(items: T[]): T[] {
  return [...items].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
}

export async function fetchUserFarmPlans(uid: string): Promise<FarmPlanRecord[]> {
  const path = `users/${uid}/farm_plans`;
  try {
    const q = query(
      plansCollection(uid),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FarmPlanRecord, 'id'>),
    }));
  } catch (primaryError) {
    const msg = primaryError instanceof Error ? primaryError.message.toLowerCase() : '';
    if (msg.includes('index') || msg.includes('failed-precondition')) {
      try {
        const fallbackQ = query(plansCollection(uid), where('ownerId', '==', uid), limit(50));
        const snap = await getDocs(fallbackQ);
        return sortByCreatedAtDesc(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<FarmPlanRecord, 'id'>),
          })),
        );
      } catch (fallbackError) {
        handleFirestoreError(fallbackError, OperationType.LIST, path);
      }
    }
    handleFirestoreError(primaryError, OperationType.LIST, path);
  }
}

export async function createFarmPlan(uid: string, input: NewFarmPlanInput): Promise<string> {
  const path = `users/${uid}/farm_plans`;
  try {
    const payload = {
      ownerId: uid,
      farmName: sanitizeText(input.farmName, FIELD_LIMITS.farmName.max, 'My Farm Plot'),
      state: sanitizeText(input.state, FIELD_LIMITS.state.max, 'Maharashtra'),
      acres: clampNumber(input.acres, 0.5, 100, 2),
      soil: sanitizeText(input.soil, FIELD_LIMITS.soil.max, 'Loamy Soil'),
      water: sanitizeText(input.water, FIELD_LIMITS.water.max, 'Irrigated / Borewell'),
      budget: Math.round(clampNumber(input.budget, 1000, 50000000, 150000)),
      cropId: sanitizeId(input.cropId, 'custom_crop'),
      cropName: sanitizeText(input.cropName, FIELD_LIMITS.cropName.max, 'Custom Crop'),
      investment: Math.round(clampNumber(input.investment, 0, 50000000, 0)),
      expenses: Math.round(clampNumber(input.expenses, 0, 50000000, 0)),
      revenue: Math.round(clampNumber(input.revenue, 0, 100000000, 0)),
      netProfit: Math.round(clampNumber(input.netProfit, 0, 100000000, 0)),
      roi: Math.round(clampNumber(input.roi, -100, 2000, 0)),
      risk: input.risk,
      status: 'Planned' as PlanStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(plansCollection(uid), payload);
    await logActivity(uid, 'PLAN_CREATED', 'Info', `Saved "${payload.cropName}" (${payload.acres} ac) to cloud.`);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFarmPlan(
  uid: string,
  planId: string,
  updates: Partial<
    Pick<
      FarmPlanRecord,
      'farmName' | 'state' | 'acres' | 'soil' | 'water' | 'budget' | 'cropName' | 'investment' | 'expenses' | 'revenue' | 'netProfit' | 'roi' | 'risk' | 'status'
    >
  >,
): Promise<void> {
  const path = `users/${uid}/farm_plans/${planId}`;
  try {
    const cleanUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.farmName !== undefined) {
      cleanUpdates.farmName = sanitizeText(updates.farmName, FIELD_LIMITS.farmName.max, 'My Farm Plot');
    }
    if (updates.state !== undefined) {
      cleanUpdates.state = sanitizeText(updates.state, FIELD_LIMITS.state.max, 'Maharashtra');
    }
    if (updates.acres !== undefined) {
      cleanUpdates.acres = clampNumber(updates.acres, 0.5, 100, 2);
    }
    if (updates.soil !== undefined) {
      cleanUpdates.soil = sanitizeText(updates.soil, FIELD_LIMITS.soil.max, 'Loamy Soil');
    }
    if (updates.water !== undefined) {
      cleanUpdates.water = sanitizeText(updates.water, FIELD_LIMITS.water.max, 'Irrigated / Borewell');
    }
    if (updates.budget !== undefined) {
      cleanUpdates.budget = Math.round(clampNumber(updates.budget, 1000, 50000000, 150000));
    }
    if (updates.cropName !== undefined) {
      cleanUpdates.cropName = sanitizeText(updates.cropName, FIELD_LIMITS.cropName.max, 'Custom Crop');
    }
    if (updates.investment !== undefined) {
      cleanUpdates.investment = Math.round(clampNumber(updates.investment, 0, 50000000, 0));
    }
    if (updates.expenses !== undefined) {
      cleanUpdates.expenses = Math.round(clampNumber(updates.expenses, 0, 50000000, 0));
    }
    if (updates.revenue !== undefined) {
      cleanUpdates.revenue = Math.round(clampNumber(updates.revenue, 0, 100000000, 0));
    }
    if (updates.netProfit !== undefined) {
      cleanUpdates.netProfit = Math.round(clampNumber(updates.netProfit, 0, 100000000, 0));
    }
    if (updates.roi !== undefined) {
      cleanUpdates.roi = Math.round(clampNumber(updates.roi, -100, 2000, 0));
    }
    if (updates.risk !== undefined) cleanUpdates.risk = updates.risk;
    if (updates.status !== undefined) cleanUpdates.status = updates.status;

    await updateDoc(doc(db, 'users', uid, 'farm_plans', planId), cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFarmPlan(uid: string, planId: string, cropName: string): Promise<void> {
  const path = `users/${uid}/farm_plans/${planId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'farm_plans', planId));
    await logActivity(uid, 'PLAN_DELETED', 'Warning', `Deleted plan "${cropName.slice(0, 80)}".`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserInquiries(uid: string): Promise<InquiryRecord[]> {
  const path = `users/${uid}/inquiries`;
  try {
    const q = query(
      inquiriesCollection(uid),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InquiryRecord, 'id'>),
    }));
  } catch (primaryError) {
    const msg = primaryError instanceof Error ? primaryError.message.toLowerCase() : '';
    if (msg.includes('index') || msg.includes('failed-precondition')) {
      try {
        const fallbackQ = query(inquiriesCollection(uid), where('ownerId', '==', uid), limit(50));
        const snap = await getDocs(fallbackQ);
        return sortByCreatedAtDesc(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InquiryRecord, 'id'>),
          })),
        );
      } catch (fallbackError) {
        handleFirestoreError(fallbackError, OperationType.LIST, path);
      }
    }
    handleFirestoreError(primaryError, OperationType.LIST, path);
  }
}

export async function createInquiry(uid: string, input: NewInquiryInput): Promise<string> {
  const path = `users/${uid}/inquiries`;
  const cleanPhone = sanitizeText(input.phone, FIELD_LIMITS.phoneRequired.max, '');
  if (!FIELD_PATTERNS.phoneRequired.test(cleanPhone) || cleanPhone.length < 7) {
    throw new Error('Please enter a valid phone number (7–18 digits, optional + country code).');
  }
  try {
    const payload = {
      ownerId: uid,
      type: input.type,
      name: sanitizeText(input.name, FIELD_LIMITS.inquiryName.max, 'Farmer'),
      phone: cleanPhone,
      location: sanitizeText(input.location, FIELD_LIMITS.location.max, 'All India'),
      details: sanitizeText(input.details, FIELD_LIMITS.details.max, 'Consultation requested'),
      status: (input.status === 'Scheduled' ? 'Scheduled' : 'New') as InquiryStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(inquiriesCollection(uid), payload);
    await logActivity(uid, 'INQUIRY_CREATED', 'Info', `Submitted ${payload.type} for ${payload.location}.`);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInquiryStatus(
  uid: string,
  inquiryId: string,
  status: InquiryStatus,
): Promise<void> {
  const path = `users/${uid}/inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(uid: string, inquiryId: string): Promise<void> {
  const path = `users/${uid}/inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserActivityLogs(uid: string): Promise<ActivityLogRecord[]> {
  const path = `users/${uid}/activity_logs`;
  try {
    const q = query(
      logsCollection(uid),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ActivityLogRecord, 'id'>),
    }));
  } catch (primaryError) {
    const msg = primaryError instanceof Error ? primaryError.message.toLowerCase() : '';
    if (msg.includes('index') || msg.includes('failed-precondition')) {
      try {
        const fallbackQ = query(logsCollection(uid), where('ownerId', '==', uid), limit(50));
        const snap = await getDocs(fallbackQ);
        return sortByCreatedAtDesc(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ActivityLogRecord, 'id'>),
          })),
        );
      } catch (fallbackError) {
        handleFirestoreError(fallbackError, OperationType.LIST, path);
      }
    }
    handleFirestoreError(primaryError, OperationType.LIST, path);
  }
}

export async function clearUserSubcollection(
  uid: string,
  sub: 'farm_plans' | 'inquiries' | 'activity_logs',
): Promise<void> {
  const path = `users/${uid}/${sub}`;
  try {
    const q = query(collection(db, 'users', uid, sub), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
