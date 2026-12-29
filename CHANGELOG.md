# Changelog

## v1.1.0 — Expanded Platform, Maps, Exports & Documentation (2026-12-29)

### Highlights
- **Google Maps, Weather & Market Insights**: Added `@vis.gl/react-google-maps`, live weather views, smart irrigation, market prices, and government scheme updates.
- **QR Code & PDF Generation**: Added `qrcode` and `jspdf` integration for exporting farm plans and shareable reports.
- **Documentation & Assets**: Uploaded official app documentation PDFs (`AGRO_AI_Web_App_All_Features_6acf3e61.pdf` and `AGRO_AI_Web_App_Details_16858dfb.pdf`) and demo showcase media under `public/assets/aistudio/`.
- **Value-Added Modules & Catalogs**: Expanded Indian crops catalog, value-added products, loans & schemes data, how-to-use guides, and video catalogs.
- **Multilingual & Voice UI**: Added Tamil/English auto-translation, voice model picker, custom themes, and animation overlays.
- **Hardened Security & Governance**: Added `SECURITY.md`, updated `firestore.rules` and `firebase-blueprint.json`, refreshed `README.md` with live app link (`https://agroaiforagri.netlify.app/`), and verified MIT `LICENSE`.
- **GitHub Metadata**: Updated repository About section, app link, and topics.

## v1.0.0.0 — Initial Modular Release

### Highlights
- Migrated single-file HTML prototype into a modular **React 19 + TypeScript + Vite + Tailwind CSS v4** application.
- Integrated **Firebase Firestore** cloud persistence with owner-isolated collections (`/users/{userId}/farm_plans`, `/inquiries`, `/activity_logs`).
- Added **Firebase Authentication** supporting **Google Sign-In** and **Phone Number OTP** (with invisible reCAPTCHA).
- Added hardened **Firestore Security Rules** (`firestore.rules`), schema blueprint (`firebase-blueprint.json`), and structured error handling (`ErrorBoundary`).
- Preserved all 14 crop and agri-business profit models, INR profit simulator, grouped comparison chart, SHA-256 Farm Vault PIN lock, CSV/JSON exports, and consultation booking flows.
- Added `netlify.toml` SPA deployment configuration for one-click Netlify publishing.
