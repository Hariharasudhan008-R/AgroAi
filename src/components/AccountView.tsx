import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  MailWarning,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import appLogo from '../assets/images/agriprofit_app_icon_1798438043763.jpg';
import { INDIAN_STATES, sha256Hex } from '../data/agriOptions';
import { useFirebaseAuth } from '../lib/authContext';
import { FIREBASE_CONSOLE_AUTH_URL } from '../lib/firebase';
import { useI18n } from '../lib/i18n';
import type { AppSettings, InquiryType } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface AccountViewProps {
  settings: AppSettings;
  onSubmitInquiry: (input: {
    type: InquiryType;
    name: string;
    phone: string;
    location: string;
    details: string;
  }) => Promise<void>;
  onToast: (msg: string) => void;
  workspace?: 'farms' | 'value_added';
}

export function AccountView({ settings, onSubmitInquiry, onToast, workspace = 'farms' }: AccountViewProps) {
  const isVa = workspace === 'value_added';
  const { t } = useI18n();
  const {
    user,
    profile,
    needsEmailVerification,
    openAuthModal,
    signOutUser,
    saveUserProfile,
    saveVaultPinHash,
    resendVerificationEmail,
    refreshAuthUser,
    changePassword,
  } = useFirebaseAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [state, setState] = useState(profile?.state ?? 'Tamil Nadu');
  const [acres, setAcres] = useState(profile?.acres ?? 2);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pinInput, setPinInput] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const [verifyingBusy, setVerifyingBusy] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  const [inquiryForm, setInquiryForm] = useState({
    type: 'Demo Booking' as InquiryType,
    name: profile?.displayName ?? '',
    phone: profile?.phone ?? '',
    location: profile?.state ?? 'Tamil Nadu',
    details: '',
  });
  const [sendingInquiry, setSendingInquiry] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhone(profile.phone);
      setState(profile.state);
      setAcres(profile.acres);
      setInquiryForm((prev) => ({
        ...prev,
        name: prev.name || profile.displayName,
        phone: prev.phone || profile.phone,
        location: prev.location || profile.state,
      }));
    }
  }, [profile]);

  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/45 dark:text-white dark:focus:ring-[#34D399]/50';

  if (!user) {
    return (
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel space-y-5 rounded-2xl p-8 lg:col-span-7">
          <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white">
            {isVa
              ? 'Sign in to your Value-Added Business Account'
              : 'Sign in or create your farmer account'}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Use Email &amp; Password, your Google account, or Phone OTP to sync farm plans, Vault PIN lock, and consultation bookings securely in Firebase Firestore.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => openAuthModal('email', 'signup')}
              className="glass-sheen inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
            >
              <UserPlus className="h-4 w-4" />
              {t.signUp} (Create Account)
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('email', 'signin')}
              className="glass-ai-btn glass-sheen cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              {t.signIn} with Email
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('google', 'signin')}
              className="glass-sub glass-hover cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-[#10241B] dark:text-white"
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('phone', 'signin')}
              className="glass-sub glass-hover cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-[#10241B] dark:text-white"
            >
              Phone OTP
            </button>
          </div>
        </div>

        <div className="glass-panel space-y-3 rounded-2xl p-8 lg:col-span-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#13261B] dark:text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
            Phone OTP Setup Note
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Google Sign-In is ready immediately. To activate SMS Phone OTP for your deployed site, enable the <strong>Phone</strong> provider and add your Netlify domain under Authorized Domains in Firebase Authentication.
          </p>
          <a
            href={FIREBASE_CONSOLE_AUTH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-[#34D399]"
          >
            Open Firebase Auth Console
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    );
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await saveUserProfile({ displayName, phone, state, acres });
      onToast('Farmer profile updated in Firestore.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSetPin(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = pinInput.replace(/\D/g, '');
    if (cleaned.length < 4 || cleaned.length > 6) {
      onToast('PIN must be 4 to 6 digits.');
      return;
    }
    setSavingPin(true);
    try {
      const hash = await sha256Hex(cleaned);
      await saveVaultPinHash(hash);
      setPinInput('');
      onToast('Farm Vault PIN saved to your cloud profile.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save PIN.');
    } finally {
      setSavingPin(false);
    }
  }

  const CONSULTATION_DISABLED = true;

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (CONSULTATION_DISABLED) {
      onToast('Consultation booking is temporarily disabled.');
      return;
    }
    setSendingInquiry(true);
    try {
      await onSubmitInquiry(inquiryForm);
      setInquiryForm((prev) => ({ ...prev, details: '' }));
      onToast('Request saved to Firestore.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSendingInquiry(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPwd.length < 6) {
      onToast('New password must be at least 6 characters.');
      return;
    }
    if (newPwd !== confirmNewPwd) {
      onToast('New passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      await changePassword(currentPwd, newPwd);
      setCurrentPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
      onToast('Account password updated securely.');
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message.includes('invalid-credential') || err.message.includes('wrong-password')
            ? 'Current password is incorrect.'
            : err.message
          : 'Could not update password.',
      );
    } finally {
      setSavingPwd(false);
    }
  }

  const isPasswordUser = user.providerData.some((p) => p.providerId === 'password');

  return (
    <section className="space-y-6">
      {needsEmailVerification && (
        <div className="glass-panel flex flex-col justify-between gap-3 rounded-2xl border-amber-400/60 bg-amber-50/75 p-4 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <MailWarning className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
            <div className="text-xs">
              <p className="font-bold">Verify your email address to enable cloud sync</p>
              <p className="mt-0.5 opacity-85">
                We sent a verification link to <span className="font-mono">{user.email}</span>. Click it, then tap Refresh.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              disabled={verifyingBusy}
              onClick={async () => {
                setVerifyingBusy(true);
                try {
                  await resendVerificationEmail();
                  onToast('Verification email resent.');
                } catch (err) {
                  onToast(err instanceof Error ? err.message : 'Could not resend email.');
                } finally {
                  setVerifyingBusy(false);
                }
              }}
              className="glass-sub cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-60"
            >
              Resend Email
            </button>
            <button
              type="button"
              disabled={verifyingBusy}
              onClick={async () => {
                setVerifyingBusy(true);
                try {
                  const verified = await refreshAuthUser();
                  onToast(
                    verified
                      ? 'Email verified! Cloud sync is now active.'
                      : 'Still unverified — please click the link in your email first.',
                  );
                } finally {
                  setVerifyingBusy(false);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${verifyingBusy ? 'animate-spin' : ''}`} />
              Refresh Status
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4">
          <img
            src={appLogo}
            alt="AgriProfit AI profile icon"
            referrerPolicy="no-referrer"
            className="h-16 w-16 shrink-0 rounded-2xl border border-white/30 bg-white object-cover shadow-lg"
          />
          <div>
          <p className={`font-mono text-xs uppercase tracking-wider ${isVa ? 'text-amber-700 dark:text-amber-300' : 'text-slate-500 dark:text-slate-400'}`}>
            {isVa ? 'Agri Value Added' : 'Agri Farms'} · {t.accountTitle}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#13261B] dark:text-white md:text-3xl">
            {profile?.displayName ?? (isVa ? 'Food Processor Account' : 'Farmer Account')}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-sm text-slate-600 dark:text-slate-400">
            <span>{profile?.email || profile?.phone || user.uid}</span>
            {!needsEmailVerification && (
              <span className="glass-sub inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-[#34D399]">
                <CheckCircle2 className="h-3 w-3" />
                Verified
              </span>
            )}
          </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void signOutUser()}
          className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-lg border border-[#DDE3D8] bg-white px-4 py-2 text-sm font-semibold text-[#13261B] transition hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#131F19] dark:text-white dark:hover:bg-[#192921] sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          {t.signOut}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveProfile}
          className="glass-panel space-y-5 rounded-2xl p-6 lg:col-span-7"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
              Profile Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Stored privately under your user UID.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Display Name
              </label>
              <input
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Mobile Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary State
              </label>
              <LiquidSelect
                value={state}
                onChange={(e) => setState(e.target.value)}
                className={inputCls}
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </LiquidSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Total Land (Acres)
              </label>
              <input
                type="number"
                min={0.1}
                max={500}
                step={0.5}
                value={acres}
                onChange={(e) => setAcres(Number(e.target.value))}
                className={`${inputCls} font-mono tabular-nums`}
              />
            </div>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#0C1410] dark:hover:bg-[#5ce0b0]"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <div className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-[#E8A838]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
                Farm Vault PIN Lock
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {profile?.vaultPinHash
                  ? 'PIN protection is enabled (stored as SHA-256 digest).'
                  : 'Set a 4–6 digit PIN to hide INR profit figures on shared devices.'}
              </p>
            </div>
          </div>
          <form onSubmit={handleSetPin} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 4–6 digit PIN"
              className={`${inputCls} font-mono tracking-widest`}
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingPin}
                className="h-10 flex-1 cursor-pointer rounded-lg bg-[#13261B] text-xs font-semibold text-white transition hover:bg-[#1c3828] disabled:opacity-60 dark:bg-[#E8A838] dark:text-[#0C1410] dark:hover:bg-[#f0b74d]"
              >
                {profile?.vaultPinHash ? 'Update PIN' : 'Enable PIN Lock'}
              </button>
              {profile?.vaultPinHash && (
                <button
                  type="button"
                  onClick={async () => {
                    await saveVaultPinHash('');
                    onToast('Farm Vault PIN removed.');
                  }}
                  className="h-10 cursor-pointer rounded-lg border border-[#DDE3D8] px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#24382E] dark:text-slate-200 dark:hover:bg-[#192921]"
                >
                  Remove
                </button>
              )}
            </div>
          </form>

          {(settings.contactPhone || settings.supportEmail) && (
            <div className="space-y-1 border-t border-[#DDE3D8] pt-4 text-xs text-slate-500 dark:border-[#24382E] dark:text-slate-400">
              <p className="font-semibold text-[#13261B] dark:text-slate-200">Support Contact</p>
              {settings.supportEmail && <p>{settings.supportEmail}</p>}
              {settings.contactPhone && <p className="font-mono">{settings.contactPhone}</p>}
            </div>
          )}
        </div>

        {isPasswordUser && (
          <form
            onSubmit={handleChangePassword}
            className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-12"
          >
            <div className="flex items-start gap-3">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  Change Password
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Keep your account protected by updating your password periodically.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="password"
                required
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="Current password"
                className={inputCls}
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="New password (min 6 chars)"
                className={inputCls}
              />
              <input
                type="password"
                required
                minLength={6}
                value={confirmNewPwd}
                onChange={(e) => setConfirmNewPwd(e.target.value)}
                placeholder="Confirm new password"
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              disabled={savingPwd}
              className="glass-ai-btn glass-sheen cursor-pointer rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
            >
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <form
          onSubmit={handleInquirySubmit}
          aria-disabled={CONSULTATION_DISABLED}
          className="glass-panel min-w-0 max-w-full space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-12"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
                  Book Consultation or Send Message
                </h2>
                {CONSULTATION_DISABLED && (
                  <span className="glass-sub inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                    Temporarily Disabled
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {CONSULTATION_DISABLED
                  ? 'This consultation request form is temporarily paused. Please use Support & Alerts or Ask AI for instant assistance.'
                  : 'Saved directly to Firestore so you and the AgriProfit admin team can track status.'}
              </p>
            </div>
          </div>
          <fieldset
            disabled={CONSULTATION_DISABLED}
            className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${
              CONSULTATION_DISABLED ? 'pointer-events-none select-none opacity-50' : ''
            }`}
          >
            <div className="min-w-0">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Request Type
              </label>
              <LiquidSelect
                value={inquiryForm.type}
                onChange={(e) =>
                  setInquiryForm({ ...inquiryForm, type: e.target.value as InquiryType })
                }
                className={inputCls}
              >
                <option value="Demo Booking">Demo Booking</option>
                <option value="Contact Message">Contact Message</option>
              </LiquidSelect>
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Your Name
              </label>
              <input
                required
                value={inquiryForm.name}
                onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Callback Phone
              </label>
              <input
                required
                value={inquiryForm.phone}
                onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                placeholder="+91 9876543210"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                District / State
              </label>
              <input
                required
                value={inquiryForm.location}
                onChange={(e) => setInquiryForm({ ...inquiryForm, location: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="min-w-0 sm:col-span-2 lg:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Details or Preferred Time
              </label>
              <textarea
                required
                rows={2}
                maxLength={500}
                value={inquiryForm.details}
                onChange={(e) => setInquiryForm({ ...inquiryForm, details: e.target.value })}
                placeholder="Tell us about your land size, crop interest, or preferred callback time."
                className="w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 py-2 text-sm text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              />
            </div>
          </fieldset>
          <button
            type="submit"
            disabled={CONSULTATION_DISABLED || sendingInquiry}
            className="cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#34D399] dark:text-[#0C1410] dark:hover:bg-[#5ce0b0]"
          >
            {CONSULTATION_DISABLED
              ? 'Temporarily Disabled'
              : sendingInquiry
                ? 'Submitting...'
                : 'Submit Request'}
          </button>
        </form>
      </div>
    </section>
  );
}
