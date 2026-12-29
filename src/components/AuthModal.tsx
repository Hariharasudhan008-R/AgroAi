import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import appLogo from '../assets/images/agriprofit_app_icon_1798438043763.jpg';
import { INDIAN_STATES } from '../data/agriOptions';
import { useFirebaseAuth } from '../lib/authContext';
import { FIREBASE_CONSOLE_AUTH_URL } from '../lib/firebase';
import { LiquidSelect } from './LiquidSelect';

const RECAPTCHA_CONTAINER_ID = 'agriprofit-recaptcha-container';

function formatAuthError(err: unknown): { message: string; showSetupHint: boolean } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return {
      message:
        'This sign-in method is not enabled in Firebase Console yet. Enable Email/Password or Phone under Authentication → Sign-in method.',
      showSetupHint: true,
    };
  }
  if (raw.includes('auth/email-already-in-use')) {
    return {
      message: 'An account with this email already exists. Switch to Sign In or reset your password.',
      showSetupHint: false,
    };
  }
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found')
  ) {
    return {
      message: 'Incorrect email or password. Please check your details or use Forgot Password.',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/invalid-email')) {
    return {
      message: 'Please enter a valid email address (for example, farmer@example.com).',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/weak-password')) {
    return {
      message: 'Password is too weak. Use at least 6 characters with a mix of letters and numbers.',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return {
      message: 'Sign-in window was closed before finishing. Try again when ready.',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/invalid-phone-number')) {
    return {
      message: 'Please enter a valid mobile number with country code (for example, +91 9876543210).',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/invalid-verification-code')) {
    return {
      message: 'The 6-digit OTP code does not match. Check the SMS and try again.',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/code-expired') || raw.includes('auth/session-expired')) {
    return {
      message: 'This OTP code has expired. Please tap "Resend OTP" to request a new SMS code.',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/quota-exceeded')) {
    return {
      message: 'SMS quota exceeded for this Firebase project. Try again later or use a test phone number in Firebase Console.',
      showSetupHint: true,
    };
  }
  if (raw.includes('auth/too-many-requests')) {
    return {
      message: 'Too many attempts from this device. Please wait a few minutes and try again.',
      showSetupHint: false,
    };
  }
  if (raw.includes('auth/captcha-check-failed') || raw.includes('auth/invalid-app-credential')) {
    return {
      message:
        'Phone verification requires this domain to be listed under Authorized Domains in Firebase Authentication.',
      showSetupHint: true,
    };
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return {
      message:
        'Add this app domain to Authorized Domains in Firebase Console → Authentication → Settings.',
      showSetupHint: true,
    };
  }
  if (raw.includes('auth/billing-not-enabled')) {
    return {
      message:
        'SMS OTP requires billing enabled on your Firebase project (or add a test phone number in Firebase Console). You can sign in right away with Email or Google.',
      showSetupHint: true,
    };
  }
  if (raw.includes('auth/network-request-failed')) {
    return {
      message: 'Network connection error. Please check your internet and try again.',
      showSetupHint: false,
    };
  }
  if (raw.toLowerCase().includes('recaptcha has already been rendered')) {
    return {
      message: 'Please click "Send Verification Code" again — security check has been reset.',
      showSetupHint: false,
    };
  }
  return { message: raw, showSetupHint: false };
}

function getPasswordStrength(password: string): { label: string; score: number; barColor: string } {
  if (!password) return { label: '', score: 0, barColor: 'bg-slate-300' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', score: 25, barColor: 'bg-rose-500' };
  if (score === 2) return { label: 'Fair', score: 50, barColor: 'bg-amber-500' };
  if (score === 3) return { label: 'Good', score: 75, barColor: 'bg-teal-500' };
  return { label: 'Strong', score: 100, barColor: 'bg-emerald-500' };
}

export function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    authModalMode,
    setAuthModalMode,
    authModalTab,
    setAuthModalTab,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    sendPhoneOtp,
    verifyPhoneOtp,
    resetPhoneFlow,
    otpSent,
  } = useFirebaseAuth();

  const [displayName, setDisplayName] = useState('');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [acres, setAcres] = useState('2');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [signedUpVerifyPending, setSignedUpVerifyPending] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('+91 ');
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    showSetupHint: boolean;
  } | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  if (!authModalOpen) return null;

  const isSignUp = authModalMode === 'signup';
  const strength = getPasswordStrength(password);
  const inputCls =
    'glass-sub h-11 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white dark:focus:ring-[#34D399]/50';

  function resetFeedback() {
    setErrorState(null);
    setInfoNotice(null);
  }

  function handleClose() {
    setForgotMode(false);
    setSignedUpVerifyPending(false);
    setOtpCode('');
    setResendCooldown(0);
    resetFeedback();
    closeAuthModal();
  }

  async function handleGoogleLogin() {
    resetFeedback();
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
      setPassword('');
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEmailSignUp(e: React.FormEvent) {
    e.preventDefault();
    resetFeedback();
    if (password.length < 6) {
      setErrorState({
        message: 'Password must be at least 6 characters long.',
        showSetupHint: false,
      });
      return;
    }
    if (password !== confirmPassword) {
      setErrorState({
        message: 'Passwords do not match. Please re-enter the same password.',
        showSetupHint: false,
      });
      return;
    }
    setSubmitting(true);
    try {
      await signUpWithEmail({
        displayName: displayName.trim() || email.split('@')[0] || 'Farmer',
        email,
        password,
        state: stateName,
        acres: Number(acres) || 2,
      });
      setPassword('');
      setConfirmPassword('');
      setSignedUpVerifyPending(true);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotSubmit(e: React.FormEvent) {
    e.preventDefault();
    resetFeedback();
    if (!email.trim()) {
      setErrorState({ message: 'Enter your registered email address first.', showSetupHint: false });
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setInfoNotice(`Password reset link sent to ${email.trim()}. Check your inbox and spam folder.`);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    resetFeedback();
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setInfoNotice(`Verification link resent to ${email.trim() || 'your email'}.`);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      await sendPhoneOtp(phoneNumber, RECAPTCHA_CONTAINER_ID);
      setResendCooldown(60);
      setInfoNotice(`OTP sent to ${phoneNumber.trim()}. Enter the 6-digit SMS code.`);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || submitting) return;
    resetFeedback();
    setOtpCode('');
    setSubmitting(true);
    try {
      await sendPhoneOtp(phoneNumber, RECAPTCHA_CONTAINER_ID);
      setResendCooldown(60);
      setInfoNotice(`A new OTP has been sent to ${phoneNumber.trim()}.`);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      await verifyPhoneOtp(otpCode);
      setOtpCode('');
      setResendCooldown(0);
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="glass-panel-strong my-6 w-full max-w-md overflow-hidden rounded-3xl border border-white/25 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#10241B]/10 px-6 pb-4 pt-5 dark:border-white/10">
          <div className="flex items-center gap-3">
            <img
              src={appLogo}
              alt="AgriProfit AI"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-xl border border-white/20 object-cover shadow-md"
            />
            <div>
              <h2
                id="auth-modal-title"
                className="font-display text-lg font-bold text-[#10241B] dark:text-white"
              >
                {signedUpVerifyPending
                  ? 'Verify your email'
                  : forgotMode
                    ? 'Reset your password'
                    : isSignUp
                      ? 'Create your account'
                      : 'Sign in to AgriProfit AI'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {signedUpVerifyPending
                  ? 'One quick step to activate cloud sync.'
                  : 'Sync farm plans, weather & diary privately.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close authentication dialog"
            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Post Sign-Up Email Verification Screen */}
          {signedUpVerifyPending ? (
            <div className="space-y-4 text-center">
              <div className="glass-sub mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
                <CheckCircle2 className="h-7 w-7 text-emerald-700 dark:text-[#34D399]" />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#10241B] dark:text-white">
                  Verification link sent to
                </p>
                <p className="font-mono text-xs text-emerald-700 dark:text-[#34D399]">
                  {email}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Open your inbox and click the verification link to unlock full Firestore cloud sync. You can also resend or check status anytime from Account settings.
                </p>
              </div>
              {infoNotice && (
                <div className="rounded-xl border border-emerald-300/70 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200">
                  {infoNotice}
                </div>
              )}
              {errorState && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
                  {errorState.message}
                </div>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleResendVerification()}
                  className="glass-sub h-10 flex-1 cursor-pointer rounded-xl text-xs font-semibold text-[#10241B] disabled:opacity-60 dark:text-white"
                >
                  {submitting ? 'Sending...' : 'Resend Email'}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 flex-1 cursor-pointer rounded-xl bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  Continue to App
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Sign In / Sign Up Mode Toggle */}
              {!forgotMode && (
                <div className="glass-sub grid grid-cols-2 gap-1 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalMode('signin');
                      resetFeedback();
                    }}
                    className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition ${
                      !isSignUp
                        ? 'bg-[#10241B] text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalMode('signup');
                      resetFeedback();
                    }}
                    className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition ${
                      isSignUp
                        ? 'bg-[#10241B] text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    Sign Up (New)
                  </button>
                </div>
              )}

              {/* Provider Method Tabs */}
              {!forgotMode && (
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'email', label: 'Email', icon: Mail },
                      { id: 'google', label: 'Google', icon: ShieldCheck },
                      { id: 'phone', label: 'Phone OTP', icon: Phone },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = authModalTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setAuthModalTab(item.id);
                          resetFeedback();
                        }}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                          active
                            ? 'border-emerald-700/60 bg-emerald-700/10 text-emerald-800 dark:border-[#34D399]/60 dark:bg-[#34D399]/15 dark:text-[#34D399]'
                            : 'glass-sub border-transparent text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {errorState && (
                <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
                  <p className="leading-snug">{errorState.message}</p>
                  {errorState.showSetupHint && (
                    <a
                      href={FIREBASE_CONSOLE_AUTH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
                    >
                      Open Firebase Auth Console
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              {infoNotice && (
                <div className="rounded-xl border border-emerald-300/70 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200">
                  {infoNotice}
                </div>
              )}

              {/* FORGOT PASSWORD VIEW */}
              {forgotMode ? (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Enter the email address linked to your account. Firebase will send a secure password reset link.
                  </p>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="farmer@example.com"
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(false);
                        resetFeedback();
                      }}
                      className="glass-sub h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="h-11 flex-1 cursor-pointer rounded-xl bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B]"
                    >
                      {submitting ? 'Sending...' : 'Send Reset Link'}
                    </button>
                  </div>
                </form>
              ) : authModalTab === 'email' && !isSignUp ? (
                /* EMAIL SIGN IN */
                <form onSubmit={handleEmailSignIn} className="space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="farmer@example.com"
                        className={`${inputCls} pl-10`}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#10241B] dark:text-slate-200">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(true);
                          resetFeedback();
                        }}
                        className="cursor-pointer text-[11px] font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className={`${inputCls} pl-10 pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="glass-sheen mt-1 h-11 w-full cursor-pointer rounded-xl bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
                  >
                    {submitting ? 'Signing in...' : 'Sign In'}
                  </button>
                  <p className="text-center text-xs text-slate-600 dark:text-slate-300">
                    New to AgriProfit AI?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalMode('signup');
                        resetFeedback();
                      }}
                      className="cursor-pointer font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                    >
                      Create an account
                    </button>
                  </p>
                </form>
              ) : authModalTab === 'email' && isSignUp ? (
                /* EMAIL SIGN UP */
                <form onSubmit={handleEmailSignUp} className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g., Selvam Kumar"
                        className={`${inputCls} pl-10`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                        State
                      </label>
                      <LiquidSelect
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className={inputCls}
                      >
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                            {s}
                          </option>
                        ))}
                      </LiquidSelect>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                        Land (Acres)
                      </label>
                      <input
                        type="number"
                        min={0.5}
                        max={500}
                        step={0.5}
                        value={acres}
                        onChange={(e) => setAcres(e.target.value)}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="farmer@example.com"
                        className={`${inputCls} pl-10`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                        Password
                      </label>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 6 chars"
                          className={`${inputCls} pl-9 pr-8`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-slate-400"
                        >
                          {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                        Confirm Password
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter"
                        className={inputCls}
                      />
                    </div>
                  </div>
                  {password && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">Password strength</span>
                        <span className="font-semibold text-[#10241B] dark:text-white">
                          {strength.label}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all ${strength.barColor}`}
                          style={{ width: `${strength.score}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="glass-sheen mt-1 h-11 w-full cursor-pointer rounded-xl bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
                  >
                    {submitting ? 'Creating Account...' : 'Create Free Account'}
                  </button>
                  <p className="text-center text-xs text-slate-600 dark:text-slate-300">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalMode('signin');
                        resetFeedback();
                      }}
                      className="cursor-pointer font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              ) : authModalTab === 'google' ? (
                /* GOOGLE SIGN IN / SIGN UP */
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {isSignUp
                      ? 'Create your AgriProfit AI account instantly with Google. Your farm profile is created automatically and isolated to your UID.'
                      : 'Continue securely with your Google account. Your saved plans are isolated to your account UID using Firestore security rules.'}
                  </p>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleGoogleLogin}
                    className="glass-sub glass-hover flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl text-sm font-semibold text-[#10241B] disabled:opacity-60 dark:text-white"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                    {submitting
                      ? 'Connecting...'
                      : isSignUp
                        ? 'Sign up with Google'
                        : 'Continue with Google'}
                  </button>
                </div>
              ) : !otpSent ? (
                /* PHONE OTP SEND */
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label
                      htmlFor="phone-auth-input"
                      className="mb-1.5 block text-xs font-semibold text-[#10241B] dark:text-slate-200"
                    >
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="phone-auth-input"
                        type="tel"
                        autoComplete="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+91 9876543210"
                        className={`${inputCls} pl-10 font-mono tabular-nums`}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Include country code (e.g. +91 for India). A 6-digit SMS code will be sent via Firebase Auth.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 w-full cursor-pointer rounded-xl bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
                  >
                    {submitting ? 'Sending OTP...' : 'Send Verification Code'}
                  </button>
                </form>
              ) : (
                /* PHONE OTP VERIFY */
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <label
                      htmlFor="otp-code-input"
                      className="mb-1.5 block text-xs font-semibold text-[#10241B] dark:text-slate-200"
                    >
                      6-Digit SMS OTP
                    </label>
                    <input
                      id="otp-code-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className={`${inputCls} text-center font-mono text-lg tracking-[0.35em] tabular-nums`}
                    />
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        Code sent to <span className="font-mono">{phoneNumber}</span>
                      </span>
                      <button
                        type="button"
                        disabled={resendCooldown > 0 || submitting}
                        onClick={() => void handleResendOtp()}
                        className="cursor-pointer font-semibold text-emerald-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline dark:text-[#34D399]"
                      >
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetPhoneFlow();
                        setOtpCode('');
                        setResendCooldown(0);
                        resetFeedback();
                      }}
                      className="glass-sub h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Change
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || otpCode.length !== 6}
                      className="h-11 flex-1 cursor-pointer rounded-xl bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B]"
                    >
                      {submitting ? 'Verifying...' : 'Verify & Continue'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          <div id={RECAPTCHA_CONTAINER_ID} />

          <div className="flex items-center gap-2 border-t border-[#10241B]/10 pt-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
            <span>Protected by Firebase Authentication and owner-only Firestore rules.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
