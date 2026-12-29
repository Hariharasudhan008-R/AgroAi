# AgriProfit AI (AGRO AI) — v1.1.0

[![Live App](https://img.shields.io/badge/Live%20App-agroaiforagri.netlify.app-16a34a?style=for-the-badge&logo=netlify&logoColor=white)](https://agroaiforagri.netlify.app/)
[![Version](https://img.shields.io/badge/version-v1.1.0-blue?style=for-the-badge)](https://github.com/Hariharasudhan008-R/AgroAi/releases/tag/v1.1.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](./LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-Policy-red?style=for-the-badge)](./SECURITY.md)

**Smart farming profit simulator, Firebase cloud database, Google Maps & weather insights, QR code & PDF exports, editable Admin Panel, worldwide agricultural data sources, and built-in Gemini Ask AI assistant.**

- **Live Web App:** [https://agroaiforagri.netlify.app/](https://agroaiforagri.netlify.app/)
- **GitHub Repository:** [https://github.com/Hariharasudhan008-R/AgroAi](https://github.com/Hariharasudhan008-R/AgroAi)
- **Latest Release:** [v1.1.0](https://github.com/Hariharasudhan008-R/AgroAi/releases/tag/v1.1.0)

## Documentation & PDFs
- [AGRO AI Web App — All Features (PDF)](./public/assets/aistudio/AGRO_AI_Web_App_All_Features_6acf3e61.pdf)
- [AGRO AI Web App — Full Details (PDF)](./public/assets/aistudio/AGRO_AI_Web_App_Details_16858dfb.pdf)
- [Security Policy (`SECURITY.md`)](./SECURITY.md)
- [Security Specification (`security_spec.md`)](./security_spec.md)
- [Declaration (`declaration.md`)](./declaration.md)
- [Changelog (`CHANGELOG.md`)](./CHANGELOG.md)

## Key Features
- **Interactive Profit Simulator**: 14+ crop and agri-business profit models with regional soil, water, acreage, and ₹ INR budget scoring plus grouped comparison charts and Scenario Lab.
- **Firebase Cloud Database & Auth**:
  - **Google Sign-In** (ready immediately).
  - **Phone Number OTP** with invisible reCAPTCHA.
  - Strict owner-isolated Firestore rules (`/users/{uid}/farm_plans`, `/inquiries`, `/activity_logs`).
  - SHA-256 **Farm Vault PIN** lock synced per user.
- **Google Maps, Weather & Market Insights**:
  - Interactive maps integration (`@vis.gl/react-google-maps`).
  - Live weather forecasts, smart irrigation insights, market prices, and government scheme updates.
- **QR Code & PDF Generation**:
  - Generate downloadable PDF reports (`jspdf`) and QR codes (`qrcode`) for farm plans and sharing.
- **Editable Admin Panel** (verified admin account):
  - Manage crop stats, market prices, subsidies, media assets, support alerts, and global announcements.
  - Review and manage farmers' plans, inquiries, and subscription tiers.
- **Ask AI Assistant**: Built-in floating assistant powered by server-side Gemini (`POST /api/ask-ai`) answering questions in Tamil or English about the app, profit calculations, login setup, and farming sources.
- **Value-Added Modules & Catalogs**: Comprehensive Indian crops catalog, value-added agri products, loans & schemes directory, demo gallery, and video guides.
- **Multilingual & Voice UI**: Tamil/English auto-translation dictionary, voice model picker, and customizable botanical themes & animations.
- **Worldwide & Indian Sources Directory**: 18 official reference portals (FAOSTAT, AMIS, World Bank, USDA ERS, OECD-FAO, IFPRI, e-NAM, Agmarknet, APEDA, PM-KISAN, PMFBY, NABARD, NHB, Soil Health Card, ICAR, TNAU Agritech, IMD Agromet) plus regional ROI benchmarks.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Backend / AI**: Express 5, `@google/genai` (Gemini API), `tsx`
- **Cloud & Security**: Firebase Auth, Cloud Firestore, hardened `firestore.rules`
- **Maps & Exports**: `@vis.gl/react-google-maps`, `jspdf`, `qrcode`
- **Deployment**: Netlify (`netlify.toml` SPA redirects + security headers)

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Lint
```bash
npm run build
npm run lint
```

## Environment Variables
Copy `.env.example` to `.env` and configure the required keys:
- `GEMINI_API_KEY` — Required for the server-side **Ask AI** route (`/api/ask-ai`).

## Firebase Setup Notes
1. **Phone OTP Login**: Enable the **Phone** provider in Firebase Console → Authentication → Sign-in method, and add your deployed domain (`agroaiforagri.netlify.app`) under **Authorized domains**.
2. **Firestore Security Rules**: Deploy `firestore.rules` and review `security_spec.md` before sharing widely.

## Netlify Deployment
`netlify.toml` is pre-configured for Netlify:
- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Node version**: `22`
- **Headers**: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`

> **Note:** The **Ask AI** backend route (`/api/ask-ai`) requires `GEMINI_API_KEY` running on a Node.js host or serverless function when deployed outside AI Studio.

## Security
Please review [SECURITY.md](./SECURITY.md) and [security_spec.md](./security_spec.md) for our security invariants and vulnerability reporting process.

## License
This project is licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 AgriProfit AI (AGRO AI).
