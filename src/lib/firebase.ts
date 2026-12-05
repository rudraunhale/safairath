import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  SEEDED_BINS,
  type LanguageCode,
  type ReportCategory,
  type ReportStatus,
  type UserRole,
  type WasteBin,
} from '../data/puneSeed';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export interface UserPreferences {
  displayName: string;
  email: string;
  role: UserRole;
  language: LanguageCode;
  selectedStopId: string;
  voiceAlerts: boolean;
  alertSpeed: 'slow' | 'normal';
  alertThresholdMin: 5 | 10 | 15;
  darkMode: boolean;
  textSize: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  readableFont: boolean;
  reduceMotion: boolean;
}

export interface DumpingReportDoc {
  id: string;
  reporterUid: string;
  reporterName: string;
  area: string;
  description: string;
  category: ReportCategory;
  lat: number;
  lng: number;
  status: ReportStatus;
  adminNote: string;
  createdAtMs: number;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'karve-statue';
}

export async function loadUserProfile(
  uid: string
): Promise<UserPreferences | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      displayName: String(data.displayName || 'Citizen'),
      email: String(data.email || ''),
      role: data.role === 'driver' ? 'driver' : 'citizen',
      language:
        data.language === 'mr' || data.language === 'hi' || data.language === 'en'
          ? data.language
          : 'en',
      selectedStopId: String(data.selectedStopId || 'karve-statue'),
      voiceAlerts: Boolean(data.voiceAlerts ?? true),
      alertSpeed: data.alertSpeed === 'slow' ? 'slow' : 'normal',
      alertThresholdMin:
        data.alertThresholdMin === 5 ||
        data.alertThresholdMin === 10 ||
        data.alertThresholdMin === 15
          ? data.alertThresholdMin
          : 10,
      darkMode: Boolean(data.darkMode ?? false),
      textSize:
        data.textSize === 'large' || data.textSize === 'xlarge'
          ? data.textSize
          : 'normal',
      highContrast: Boolean(data.highContrast ?? false),
      readableFont: Boolean(data.readableFont ?? false),
      reduceMotion: Boolean(data.reduceMotion ?? false),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  user: User,
  prefs: UserPreferences,
  isNew: boolean
): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const cleanPayload = {
    uid: user.uid,
    displayName: prefs.displayName.trim().slice(0, 80) || user.displayName || 'Citizen',
    email: (user.email || prefs.email || '').slice(0, 160),
    role: prefs.role === 'driver' ? 'driver' : 'citizen',
    language: prefs.language,
    selectedStopId: sanitizeId(prefs.selectedStopId),
    voiceAlerts: Boolean(prefs.voiceAlerts),
    alertSpeed: prefs.alertSpeed === 'slow' ? 'slow' : 'normal',
    alertThresholdMin:
      prefs.alertThresholdMin === 5 || prefs.alertThresholdMin === 15
        ? prefs.alertThresholdMin
        : 10,
    darkMode: Boolean(prefs.darkMode),
    textSize: prefs.textSize,
    highContrast: Boolean(prefs.highContrast),
    readableFont: Boolean(prefs.readableFont),
    reduceMotion: Boolean(prefs.reduceMotion),
  };

  try {
    if (isNew) {
      await setDoc(ref, {
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: cleanPayload.displayName,
        email: cleanPayload.email,
        role: cleanPayload.role,
        language: cleanPayload.language,
        selectedStopId: cleanPayload.selectedStopId,
        voiceAlerts: cleanPayload.voiceAlerts,
        alertSpeed: cleanPayload.alertSpeed,
        alertThresholdMin: cleanPayload.alertThresholdMin,
        darkMode: cleanPayload.darkMode,
        textSize: cleanPayload.textSize,
        highContrast: cleanPayload.highContrast,
        readableFont: cleanPayload.readableFont,
        reduceMotion: cleanPayload.reduceMotion,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteUserProfileDoc(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchBinsFromFirestore(): Promise<WasteBin[]> {
  try {
    const snap = await getDocs(query(collection(db, 'bins'), limit(25)));
    if (snap.empty) return SEEDED_BINS;
    return snap.docs.map((d) => d.data() as WasteBin);
  } catch {
    return SEEDED_BINS;
  }
}

export async function seedBinsIfAdmin(): Promise<void> {
  try {
    const existing = await getDocs(query(collection(db, 'bins'), limit(1)));
    if (!existing.empty) return;
    await Promise.all(
      SEEDED_BINS.map((bin) => setDoc(doc(db, 'bins', bin.id), bin))
    );
  } catch {
    // Non-admin users safely fall back to SEEDED_BINS
  }
}

export async function createDumpingReport(params: {
  user: User;
  reporterName: string;
  area: string;
  description: string;
  category: ReportCategory;
  lat: number;
  lng: number;
}): Promise<string> {
  const reportId = `rpt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `reports/${reportId}`;
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reporterUid: params.user.uid,
      reporterName: params.reporterName.trim().slice(0, 80) || 'Pune Citizen',
      area: params.area.trim().slice(0, 120),
      description: params.description.trim().slice(0, 600),
      category: params.category,
      lat: Number(params.lat),
      lng: Number(params.lng),
      status: 'pending',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyReports(uid: string): Promise<DumpingReportDoc[]> {
  const path = 'reports';
  try {
    const q = query(
      collection(db, 'reports'),
      where('reporterUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        reporterUid: String(data.reporterUid),
        reporterName: String(data.reporterName),
        area: String(data.area),
        description: String(data.description),
        category: data.category as ReportCategory,
        lat: Number(data.lat),
        lng: Number(data.lng),
        status: data.status as ReportStatus,
        adminNote: String(data.adminNote || ''),
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllReportsForAdmin(): Promise<DumpingReportDoc[]> {
  const path = 'reports';
  try {
    const q = query(
      collection(db, 'reports'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        reporterUid: String(data.reporterUid),
        reporterName: String(data.reporterName),
        area: String(data.area),
        description: String(data.description),
        category: data.category as ReportCategory,
        lat: Number(data.lat),
        lng: Number(data.lng),
        status: data.status as ReportStatus,
        adminNote: String(data.adminNote || ''),
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReportStatusAdmin(
  reportId: string,
  status: ReportStatus,
  adminNote: string
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      adminNote: adminNote.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
