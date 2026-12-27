# AgriProfit AI — v1.0.0.0

Smart farming profit simulator, Firebase cloud database, editable Admin Panel, worldwide agricultural data sources, and built-in **Ask AI** assistant.

## Key Features
- **Interactive Profit Simulator**: 14+ crop and agri-business profit models with regional soil, water, acreage, and ₹ INR budget scoring plus grouped comparison charts.
- **Firebase Cloud Database & Auth**:
  - **Google Sign-In** (ready immediately).
  - **Phone Number OTP** with invisible reCAPTCHA.
  - Strict owner-isolated Firestore rules (`/users/{uid}/farm_plans`, `/inquiries`, `/activity_logs`).
  - SHA-256 **Farm Vault PIN** lock synced per user.
- **Editable Admin Panel** (verified admin account):
  - Add, edit, toggle visibility, or delete live crop & agri-venture models.
  - Update global hero tagline, announcement banner, and support contacts.
  - Review and manage all farmers' plans, inquiries, and subscription tiers.
- **Ask AI Assistant**: Built-in floating assistant powered by server-side Gemini (`POST /api/ask-ai`) answering questions in Tamil or English about the app, profit calculations, login setup, and farming sources.
- **Worldwide & Indian Sources Directory**: 18 official reference portals (FAOSTAT, AMIS, World Bank, USDA ERS, OECD-FAO, IFPRI, e-NAM, Agmarknet, APEDA, PM-KISAN, PMFBY, NABARD, NHB, Soil Health Card, ICAR, TNAU Agritech, IMD Agromet) plus regional ROI benchmarks.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run lint
```

## Firebase Setup Notes
1. **Phone OTP Login**: Enable the **Phone** provider in Firebase Console → Authentication → Sign-in method, and add your deployed domain (e.g. your Netlify URL) under **Authorized domains**.
2. **Firestore Security Rules**: Review and harden `firestore.rules` before sharing widely.

## GitHub Release (v1.0.0.0) & Netlify Deploy
1. Sync this repository to GitHub and tag release **`v1.0.0.0`**.
2. Connect the GitHub repository to **Netlify**:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - (`netlify.toml` is already configured with SPA redirects and security headers.)
3. Note: The **Ask AI** backend route (`/api/ask-ai`) requires `GEMINI_API_KEY` on a Node.js host or serverless function when deployed outside AI Studio.