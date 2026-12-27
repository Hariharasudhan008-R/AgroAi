import { useState } from 'react';
import { ExternalLink, Phone, ShieldCheck, X } from 'lucide-react';
import { useFirebaseAuth } from '../lib/authContext';
import { FIREBASE_CONSOLE_AUTH_URL } from '../lib/firebase';

const RECAPTCHA_CONTAINER_ID = 'agriprofit-recaptcha-container';

function formatAuthError(err: unknown): { message: string; showPhoneSetupHint: boolean } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return {
      message: 'Phone Sign-In is not enabled in Firebase Console yet. Enable the Phone provider under Authentication → Sign-in method.',
      showPhoneSetupHint: true,
    };
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return { message: 'Sign-in window was closed before finishing. Try again when ready.', showPhoneSetupHint: false };
  }
  if (raw.includes('auth/invalid-phone-number')) {
    return { message: 'Please enter a valid mobile number with country code (for example, +91 9876543210).', showPhoneSetupHint: false };
  }
  if (raw.includes('auth/invalid-verification-code')) {
    return { message: 'The 6-digit OTP code does not match. Check the SMS and try again.', showPhoneSetupHint: false };
  }
  if (raw.includes('auth/too-many-requests')) {
    return { message: 'Too many OTP attempts from this device. Please wait a few minutes and try again.', showPhoneSetupHint: false };
  }
  if (raw.includes('auth/captcha-check-failed') || raw.includes('auth/invalid-app-credential')) {
    return {
      message: 'Phone verification requires this domain to be listed under Authorized Domains in Firebase Authentication.',
      showPhoneSetupHint: true,
    };
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return {
      message: 'Add this app domain to Authorized Domains in Firebase Console → Authentication → Settings.',
      showPhoneSetupHint: true,
    };
  }
  return { message: raw, showPhoneSetupHint: false };
}

export function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    authModalTab,
    setAuthModalTab,
    signInWithGoogle,
    sendPhoneOtp,
    verifyPhoneOtp,
    resetPhoneFlow,
    otpSent,
  } = useFirebaseAuth();

  const [phoneNumber, setPhoneNumber] = useState('+91 ');
  const [otpCode, setOtpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{ message: string; showPhoneSetupHint: boolean } | null>(null);

  if (!authModalOpen) return null;

  async function handleGoogleLogin() {
    setErrorState(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setErrorState(null);
    setSubmitting(true);
    try {
      await sendPhoneOtp(phoneNumber, RECAPTCHA_CONTAINER_ID);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setErrorState(null);
    setSubmitting(true);
    try {
      await verifyPhoneOtp(otpCode);
      setOtpCode('');
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-slate-100">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-slate-900">
              Sign in to AgriProfit AI
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Sync farm plans, profit projections, and inquiries privately in the cloud.
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign-in dialog"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Interactive method selector */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setAuthModalTab('google');
                setErrorState(null);
              }}
              className={`py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                authModalTab === 'google'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Google Account
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthModalTab('phone');
                setErrorState(null);
              }}
              className={`py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                authModalTab === 'phone'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phone OTP
            </button>
          </div>

          {errorState && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 space-y-2">
              <p className="leading-snug">{errorState.message}</p>
              {errorState.showPhoneSetupHint && (
                <a
                  href={FIREBASE_CONSOLE_AUTH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-red-900 underline underline-offset-2"
                >
                  Open Firebase Auth Console
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {authModalTab === 'google' ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Continue securely with your Google account. Your saved plans are isolated to your account UID using Firestore security rules.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleLogin}
                className="w-full h-11 flex items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm transition-colors disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                {submitting ? 'Signing in...' : 'Continue with Google'}
              </button>
            </div>
          ) : !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label htmlFor="phone-auth-input" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="phone-auth-input"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  Include country code (e.g. +91 for India). A 6-digit SMS code will be sent via Firebase Auth.
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {submitting ? 'Sending OTP...' : 'Send Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label htmlFor="otp-code-input" className="block text-sm font-medium text-slate-800 mb-1.5">
                  6-Digit SMS OTP
                </label>
                <input
                  id="otp-code-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full h-11 px-4 rounded-lg border border-slate-300 bg-white text-center text-lg tracking-[0.35em] font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
                />
                <p className="text-xs text-slate-500 mt-1.5">
                  Code sent to <span className="font-mono text-slate-700">{phoneNumber}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetPhoneFlow();
                    setOtpCode('');
                    setErrorState(null);
                  }}
                  className="h-11 px-4 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
                >
                  Change Number
                </button>
                <button
                  type="submit"
                  disabled={submitting || otpCode.length !== 6}
                  className="flex-1 h-11 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Verifying...' : 'Verify & Sign In'}
                </button>
              </div>
            </form>
          )}

          {/* Invisible reCAPTCHA mount target for Firebase Phone Auth */}
          <div id={RECAPTCHA_CONTAINER_ID} />

          <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>Protected by Firebase Authentication and owner-only Firestore rules.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
