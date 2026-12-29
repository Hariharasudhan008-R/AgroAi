import { useState } from 'react';
import { FileText, Scale, ShieldCheck, X } from 'lucide-react';

const MIT_LICENSE_TEXT = `MIT License

Copyright (c) 2026 AgriProfit AI (AGRO AI)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

const TERMS_SECTIONS: { title: string; body: string }[] = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing or using AgriProfit AI (AGRO AI), you agree to comply with these Terms & Conditions and the accompanying MIT License.',
  },
  {
    title: '2. Agricultural Estimates & Advisory Notice',
    body: 'Crop profit projections, ROI simulations, fertilizer ratios, weather summaries, market prices, and AI voice/text responses are provided for planning and educational purposes only. Actual yields and profits vary based on local soil, weather, input quality, pest pressure, and market rates. Always verify critical farming or loan decisions with your local Krishi Vigyan Kendra (KVK) or certified agronomist.',
  },
  {
    title: '3. User Accounts & Data Privacy',
    body: 'Saved farm plans, diary entries, and account profiles are linked to your verified login account. You are responsible for keeping your device and Vault PIN secure. Do not store sensitive financial passwords or government ID numbers in free-text note fields.',
  },
  {
    title: '4. Third-Party Media & External Sources',
    body: 'Embedded demo farming videos, live market feeds, weather forecasts, and news links originate from public third-party sources (such as YouTube, DD Kisan, TNAU, DD Malayalam, and government agri portals). All third-party trademarks and content remain the property of their respective owners.',
  },
  {
    title: '5. AI Voice Dubbing & Multilingual Translation',
    body: 'Translations and AI voice dubbing across 23 Indian languages are generated automatically to improve accessibility. Minor phrasing differences may occur; rely on original technical labels where exact measurements or chemical dosages are required.',
  },
  {
    title: '6. Open Source Licensing & Limitation of Liability',
    body: 'This application is distributed under the MIT License "as is," without warranty of any kind. The creators and contributors are not liable for any crop loss, financial loss, service interruption, or indirect damages arising from use of the app.',
  },
  {
    title: '7. Updates to These Terms',
    body: 'These Terms & Conditions may be updated periodically as new features are introduced. Continued use of the app after updates constitutes acceptance of the revised terms.',
  },
];

const SECURITY_CONTROLS: { title: string; body: string }[] = [
  {
    title: '1. Owner-Isolated Cloud Database',
    body: 'Every farm plan, inquiry, and activity log is isolated under /users/{uid} with strict Firestore Security Rules. Cross-user reads, writes, and PII listing are blocked by default.',
  },
  {
    title: '2. Verified Identity & SHA-256 Vault PIN',
    body: 'Writes require verified Google Sign-In or Phone OTP authentication. Farm Vault PIN locks are stored strictly as 64-character SHA-256 hex hashes — never plaintext.',
  },
  {
    title: '3. Immutable Records & Anti-Tampering',
    body: 'ownerId, createdAt, and subscription planTier cannot be forged or self-upgraded. Server timestamps (request.time) are enforced, activity logs are append-only, and harvested plans lock against edits.',
  },
  {
    title: '4. Transport & Browser Security Headers',
    body: 'Deployed with HTTPS/HSTS preload, X-Frame-Options (SAMEORIGIN), X-Content-Type-Options (nosniff), Referrer-Policy, Permissions-Policy, and Cross-Origin-Opener-Policy isolation.',
  },
  {
    title: '5. Server-Side AI Key Protection',
    body: 'GEMINI_API_KEY is kept strictly server-side behind /api/ask-ai and is never exposed in client-side browser bundles.',
  },
  {
    title: '6. Responsible Vulnerability Disclosure',
    body: 'Found a security issue? Report it privately via GitHub Security Advisories at https://github.com/Hariharasudhan008-R/AgroAi/security/advisories (do not post exploit details in public issues).',
  },
];

export function LegalFooterSection() {
  const [openModal, setOpenModal] = useState<'mit' | 'terms' | 'security' | null>(null);

  return (
    <>
      <section
        aria-label="MIT License and Terms & Conditions"
        className="glass-panel rounded-2xl p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#10241B]/10 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                License &amp; Terms
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                MIT Open Source License &amp; Terms &amp; Conditions for AgriProfit AI (AGRO AI)
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800 dark:bg-[#34D399]/15 dark:text-[#34D399]">
            <Scale className="h-3.5 w-3.5" />
            v1.1.0 · MIT License · 2026
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* MIT License Card */}
          <div className="glass-sub flex flex-col justify-between gap-3 rounded-xl p-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#10241B] dark:text-white">
                <Scale className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                MIT License
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Copyright &copy; 2026 AgriProfit AI (AGRO AI). Released under the permissive MIT License — free to use, copy, modify, and distribute with copyright notice, provided &ldquo;as is&rdquo; without warranty.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenModal('mit')}
              className="glass-sheen inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
            >
              <Scale className="h-3.5 w-3.5" />
              Read MIT License
            </button>
          </div>

          {/* Terms & Conditions Card */}
          <div className="glass-sub flex flex-col justify-between gap-3 rounded-xl p-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#10241B] dark:text-white">
                <FileText className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                Terms &amp; Conditions
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Covers agricultural planning estimates, user account &amp; privacy practices, third-party media attribution, 23-language AI voice dubbing notes, and limitation of liability.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenModal('terms')}
              className="glass-sub glass-sheen inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-700/25 px-3.5 py-2 text-xs font-semibold text-[#10241B] transition hover:bg-white/70 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
            >
              <FileText className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
              Read Terms &amp; Conditions
            </button>
          </div>

          {/* Security Policy Card */}
          <div className="glass-sub flex flex-col justify-between gap-3 rounded-xl p-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#10241B] dark:text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                Security Policy (v1.1.0)
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                HSTS/TLS, browser security headers, SHA-256 Vault PIN hashing, strict owner-isolated Firestore rules, and private vulnerability reporting via GitHub Security Advisories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenModal('security')}
              className="glass-sub glass-sheen inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-700/25 px-3.5 py-2 text-xs font-semibold text-[#10241B] transition hover:bg-white/70 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
              View Security Controls
            </button>
          </div>
        </div>
      </section>

      {/* Full Text Modal */}
      {openModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpenModal(null)}
        >
          <div
            className="glass-panel-strong max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-[#10241B]/10 bg-white/80 px-6 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#0b1913]/85">
              <div className="flex items-center gap-2">
                {openModal === 'mit' ? (
                  <Scale className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
                ) : openModal === 'security' ? (
                  <ShieldCheck className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
                ) : (
                  <FileText className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
                )}
                <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {openModal === 'mit'
                    ? 'MIT License'
                    : openModal === 'security'
                      ? 'Security Policy & Active Controls (v1.1.0)'
                      : 'Terms & Conditions'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                aria-label="Close legal dialog"
                className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {openModal === 'mit' ? (
                <pre className="whitespace-pre-wrap rounded-xl bg-slate-900/5 p-4 font-mono text-xs leading-relaxed text-[#10241B] dark:bg-white/5 dark:text-slate-200">
                  {MIT_LICENSE_TEXT}
                </pre>
              ) : openModal === 'security' ? (
                <div className="space-y-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    AgriProfit AI (AGRO AI) · Release v1.1.0 · Defense-in-Depth Security Summary
                  </p>
                  {SECURITY_CONTROLS.map((sec) => (
                    <div key={sec.title} className="space-y-1">
                      <h4 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
                        {sec.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                  <a
                    href="https://github.com/Hariharasudhan008-R/AgroAi/security/advisories"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Report a Vulnerability (GitHub Advisories)
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Effective Date: December 2026 · AgriProfit AI (AGRO AI)
                  </p>
                  {TERMS_SECTIONS.map((sec) => (
                    <div key={sec.title} className="space-y-1">
                      <h4 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
                        {sec.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
