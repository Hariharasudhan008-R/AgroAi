# Changelog

## v1.0.0.0 — Initial Modular Release

### Highlights
- Migrated single-file HTML prototype into a modular **React 19 + TypeScript + Vite + Tailwind CSS v4** application.
- Integrated **Firebase Firestore** cloud persistence with owner-isolated collections (`/users/{userId}/farm_plans`, `/inquiries`, `/activity_logs`).
- Added **Firebase Authentication** supporting **Google Sign-In** and **Phone Number OTP** (with invisible reCAPTCHA).
- Added hardened **Firestore Security Rules** (`firestore.rules`), schema blueprint (`firebase-blueprint.json`), and structured error handling (`ErrorBoundary`).
- Preserved all 14 crop and agri-business profit models, INR profit simulator, grouped comparison chart, SHA-256 Farm Vault PIN lock, CSV/JSON exports, and consultation booking flows.
- Added `netlify.toml` SPA deployment configuration for one-click Netlify publishing.
