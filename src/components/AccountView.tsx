import { useEffect, useState } from 'react';
import { ExternalLink, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { INDIAN_STATES, sha256Hex } from '../data/agriOptions';
import { useFirebaseAuth } from '../lib/authContext';
import { FIREBASE_CONSOLE_AUTH_URL } from '../lib/firebase';
import type { AppSettings, InquiryType } from '../types';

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
}

export function AccountView({ settings, onSubmitInquiry, onToast }: AccountViewProps) {
  const { user, profile, isAdmin, openAuthModal, signOutUser, saveUserProfile, saveVaultPinHash } =
    useFirebaseAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [state, setState] = useState(profile?.state ?? 'Tamil Nadu');
  const [acres, setAcres] = useState(profile?.acres ?? 2);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pinInput, setPinInput] = useState('');
  const [savingPin, setSavingPin] = useState(false);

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

  if (!user) {
    return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Sign in to manage your farm account</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Use your Google account or mobile number OTP to sync your farm profile, Farm Vault PIN, and consultation bookings safely in Firebase Firestore.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('google')}
              className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('phone')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors"
            >
              Sign in with Phone OTP
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-8 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            Phone OTP Setup Note
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Google Sign-In is ready immediately. To activate SMS Phone OTP for your deployed site, enable the <strong>Phone</strong> provider and add your Netlify domain under Authorized Domains in Firebase Authentication.
          </p>
          <a
            href={FIREBASE_CONSOLE_AUTH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline underline-offset-2"
          >
            Open Firebase Auth Console
            <ExternalLink className="w-3.5 h-3.5" />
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

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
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

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Account · {profile?.planTier ?? 'Free Starter'}
            {isAdmin ? ' · Administrator' : ''}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {profile?.displayName ?? 'Farmer Account'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 font-mono">
            {profile?.email || profile?.phone || user.uid}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void signOutUser()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile editor */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900">Profile Details</h3>
            <p className="text-xs text-slate-500 mt-0.5">Stored privately under your user UID.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Display Name</label>
              <input
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm focus:outline-none focus:border-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary State</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#14532D]"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Total Land (Acres)</label>
              <input
                type="number"
                min={0.1}
                max={500}
                step={0.5}
                value={acres}
                onChange={(e) => setAcres(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono tabular-nums text-sm focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        {/* Farm Vault PIN */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#14532D] mt-0.5 shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">Farm Vault PIN Lock</h3>
              <p className="text-xs text-slate-500 mt-0.5">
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
              className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono tracking-widest text-sm focus:outline-none focus:border-[#14532D]"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingPin}
                className="flex-1 h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-60 transition-colors"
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
                  className="h-10 px-3.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Remove
                </button>
              )}
            </div>
          </form>

          {settings.contactPhone || settings.supportEmail ? (
            <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Support Contact</p>
              {settings.supportEmail && <p>{settings.supportEmail}</p>}
              {settings.contactPhone && <p className="font-mono">{settings.contactPhone}</p>}
            </div>
          ) : null}
        </div>

        {/* Demo Booking / Inquiry Form */}
        <form
          onSubmit={handleInquirySubmit}
          className="lg:col-span-12 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900">Book Consultation or Send Message</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Saved directly to Firestore so you and the AgriProfit admin team can track status.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Request Type</label>
              <select
                value={inquiryForm.type}
                onChange={(e) => setInquiryForm({ ...inquiryForm, type: e.target.value as InquiryType })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Demo Booking">Demo Booking</option>
                <option value="Contact Message">Contact Message</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
              <input
                required
                value={inquiryForm.name}
                onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Callback Phone</label>
              <input
                required
                value={inquiryForm.phone}
                onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                placeholder="+91 9876543210"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">District / State</label>
              <input
                required
                value={inquiryForm.location}
                onChange={(e) => setInquiryForm({ ...inquiryForm, location: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Details or Preferred Time</label>
              <textarea
                required
                rows={2}
                maxLength={500}
                value={inquiryForm.details}
                onChange={(e) => setInquiryForm({ ...inquiryForm, details: e.target.value })}
                placeholder="Tell us about your land size, crop interest, or preferred callback time."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={sendingInquiry}
            className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
          >
            {sendingInquiry ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>
    </section>
  );
}
