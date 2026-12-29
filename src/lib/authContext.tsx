import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  PhoneAuthProvider,
  reauthenticateWithCredential,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    recaptchaWidgetId?: number;
    confirmationResult?: ConfirmationResult;
    grecaptcha?: {
      reset: (widgetId?: number) => void;
      getResponse: (widgetId?: number) => string;
    };
  }
}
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

export type AuthModalMode = 'signin' | 'signup';
export type AuthModalTab = 'email' | 'google' | 'phone';

interface EmailSignUpPayload {
  displayName: string;
  email: string;
  password: string;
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
  needsEmailVerification: boolean;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  setAuthModalMode: (mode: AuthModalMode) => void;
  openAuthModal: (initialTab?: AuthModalTab, mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  authModalTab: AuthModalTab;
  setAuthModalTab: (tab: AuthModalTab) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (payload: EmailSignUpPayload) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  sendPhoneOtp: (rawPhone: string, recaptchaContainerId: string) => Promise<void>;
  verifyPhoneOtp: (code: string) => Promise<void>;
  resetPhoneFlow: () => void;
  otpSent: boolean;
  signOutUser: () => Promise<void>;
  saveUserProfile: (updates: ProfileUpdatePayload) => Promise<void>;
  saveVaultPinHash: (hash: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

async function ensureUserProfile(
  firebaseUser: User,
  overrides?: { displayName?: string; state?: string; acres?: number },
): Promise<UserProfile> {
  const path = `users/${firebaseUser.uid}`;
  const ref = doc(db, 'users', firebaseUser.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const rawProvider = firebaseUser.providerData[0]?.providerId;
    const authProvider: AuthProviderId =
      rawProvider === 'phone' ? 'phone' : rawProvider === 'password' ? 'password' : 'google.com';
    const defaultName =
      overrides?.displayName ||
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
      state: sanitizeText(overrides?.state ?? 'Maharashtra', FIELD_LIMITS.state.max, 'Maharashtra'),
      acres: clampNumber(overrides?.acres ?? 2, 0.1, 500, 2),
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
      `Profile initialized via ${
        authProvider === 'phone'
          ? 'Phone OTP'
          : authProvider === 'password'
            ? 'Email & Password'
            : 'Google Sign-In'
      }.`,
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
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signin');
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('email');
  const [otpSent, setOtpSent] = useState(false);

  const pendingProfileDraftRef = useRef<{ displayName: string; state: string; acres: number } | null>(
    null,
  );
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaHostIdRef = useRef<string | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  const clearRecaptcha = useCallback(() => {
    if (window.recaptchaWidgetId !== undefined && window.grecaptcha?.reset) {
      try {
        window.grecaptcha.reset(window.recaptchaWidgetId);
      } catch {
        // Ignore reset errors if widget already disposed
      }
      window.recaptchaWidgetId = undefined;
    }
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // Ignore teardown errors if DOM node already unmounted
      }
      recaptchaRef.current = null;
    }
    window.recaptchaVerifier = undefined;
    if (recaptchaHostIdRef.current) {
      const host = document.getElementById(recaptchaHostIdRef.current);
      if (host) {
        host.replaceChildren();
      }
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
          const isSingleAdmin =
            nextUser.emailVerified &&
            nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
          setIsAdmin(isSingleAdmin);
          const verifiedIdentity = nextUser.emailVerified || Boolean(nextUser.phoneNumber);
          if (verifiedIdentity) {
            const loaded = await ensureUserProfile(
              nextUser,
              pendingProfileDraftRef.current ?? undefined,
            );
            pendingProfileDraftRef.current = null;
            setProfile(loaded);
          } else {
            // Email/Password account not yet verified: keep a lightweight in-memory preview
            // until the user clicks the verification link required by Firestore security rules.
            setProfile({
              uid: nextUser.uid,
              displayName:
                pendingProfileDraftRef.current?.displayName ||
                nextUser.displayName ||
                nextUser.email?.split('@')[0] ||
                'Farmer',
              email: nextUser.email ?? '',
              phone: nextUser.phoneNumber ?? '',
              state: pendingProfileDraftRef.current?.state ?? 'Maharashtra',
              acres: pendingProfileDraftRef.current?.acres ?? 2,
              planTier: 'Free Starter',
              authProvider: 'password',
              vaultPinHash: '',
            });
          }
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

  const openAuthModal = useCallback(
    (initialTab: AuthModalTab = 'email', mode: AuthModalMode = 'signin') => {
      setAuthModalMode(mode);
      setAuthModalTab(initialTab);
      setOtpSent(false);
      confirmationRef.current = null;
      window.confirmationResult = undefined;
      setAuthModalOpen(true);
    },
    [],
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setOtpSent(false);
    confirmationRef.current = null;
    window.confirmationResult = undefined;
    clearRecaptcha();
  }, [clearRecaptcha]);

  const resetPhoneFlow = useCallback(() => {
    setOtpSent(false);
    confirmationRef.current = null;
    window.confirmationResult = undefined;
    clearRecaptcha();
  }, [clearRecaptcha]);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    if (result.user) {
      await logActivity(result.user.uid, 'AUTH_LOGIN', 'Info', 'Signed in with Google account.');
    }
    setAuthModalOpen(false);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const cleanEmail = email.trim();
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    if (cred.user && cred.user.emailVerified) {
      await logActivity(cred.user.uid, 'AUTH_EMAIL_LOGIN', 'Info', 'Signed in with Email & Password.');
    }
    setAuthModalOpen(false);
  }, []);

  const signUpWithEmail = useCallback(async (payload: EmailSignUpPayload) => {
    const cleanEmail = payload.email.trim();
    const cleanName = sanitizeText(payload.displayName, FIELD_LIMITS.displayName.max, 'Farmer');
    const cleanState = sanitizeText(payload.state, FIELD_LIMITS.state.max, 'Maharashtra');
    const cleanAcres = clampNumber(payload.acres, 0.1, 500, 2);

    pendingProfileDraftRef.current = {
      displayName: cleanName,
      state: cleanState,
      acres: cleanAcres,
    };

    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, payload.password);
    await updateProfile(cred.user, { displayName: cleanName });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email can be resent manually from Account view if rate-limited
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Sign in first to resend verification.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshAuthUser = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const refreshed = auth.currentUser;
    const isVerified = refreshed.emailVerified || Boolean(refreshed.phoneNumber);
    setUser(refreshed);
    const isSingleAdmin =
      refreshed.emailVerified &&
      refreshed.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
    setIsAdmin(isSingleAdmin);
    if (isVerified) {
      const loaded = await ensureUserProfile(refreshed, pendingProfileDraftRef.current ?? undefined);
      pendingProfileDraftRef.current = null;
      setProfile(loaded);
    }
    return isVerified;
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('Password change is only available for email/password accounts.');
    }
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
    if (auth.currentUser.emailVerified) {
      await logActivity(auth.currentUser.uid, 'PASSWORD_CHANGED', 'Info', 'Account password updated.');
    }
  }, []);

  const sendPhoneOtp = useCallback(
    async (rawPhone: string, recaptchaContainerId: string) => {
      const e164 = normalizePhoneForAuth(rawPhone);
      if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
        throw new Error('Enter a valid mobile number with country code (e.g., +91 9876543210).');
      }
      recaptchaHostIdRef.current = recaptchaContainerId;
      clearRecaptcha();

      const host = document.getElementById(recaptchaContainerId);
      if (!host) {
        throw new Error('Security check container is missing. Close and reopen the sign-in dialog.');
      }

      // Always render reCAPTCHA inside a brand-new detached child element so retries
      // never hit "reCAPTCHA has already been rendered in this element".
      const mountNode = document.createElement('div');
      host.replaceChildren(mountNode);

      const verifier = new RecaptchaVerifier(auth, mountNode, {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved, allow signInWithPhoneNumber
        },
        'expired-callback': () => {
          if (recaptchaRef.current !== verifier) return;
          if (window.recaptchaWidgetId !== undefined && window.grecaptcha?.reset) {
            try {
              window.grecaptcha.reset(window.recaptchaWidgetId);
            } catch {
              // Ignore reset errors
            }
          }
        },
      });
      recaptchaRef.current = verifier;
      window.recaptchaVerifier = verifier;

      try {
        const widgetId = await verifier.render();
        window.recaptchaWidgetId = widgetId;
        const result = await signInWithPhoneNumber(auth, e164, verifier);
        confirmationRef.current = result;
        window.confirmationResult = result;
        setOtpSent(true);
      } catch (err) {
        if (window.recaptchaWidgetId !== undefined && window.grecaptcha?.reset) {
          try {
            window.grecaptcha.reset(window.recaptchaWidgetId);
          } catch {
            // Ignore reset errors
          }
        }
        clearRecaptcha();
        throw err;
      }
    },
    [clearRecaptcha],
  );

  const verifyPhoneOtp = useCallback(
    async (code: string) => {
      const trimmed = code.replace(/\D/g, '').trim();
      if (trimmed.length !== 6) {
        throw new Error('Enter the 6-digit OTP sent to your phone.');
      }
      const activeConfirmation = confirmationRef.current ?? window.confirmationResult;
      if (!activeConfirmation) {
        throw new Error('Request an OTP first before verifying.');
      }
      let userCred;
      try {
        userCred = await activeConfirmation.confirm(trimmed);
      } catch (confirmErr) {
        if (activeConfirmation.verificationId) {
          const phoneCredential = PhoneAuthProvider.credential(
            activeConfirmation.verificationId,
            trimmed,
          );
          userCred = await signInWithCredential(auth, phoneCredential);
        } else {
          throw confirmErr;
        }
      }
      if (userCred.user) {
        await logActivity(userCred.user.uid, 'AUTH_PHONE_LOGIN', 'Info', 'Signed in with Phone OTP.');
      }
      clearRecaptcha();
      confirmationRef.current = null;
      window.confirmationResult = undefined;
      setOtpSent(false);
      setAuthModalOpen(false);
    },
    [clearRecaptcha],
  );

  const signOutUser = useCallback(async () => {
    confirmationRef.current = null;
    window.confirmationResult = undefined;
    setOtpSent(false);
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
        state: sanitizeText(updates.state, FIELD_LIMITS.state.max, 'Maharashtra'),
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

  const needsEmailVerification = Boolean(user && !user.emailVerified && !user.phoneNumber);

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        profile,
        profileLoading,
        isAdmin,
        needsEmailVerification,
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        authModalTab,
        setAuthModalTab,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshAuthUser,
        changePassword,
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
