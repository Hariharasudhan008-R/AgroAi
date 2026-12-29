import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { AGRI_OPTIONS } from '../data/agriOptions';
import { clampNumber, sanitizeId, sanitizeText } from '../constants/validation';
import type {
  AgriOption,
  AppSettings,
  DemoMediaItem,
  FarmPlanRecord,
  InquiryRecord,
  InquiryStatus,
  PlanStatus,
  PlanTier,
  UserProfile,
} from '../types';
import { isSafeMediaUrl } from './mediaUtils';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 'global',
  brandTagline: 'AgriProfit AI · Release 1.1.0 · Cloud edition',
  announcement: '',
  supportEmail: 'yours@gmail.com',
  contactPhone: '0000000000',
  whatsappNumber: '0000000000',
  defaultState: 'Maharashtra',
};

export async function fetchActiveCatalog(): Promise<AgriOption[]> {
  const path = 'catalog';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(150));
    const snap = await getDocs(q);
    if (snap.empty) return AGRI_OPTIONS;
    return snap.docs.map((d) => ({
      ...(d.data() as AgriOption),
      id: d.id,
    }));
  } catch {
    // Graceful fallback to bundled catalog if rules/network offline
    return AGRI_OPTIONS;
  }
}

export async function fetchAdminCatalog(): Promise<AgriOption[]> {
  const path = 'catalog';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as AgriOption),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCatalogItem(item: AgriOption): Promise<void> {
  const id = sanitizeId(item.id, 'custom_crop');
  const path = `catalog/${id}`;
  try {
    const payload = {
      id,
      name: sanitizeText(item.name, 100, 'New Crop'),
      type: item.type === 'venture' ? 'venture' : 'crop',
      soils: item.soils.length > 0 ? item.soils.slice(0, 10) : ['Loamy Soil'],
      waters: item.waters.length > 0 ? item.waters.slice(0, 6) : ['Irrigated / Borewell'],
      states: item.states.length > 0 ? item.states.slice(0, 30) : ['Maharashtra'],
      baseInvestmentPerUnit: Math.round(clampNumber(item.baseInvestmentPerUnit, 0, 50000000, 30000)),
      baseExpensePerUnit: Math.round(clampNumber(item.baseExpensePerUnit, 0, 50000000, 20000)),
      baseRevenuePerUnit: Math.round(clampNumber(item.baseRevenuePerUnit, 0, 100000000, 100000)),
      risk: item.risk,
      sustainability: Math.round(clampNumber(item.sustainability, 1, 5, 4.5) * 10) / 10,
      payback: sanitizeText(item.payback, 40, '6 Months'),
      waterNeed: sanitizeText(item.waterNeed, 40, 'Moderate'),
      highlight: sanitizeText(item.highlight, 240, 'Suitable regional farming option.'),
      active: item.active !== false,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'catalog', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogItem(cropId: string): Promise<void> {
  const path = `catalog/${cropId}`;
  try {
    await deleteDoc(doc(db, 'catalog', cropId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultCatalogToCloud(): Promise<void> {
  const path = 'catalog';
  try {
    const batch = writeBatch(db);
    for (const item of AGRI_OPTIONS) {
      batch.set(doc(db, 'catalog', item.id), {
        ...item,
        active: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchGlobalAppSettings(): Promise<AppSettings> {
  try {
    const snap = await getDoc(doc(db, 'app_settings', 'global'));
    if (!snap.exists()) return DEFAULT_APP_SETTINGS;
    const raw = snap.data() as Omit<AppSettings, 'id'>;
    const cleanedEmail =
      raw.supportEmail?.trim().toLowerCase() === 'rameshsevathaiya@gmail.com'
        ? 'yours@gmail.com'
        : raw.supportEmail ?? DEFAULT_APP_SETTINGS.supportEmail;
    return {
      ...DEFAULT_APP_SETTINGS,
      ...raw,
      supportEmail: cleanedEmail,
      id: 'global',
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export async function saveGlobalAppSettings(settings: AppSettings): Promise<void> {
  const path = 'app_settings/global';
  try {
    await setDoc(doc(db, 'app_settings', 'global'), {
      brandTagline: sanitizeText(settings.brandTagline, 120, ''),
      announcement: sanitizeText(settings.announcement, 240, ''),
      supportEmail: sanitizeText(settings.supportEmail, 120, ''),
      contactPhone: sanitizeText(settings.contactPhone, 24, ''),
      whatsappNumber: sanitizeText(settings.whatsappNumber, 24, ''),
      defaultState: sanitizeText(settings.defaultState, 50, 'Maharashtra'),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllFarmersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateFarmerAdmin(
  uid: string,
  updates: { displayName: string; phone: string; state: string; acres: number; planTier: PlanTier },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeText(updates.displayName, 80, 'Farmer'),
      phone: sanitizeText(updates.phone, 20, ''),
      state: sanitizeText(updates.state, 50, 'Maharashtra'),
      acres: clampNumber(updates.acres, 0.1, 500, 2),
      planTier: updates.planTier,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllFarmPlansAdmin(): Promise<FarmPlanRecord[]> {
  const path = 'farm_plans (collectionGroup)';
  try {
    const q = query(collectionGroup(db, 'farm_plans'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FarmPlanRecord, 'id'>),
    }));
  } catch {
    // Fallback without orderBy if collectionGroup composite index is still building
    try {
      const q = query(collectionGroup(db, 'farm_plans'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FarmPlanRecord, 'id'>),
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

export async function updateFarmPlanStatusAdmin(
  ownerId: string,
  planId: string,
  status: PlanStatus,
): Promise<void> {
  const path = `users/${ownerId}/farm_plans/${planId}`;
  try {
    await updateDoc(doc(db, 'users', ownerId, 'farm_plans', planId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFarmPlanAdmin(ownerId: string, planId: string): Promise<void> {
  const path = `users/${ownerId}/farm_plans/${planId}`;
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'farm_plans', planId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllInquiriesAdmin(): Promise<InquiryRecord[]> {
  const path = 'inquiries (collectionGroup)';
  try {
    const q = query(collectionGroup(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InquiryRecord, 'id'>),
    }));
  } catch {
    try {
      const q = query(collectionGroup(db, 'inquiries'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<InquiryRecord, 'id'>),
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

export async function updateInquiryStatusAdmin(
  ownerId: string,
  inquiryId: string,
  status: InquiryStatus,
): Promise<void> {
  const path = `users/${ownerId}/inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'users', ownerId, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryAdmin(ownerId: string, inquiryId: string): Promise<void> {
  const path = `users/${ownerId}/inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchActiveDemoMedia(): Promise<DemoMediaItem[]> {
  const path = 'demo_media';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as DemoMediaItem),
      id: d.id,
    }));
  } catch {
    return [];
  }
}

export async function fetchAdminDemoMedia(): Promise<DemoMediaItem[]> {
  const path = 'demo_media';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as DemoMediaItem),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDemoMediaItem(item: DemoMediaItem): Promise<void> {
  const id = sanitizeId(item.id, `${item.kind}_${Date.now()}`);
  const cleanUrl = item.mediaUrl.trim();
  if (!isSafeMediaUrl(cleanUrl, item.kind)) {
    throw new Error(
      item.kind === 'video'
        ? 'Enter a valid YouTube, Vimeo, or HTTPS MP4 video link (or upload a clip under 500 KB).'
        : 'Upload a JPG/PNG/WebP image or provide a valid HTTPS image URL.',
    );
  }
  const cleanThumb = item.thumbnailUrl.trim();
  if (cleanThumb && !isSafeMediaUrl(cleanThumb, 'image')) {
    throw new Error('Thumbnail must be an uploaded image or a valid HTTPS image URL.');
  }

  const path = `demo_media/${id}`;
  try {
    await setDoc(doc(db, 'demo_media', id), {
      id,
      kind: item.kind === 'video' ? 'video' : 'image',
      title: sanitizeText(item.title, 120, 'Agri Demo'),
      category: sanitizeText(item.category, 40, item.kind === 'video' ? 'Crop Guide' : 'Crops'),
      description: sanitizeText(item.description, 500, ''),
      mediaUrl: cleanUrl.slice(0, 750000),
      thumbnailUrl: cleanThumb.slice(0, 250000),
      featured: Boolean(item.featured),
      active: item.active !== false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDemoMediaItem(mediaId: string): Promise<void> {
  const path = `demo_media/${mediaId}`;
  try {
    await deleteDoc(doc(db, 'demo_media', mediaId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
