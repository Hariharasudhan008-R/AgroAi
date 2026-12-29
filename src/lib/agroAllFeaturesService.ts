import {
  collection,
  collectionGroup,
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
import { SAMPLE_SUBSIDIES } from '../data/sampleSubsidies';
import type {
  AlertCategory,
  AlertRecord,
  AlertSeverity,
  CropStatRecord,
  FeedbackRecord,
  IrrigationEventRecord,
  SensorRecord,
  SubsidyRecord,
  SupportStatus,
  SupportTicketRecord,
  SupportTopic,
} from '../types';

// ---- Subsidies (Public Read, Single Admin Write) ----
export async function fetchSubsidies(): Promise<{ items: SubsidyRecord[]; usingSample: boolean }> {
  try {
    const snap = await getDocs(query(collection(db, 'subsidies'), limit(100)));
    if (snap.empty) {
      return { items: SAMPLE_SUBSIDIES, usingSample: true };
    }
    const items = snap.docs.map((d) => ({ ...(d.data() as SubsidyRecord), id: d.id }));
    return { items, usingSample: false };
  } catch {
    return { items: SAMPLE_SUBSIDIES, usingSample: true };
  }
}

export async function saveSubsidy(item: SubsidyRecord): Promise<void> {
  const id = sanitizeId(
    item.id || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    `sub_${Date.now()}`,
  );
  const path = `subsidies/${id}`;
  try {
    await setDoc(doc(db, 'subsidies', id), {
      id,
      cropId: sanitizeText(item.cropId, 50, 'ALL'),
      state: sanitizeText(item.state, 50, 'All'),
      name: sanitizeText(item.name, 100, 'Subsidy Scheme'),
      benefit: sanitizeText(item.benefit, 240, 'Agricultural assistance'),
      eligibility: sanitizeText(item.eligibility, 240, ''),
      portalUrl: item.portalUrl?.startsWith('http') ? item.portalUrl.trim().slice(0, 240) : '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSubsidy(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'subsidies', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `subsidies/${id}`);
  }
}

export async function seedSampleSubsidiesToCloud(): Promise<number> {
  const batch = writeBatch(db);
  for (const row of SAMPLE_SUBSIDIES) {
    batch.set(doc(db, 'subsidies', row.id), {
      ...row,
      state: sanitizeText(row.state, 50, 'All'),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return SAMPLE_SUBSIDIES.length;
}

// ---- Crop Yield & Cost Stats (Public Read, Single Admin Write) ----
export async function fetchCropStats(): Promise<CropStatRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'crop_stats'), limit(200)));
    return snap.docs
      .map((d) => ({ ...(d.data() as CropStatRecord), id: d.id }))
      .sort((a, b) => a.cropName.localeCompare(b.cropName) || a.state.localeCompare(b.state));
  } catch {
    return [];
  }
}

export async function saveCropStat(item: CropStatRecord): Promise<void> {
  const rawSlug = `${item.cropId}_${item.state}_${item.district || 'all'}_${item.year}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const id = sanitizeId(item.id || rawSlug, `stat_${Date.now()}`);
  const cropId = sanitizeId(
    item.cropId || item.cropName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    'crop',
  ).slice(0, 50);
  const path = `crop_stats/${id}`;
  try {
    await setDoc(doc(db, 'crop_stats', id), {
      id,
      cropId,
      cropName: sanitizeText(item.cropName, 100, 'Crop'),
      state: sanitizeText(item.state, 50, 'All'),
      district: sanitizeText(item.district, 80, ''),
      yieldPerAcre: clampNumber(item.yieldPerAcre, 0, 1000000, 0),
      costPerAcre: clampNumber(item.costPerAcre, 0, 50000000, 0),
      unitLabel: sanitizeText(item.unitLabel, 30, 'quintal'),
      source: sanitizeText(item.source, 120, 'Sample'),
      year: Math.round(clampNumber(item.year, 2000, 2100, new Date().getFullYear())),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCropStat(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'crop_stats', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `crop_stats/${id}`);
  }
}

// ---- Smart Irrigation Sensors (/users/{uid}/sensors) ----
export async function fetchUserSensors(uid: string): Promise<SensorRecord[]> {
  try {
    const q = query(collection(db, `users/${uid}/sensors`), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as SensorRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function saveUserSensor(
  uid: string,
  sensor: Omit<SensorRecord, 'id' | 'ownerId' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = sanitizeId(sensor.id || `sensor_${Date.now()}`, `sensor_${Date.now()}`);
  const path = `users/${uid}/sensors/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sensors', id), {
      id,
      ownerId: uid,
      farmName: sanitizeText(sensor.farmName, 80, 'My Farm'),
      label: sanitizeText(sensor.label, 80, 'Soil Zone 1'),
      deviceType: sanitizeText(sensor.deviceType, 60, 'ESP32 Soil Moisture'),
      moisturePct: Math.round(clampNumber(sensor.moisturePct, 0, 100, 45)),
      thresholdPct: Math.round(clampNumber(sensor.thresholdPct, 5, 95, 35)),
      mode: sensor.mode === 'Auto' ? 'Auto' : 'Manual',
      pumpOn: Boolean(sensor.pumpOn),
      status:
        sensor.status === 'Active' || sensor.status === 'Offline' ? sensor.status : 'Idle',
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserSensor(uid: string, sensorId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'sensors', sensorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/sensors/${sensorId}`);
  }
}

// ---- Irrigation Events (/users/{uid}/irrigation_events) ----
export async function fetchUserIrrigationEvents(uid: string): Promise<IrrigationEventRecord[]> {
  try {
    const q = query(
      collection(db, `users/${uid}/irrigation_events`),
      where('ownerId', '==', uid),
      limit(60),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as IrrigationEventRecord), id: d.id }))
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  } catch {
    return [];
  }
}

export async function logIrrigationEvent(
  uid: string,
  event: Omit<IrrigationEventRecord, 'id' | 'ownerId' | 'createdAt'>,
): Promise<string> {
  const id = `irr_${Date.now()}`;
  const path = `users/${uid}/irrigation_events/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'irrigation_events', id), {
      id,
      ownerId: uid,
      farmName: sanitizeText(event.farmName, 80, 'My Farm'),
      sensorLabel: sanitizeText(event.sensorLabel, 80, 'Zone 1'),
      mode: event.mode === 'Auto' ? 'Auto' : 'Manual',
      litres: Math.round(clampNumber(event.litres, 1, 1000000, 120)),
      durationMin: Math.round(clampNumber(event.durationMin, 1, 1440, 15)),
      startedAt: sanitizeText(event.startedAt, 40, new Date().toISOString()),
      endedAt: sanitizeText(event.endedAt, 40, new Date().toISOString()),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteIrrigationEvent(uid: string, eventId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'irrigation_events', eventId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/irrigation_events/${eventId}`);
  }
}

// ---- Alerts (/users/{uid}/alerts) ----
export async function fetchUserAlerts(uid: string): Promise<AlertRecord[]> {
  try {
    const q = query(collection(db, `users/${uid}/alerts`), where('ownerId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as AlertRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function createUserAlert(
  uid: string,
  input: { category: AlertCategory; severity: AlertSeverity; message: string },
): Promise<string> {
  const id = `alr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const path = `users/${uid}/alerts/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'alerts', id), {
      id,
      ownerId: uid,
      category: input.category,
      severity: input.severity,
      message: sanitizeText(input.message, 300, 'Farm reminder'),
      read: false,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleAlertRead(
  uid: string,
  alert: AlertRecord,
  read: boolean,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'alerts', alert.id), { read });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/alerts/${alert.id}`);
  }
}

export async function deleteUserAlert(uid: string, alertId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'alerts', alertId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/alerts/${alertId}`);
  }
}

// ---- Support Tickets (/users/{uid}/support_tickets) ----
export async function fetchUserSupportTickets(uid: string): Promise<SupportTicketRecord[]> {
  try {
    const q = query(
      collection(db, `users/${uid}/support_tickets`),
      where('ownerId', '==', uid),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as SupportTicketRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function createSupportTicket(
  uid: string,
  input: { name: string; phone: string; topic: SupportTopic; message: string },
): Promise<string> {
  const id = `tkt_${Date.now()}`;
  const path = `users/${uid}/support_tickets/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'support_tickets', id), {
      id,
      ownerId: uid,
      name: sanitizeText(input.name, 80, 'Farmer'),
      phone: input.phone.replace(/[^\d+\s-]/g, '').slice(0, 20),
      topic: input.topic,
      message: sanitizeText(input.message, 600, 'Requesting assistance'),
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSupportTicket(ownerId: string, ticketId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'support_tickets', ticketId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${ownerId}/support_tickets/${ticketId}`);
  }
}

export async function fetchAllSupportTicketsAdmin(): Promise<SupportTicketRecord[]> {
  try {
    const snap = await getDocs(query(collectionGroup(db, 'support_tickets'), limit(120)));
    return snap.docs.map((d) => ({ ...(d.data() as SupportTicketRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function updateSupportTicketStatusAdmin(
  ownerId: string,
  ticketId: string,
  status: SupportStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', ownerId, 'support_tickets', ticketId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${ownerId}/support_tickets/${ticketId}`);
  }
}

// ---- Feedback & NPS/CSAT (/users/{uid}/feedback) ----
export async function fetchUserFeedback(uid: string): Promise<FeedbackRecord[]> {
  try {
    const q = query(
      collection(db, `users/${uid}/feedback`),
      where('ownerId', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as FeedbackRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function submitUserFeedback(
  uid: string,
  input: { name: string; rating: number; npsScore: number; comment: string },
): Promise<string> {
  const id = `fb_${Date.now()}`;
  const path = `users/${uid}/feedback/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'feedback', id), {
      id,
      ownerId: uid,
      name: sanitizeText(input.name, 80, 'Farmer'),
      rating: Math.round(clampNumber(input.rating, 1, 5, 5)),
      npsScore: Math.round(clampNumber(input.npsScore, 0, 10, 9)),
      comment: sanitizeText(input.comment, 500, ''),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllFeedbackAdmin(): Promise<FeedbackRecord[]> {
  try {
    const snap = await getDocs(query(collectionGroup(db, 'feedback'), limit(120)));
    return snap.docs.map((d) => ({ ...(d.data() as FeedbackRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function deleteFeedbackAdmin(ownerId: string, feedbackId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'feedback', feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${ownerId}/feedback/${feedbackId}`);
  }
}
