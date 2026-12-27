import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './firebase';
import { logActivity } from './firestoreService';
import {
  clampNumber,
  FIELD_LIMITS,
  FIELD_PATTERNS,
  normalizePhoneForAuth,
  sanitizeText,
} from '../constants/validation';
import type { AuthProviderId, UserProfile } from '../types';

interface ProfileUpdatePayload {
  displayName: string;
  phone: string;
  state: string;
  acres: number;
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'rameshsevathaiya@gmail.com';

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  profileLoading: boolean;
  isAdmin: boolean;
  authModalOpen: boolean;
  openAuthModal: (initialTab?: 'google' | 'phone') => void;
  closeAuthModal: () => void;
  authModalTab: 'google' | 'phone';
  setAuthModalTab: (tab: 'google' | 'phone') => void;
  signInWithGoogle: () => Promise<void>;
  sendPhoneOtp: (rawPhone: string, recaptchaContainerId: string) => Promise<void>;
  verifyPhoneOtp: (code: string) => Promise<void>;
  resetPhoneFlow: () => void;
  otpSent: boolean;
  signOutUser: () => Promise<void>;
  saveUserProfile: (updates: ProfileUpdatePayload) => Promise<void>;
  saveVaultPinHash: (hash: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

async function ensureUserProfile(firebaseUser: User): Promise<UserProfile> {
  const path = `users/${firebaseUser.uid}`;
  const ref = doc(db, 'users', firebaseUser.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const rawProvider = firebaseUser.providerData[0]?.providerId;
    const authProvider: AuthProviderId = rawProvider === 'phone' ? 'phone' : 'google.com';
    const defaultName =
      firebaseUser.displayName ||
      (firebaseUser.email ? firebaseUser.email.split('@')[0] : '') ||
      (firebaseUser.phoneNumber ? `Farmer ${firebaseUser.phoneNumber.slice(-4)}` : 'Farmer');

    const newProfile: UserProfile = {
      uid: firebaseUser.uid,
      displayName: sanitizeText(defaultName, FIELD_LIMITS.displayName.max, 'Farmer'),
      email: sanitizeText(firebaseUser.email ?? '', FIELD_LIMITS.email.max, ''),
      phone: FIELD_PATTERNS.phoneOptional.test(firebaseUser.phoneNumber ?? '')
        ? sanitizeText(firebaseUser.phoneNumber ?? '', FIELD_LIMITS.phoneOptional.max, '')
        : '',
      state: 'Tamil Nadu',
      acres: 2,
      planTier: 'Free Starter',
      authProvider,
      vaultPinHash: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, newProfile);
    await logActivity(
      firebaseUser.uid,
      'ACCOUNT_CREATED',
      'Info',
      `Profile initialized via ${authProvider === 'phone' ? 'Phone OTP' : 'Google Sign-In'}.`,
    );
    return {
      ...newProfile,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'google' | 'phone'>('google');
  const [otpSent, setOtpSent] = useState(false);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  const clearRecaptcha = useCallback(() => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // Ignore teardown errors if DOM node already unmounted
      }
      recaptchaRef.current = null;
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setProfileLoading(true);
        try {
          const emailAdmin =
            nextUser.emailVerified &&
            nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
          let docAdmin = false;
          if (!emailAdmin) {
            try {
              const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
              docAdmin = adminSnap.exists();
            } catch {
              docAdmin = false;
            }
          }
          setIsAdmin(emailAdmin || docAdmin);
          const loaded = await ensureUserProfile(nextUser);
          setProfile(loaded);
        } catch (err) {
          console.error('Failed to load profile:', err);
          setProfile(null);
        } finally {
          setProfileLoading(false);
        }
      } else {
        setIsAdmin(false);
        setProfile(null);
        setProfileLoading(false);
      }
    });
    return () => {
      unsub();
      clearRecaptcha();
    };
  }, [clearRecaptcha]);

  const openAuthModal = useCallback((initialTab: 'google' | 'phone' = 'google') => {
    setAuthModalTab(initialTab);
    setOtpSent(false);
    confirmationRef.current = null;
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setOtpSent(false);
    confirmationRef.current = null;
    clearRecaptcha();
  }, [clearRecaptcha]);

  const resetPhoneFlow = useCallback(() => {
    setOtpSent(false);
    confirmationRef.current = null;
    clearRecaptcha();
  }, [clearRecaptcha]);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    if (result.user) {
      await logActivity(result.user.uid, 'AUTH_LOGIN', 'Info', 'Signed in with Google account.');
    }
    setAuthModalOpen(false);
  }, []);

  const sendPhoneOtp = useCallback(
    async (rawPhone: string, recaptchaContainerId: string) => {
      const e164 = normalizePhoneForAuth(rawPhone);
      if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
        throw new Error('Enter a valid mobile number with country code (e.g., +91 9876543210).');
      }
      clearRecaptcha();
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
        size: 'invisible',
      });
      recaptchaRef.current = verifier;
      const result = await signInWithPhoneNumber(auth, e164, verifier);
      confirmationRef.current = result;
      setOtpSent(true);
    },
    [clearRecaptcha],
  );

  const verifyPhoneOtp = useCallback(
    async (code: string) => {
      const trimmed = code.replace(/\D/g, '').trim();
      if (trimmed.length !== 6) {
        throw new Error('Enter the 6-digit OTP sent to your phone.');
      }
      if (!confirmationRef.current) {
        throw new Error('Request an OTP first before verifying.');
      }
      const cred = await confirmationRef.current.confirm(trimmed);
      if (cred.user) {
        await logActivity(cred.user.uid, 'AUTH_PHONE_LOGIN', 'Info', 'Signed in with Phone OTP.');
      }
      clearRecaptcha();
      confirmationRef.current = null;
      setOtpSent(false);
      setAuthModalOpen(false);
    },
    [clearRecaptcha],
  );

  const signOutUser = useCallback(async () => {
    clearRecaptcha();
    await signOut(auth);
  }, [clearRecaptcha]);

  const saveUserProfile = useCallback(
    async (updates: ProfileUpdatePayload) => {
      if (!user) throw new Error('You must be signed in to update your profile.');
      const cleanPhone = sanitizeText(updates.phone, FIELD_LIMITS.phoneOptional.max, '');
      if (!FIELD_PATTERNS.phoneOptional.test(cleanPhone)) {
        throw new Error('Phone number format is invalid. Use digits, spaces, or +country code.');
      }
      const payload = {
        displayName: sanitizeText(updates.displayName, FIELD_LIMITS.displayName.max, 'Farmer'),
        phone: cleanPhone,
        state: sanitizeText(updates.state, FIELD_LIMITS.state.max, 'Tamil Nadu'),
        acres: clampNumber(updates.acres, 0.1, 500, 2),
        updatedAt: serverTimestamp(),
      };
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), payload);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: payload.displayName,
                phone: payload.phone,
                state: payload.state,
                acres: payload.acres,
                updatedAt: new Date().toISOString(),
              }
            : prev,
        );
        await logActivity(user.uid, 'PROFILE_UPDATED', 'Info', 'Updated farmer profile preferences.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  const saveVaultPinHash = useCallback(
    async (hash: string) => {
      if (!user) throw new Error('Sign in to sync your Farm Vault PIN across devices.');
      if (!FIELD_PATTERNS.pinHash.test(hash)) {
        throw new Error('Invalid PIN digest format.');
      }
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          vaultPinHash: hash,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev ? { ...prev, vaultPinHash: hash, updatedAt: new Date().toISOString() } : prev,
        );
        await logActivity(
          user.uid,
          hash ? 'VAULT_PIN_SET' : 'VAULT_PIN_REMOVED',
          'Info',
          hash ? 'Enabled SHA-256 Farm Vault PIN protection.' : 'Removed Farm Vault PIN lock.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        profile,
        profileLoading,
        isAdmin,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        authModalTab,
        setAuthModalTab,
        signInWithGoogle,
        sendPhoneOtp,
        verifyPhoneOtp,
        resetPhoneFlow,
        otpSent,
        signOutUser,
        saveUserProfile,
        saveVaultPinHash,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
