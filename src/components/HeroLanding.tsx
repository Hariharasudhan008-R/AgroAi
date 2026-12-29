import { ArrowRight, Sprout } from 'lucide-react';
import heroFarmland from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import smartIrrigation from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';

interface HeroLandingProps {
  onStartPlanning: () => void;
  onOpenAuth: (tab?: 'google' | 'phone') => void;
  signedIn: boolean;
  tagline?: string;
  announcement?: string;
  catalogCount?: number;
}

export function HeroLanding({
  onStartPlanning,
  onOpenAuth,
  signedIn,
  tagline = 'AgriProfit AI · Release 1.1.0 · Cloud edition',
  announcement,
  catalogCount = 14,
}: HeroLandingProps) {
  return (
    <section className="space-y-12 pb-12 border-b border-slate-200">
      {/* Main 2-column hero split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <p className="text-sm font-medium text-[#15803D]">{tagline}</p>
          {announcement && (
            <p className="text-sm text-[#B45309] bg-amber-50 border border-amber-200/80 rounded-lg px-3.5 py-2.5">
              {announcement}
            </p>
          )}
          <h1
            className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]"
            style={{ textWrap: 'balance' }}
          >
            Know your farm profit before you plant.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Model crop and agri-business returns in Indian rupees, compare investment risk side by side, and save every plan securely to your private Firebase account with Google or phone login.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartPlanning}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Open profit simulator
              <ArrowRight className="w-4 h-4" />
            </button>
            {!signedIn && (
              <button
                type="button"
                onClick={() => onOpenAuth('google')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Sign in with Google or Phone
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden bg-emerald-950 border border-slate-200">
            <img
              src={heroFarmland}
              alt="Aerial view of sunlit green turmeric and mixed organic farmland plots in Tamil Nadu"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-6">
              <p className="text-xs font-medium text-amber-200">
                Sample model · Tamil Nadu · Loamy soil · 2 acres
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-4 mt-1">
                <p className="text-lg font-bold text-white">Turmeric (High-Curcumin)</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-emerald-300">
                  ₹2,06,900 est. net profit
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
        <div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">{catalogCount}</p>
          <p className="text-sm text-slate-600 mt-1">Crop and agri-venture profit models</p>
        </div>
        <div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">8 States</p>
          <p className="text-sm text-slate-600 mt-1">Regional soil and water suitability scoring</p>
        </div>
        <div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">2 Auth</p>
          <p className="text-sm text-slate-600 mt-1">Google Sign-In and Phone OTP verification</p>
        </div>
        <div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">SHA-256</p>
          <p className="text-sm text-slate-600 mt-1">Cloud-synced Farm Vault figure lock</p>
        </div>
      </div>

      {/* Secondary editorial split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-4">
        <div className="lg:col-span-5 rounded-xl overflow-hidden bg-emerald-950 border border-slate-200 min-h-[240px]">
          <img
            src={smartIrrigation}
            alt="Precision drip irrigation running through green vegetable and moringa rows at dawn"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Built for private, reliable farm financial planning
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-900">01. Simulate inputs</p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Adjust state, soil, water source, acreage, and budget in ₹ INR to compare four ranked options immediately.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-900">02. Save privately</p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every farm plan, booking, and log is stored in Firestore under your own verified user account.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-900">03. Track and export</p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Move plans from Planned to Harvested, protect figures with a PIN lock, and download CSV or JSON backups.
              </p>
            </div>
          </div>
          {!signedIn && (
            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
              <button
                type="button"
                onClick={() => onOpenAuth('phone')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#14532D] hover:underline underline-offset-4"
              >
                <Sprout className="w-4 h-4" />
                Sign in with your mobile number
              </button>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-500">Free starter tier included</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
