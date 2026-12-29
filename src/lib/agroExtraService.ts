import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { clampNumber, sanitizeId, sanitizeText } from '../constants/validation';
import { SAMPLE_MARKET_PRICES } from '../data/sampleMarketPrices';
import type { FarmRecord, FarmSeason, MarketPriceRecord } from '../types';

export async function fetchUserFarms(uid: string): Promise<FarmRecord[]> {
  const path = `users/${uid}/farms`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as FarmRecord),
      id: d.id,
    }));
  } catch {
    return [];
  }
}

export async function saveUserFarm(
  uid: string,
  input: Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const farmId = sanitizeId(input.id || `farm_${Date.now()}`, `farm_${Date.now()}`);
  const path = `users/${uid}/farms/${farmId}`;
  const isNew = !input.id;
  const validSeasons: FarmSeason[] = ['Kharif', 'Rabi', 'Zaid', 'Year-Round'];
  const season: FarmSeason = validSeasons.includes(input.season) ? input.season : 'Kharif';

  const fields = {
    id: farmId,
    ownerId: uid,
    name: sanitizeText(input.name, 80, 'My Farm'),
    district: sanitizeText(input.district, 80, 'Nashik'),
    state: sanitizeText(input.state, 50, 'Maharashtra'),
    acres: clampNumber(input.acres, 0.1, 500, 2),
    ...(input.area !== undefined ? { area: clampNumber(input.area, 0.1, 50000, input.acres) } : {}),
    ...(input.areaUnit ? { areaUnit: input.areaUnit } : {}),
    soilType: sanitizeText(input.soilType, 50, 'Loamy Soil'),
    waterSource: sanitizeText(input.waterSource, 50, 'Irrigated / Borewell'),
    season,
    budget: Math.round(clampNumber(input.budget, 1000, 50000000, 100000)),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'users', uid, 'farms', farmId);
    if (isNew) {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, fields);
    }
    return farmId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function updateUserFarm(
  uid: string,
  farm: FarmRecord,
  patch: Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const path = `users/${uid}/farms/${farm.id}`;
  const validSeasons: FarmSeason[] = ['Kharif', 'Rabi', 'Zaid', 'Year-Round'];
  const season: FarmSeason = validSeasons.includes(patch.season) ? patch.season : 'Kharif';

  try {
    await setDoc(doc(db, 'users', uid, 'farms', farm.id), {
      id: farm.id,
      ownerId: uid,
      name: sanitizeText(patch.name, 80, 'My Farm'),
      district: sanitizeText(patch.district, 80, 'Nashik'),
      state: sanitizeText(patch.state, 50, 'Maharashtra'),
      acres: clampNumber(patch.acres, 0.1, 500, 2),
      ...(patch.area !== undefined ? { area: clampNumber(patch.area, 0.1, 50000, patch.acres) } : {}),
      ...(patch.areaUnit ? { areaUnit: patch.areaUnit } : {}),
      soilType: sanitizeText(patch.soilType, 50, 'Loamy Soil'),
      waterSource: sanitizeText(patch.waterSource, 50, 'Irrigated / Borewell'),
      season,
      budget: Math.round(clampNumber(patch.budget, 1000, 50000000, 100000)),
      createdAt: farm.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserFarm(uid: string, farmId: string): Promise<void> {
  const path = `users/${uid}/farms/${farmId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'farms', farmId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchMarketPrices(): Promise<{ items: MarketPriceRecord[]; usingSample: boolean }> {
  try {
    const q = query(collection(db, 'market_prices'), limit(200));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: SAMPLE_MARKET_PRICES, usingSample: true };
    }
    const items = snap.docs
      .map((d) => ({
        ...(d.data() as MarketPriceRecord),
        id: d.id,
      }))
      .sort((a, b) => a.priceDate.localeCompare(b.priceDate));
    return { items, usingSample: false };
  } catch {
    return { items: SAMPLE_MARKET_PRICES, usingSample: true };
  }
}

export async function saveMarketPrice(item: MarketPriceRecord): Promise<void> {
  const id = sanitizeId(
    item.id || `${item.crop}_${item.market}_${item.priceDate}`.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
    `price_${Date.now()}`,
  );
  const path = `market_prices/${id}`;
  try {
    await setDoc(doc(db, 'market_prices', id), {
      id,
      crop: sanitizeText(item.crop, 80, 'Crop'),
      market: sanitizeText(item.market, 80, 'Local Mandi'),
      state: sanitizeText(item.state, 50, 'Maharashtra'),
      pricePerQuintal: Math.round(clampNumber(item.pricePerQuintal, 1, 1000000, 2000)),
      priceDate: sanitizeText(item.priceDate, 20, new Date().toISOString().slice(0, 10)),
      sourceNote: sanitizeText(item.sourceNote, 120, 'Uploaded by Admin'),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMarketPrice(priceId: string): Promise<void> {
  const path = `market_prices/${priceId}`;
  try {
    await deleteDoc(doc(db, 'market_prices', priceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleMarketPricesToCloud(): Promise<number> {
  const batch = writeBatch(db);
  for (const row of SAMPLE_MARKET_PRICES) {
    batch.set(doc(db, 'market_prices', row.id), {
      ...row,
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return SAMPLE_MARKET_PRICES.length;
}

export async function bulkUploadMarketPrices(rows: Omit<MarketPriceRecord, 'id' | 'updatedAt'>[]): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;
  for (const row of rows.slice(0, 200)) {
    const cleanDate = sanitizeText(row.priceDate, 20, new Date().toISOString().slice(0, 10));
    const slug = sanitizeId(
      `${row.crop}_${row.market}_${cleanDate}`.toLowerCase().replace(/[^a-z0-9_]+/g, '_'),
      `price_${Date.now()}_${count}`,
    );
    batch.set(doc(db, 'market_prices', slug), {
      id: slug,
      crop: sanitizeText(row.crop, 80, 'Crop'),
      market: sanitizeText(row.market, 80, 'Local Mandi'),
      state: sanitizeText(row.state, 50, 'Maharashtra'),
      pricePerQuintal: Math.round(clampNumber(row.pricePerQuintal, 1, 1000000, 2000)),
      priceDate: cleanDate,
      sourceNote: sanitizeText(row.sourceNote, 120, 'CSV Upload by Admin'),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }
  if (count > 0) await batch.commit();
  return count;
}
