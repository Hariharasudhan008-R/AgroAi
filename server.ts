import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const APP_KNOWLEDGE_BASE = `
You are "Ask AI", the built-in guide inside AgriProfit AI (Version 1.0.0.0).
Reply clearly and concisely in the SAME language the user writes in (Tamil, Tanglish, or English).

About AgriProfit AI v1.0.0.0:
- Purpose: Smart farming profit simulator and persistent Firebase cloud platform for Indian farmers.
- Core Tabs:
  1. Planner: Interactive profit simulator. Users pick State (8 Indian states), Soil Type (6 types), Water Source (Irrigated/Borewell, Drip/Micro-Irrigation, Rainfed), Land Size (0.5–25 acres), Budget (₹25,000–₹20,00,000 with quick presets), and Focus (All Options, Crops Only, Agri-Ventures). Computes Top 4 matches using soil (+14/-12), water (+13/-14), state (+8), and budget fit (+5/-4/-18), scales units by acreage and budget, applies efficiency factor (0.94–1.0) and yield factor, and calculates Investment, Expenses, Revenue, Net Profit, and ROI % ((netProfit / totalCost) * 100). Includes grouped SVG comparison chart and Farm Vault SHA-256 PIN lock.
  2. My Plans (Database): Private Firebase Firestore cloud workspace scoped strictly to the signed-in user (/users/{uid}/farm_plans, /inquiries, /activity_logs). Supports search, filter, status cycling (Planned -> Active -> Harvested; Harvested is locked for users), editing, deleting, CSV/JSON export, and clearing tabs.
  3. Sources: Curated worldwide and Indian agricultural portals for market prices, subsidies, credit, weather, and research, plus regional ROI benchmarks.
     - Global: FAOSTAT, AMIS Market Monitor, World Bank Agriculture & Food Data, USDA Economic Research Service, OECD-FAO Agricultural Outlook, IFPRI.
     - India Market & Export: e-NAM, Agmarknet, APEDA, Kisan Suvidha.
     - Subsidies, Credit & Insurance: PM-KISAN, PMFBY Crop Insurance, NABARD, National Horticulture Board (NHB), Soil Health Card.
     - Research & Weather: ICAR, TNAU Agritech Portal, IMD Agromet Advisories.
  4. Account: Profile editor (display name, phone, primary state, acres), Farm Vault SHA-256 PIN setup, Demo Booking / Consultation Request form, and Firebase Phone Auth setup link.
  5. Admin Panel (visible only to verified admin email rameshsevathaiya@gmail.com or /admins/{uid}): Edit, add, hide, or delete live Crop & Venture catalog models (syncing 14 defaults to Firestore), edit live site tagline/announcement/contact settings, review and override status on all farmers' plans and inquiries, and edit farmer subscription tiers.

Security & Login:
- Authentication uses Firebase Authentication: Google Sign-In (ready immediately via popup) and Phone Number OTP (requires enabling Phone provider + Authorized Domains in Firebase Console).
- Database uses Firebase Firestore with strict owner-only security rules, server timestamps, input validation, immutable audit logs, and verified email check for Admin RBAC.

Release & Hosting:
- Built as React 19 + TypeScript + Vite + Tailwind CSS v4 + Express server.ts (v1.0.0.0).
- Ready to sync to GitHub and build via "npm run build" (outputs dist/). Includes netlify.toml for Netlify SPA hosting (note: the /api/ask-ai endpoint requires a Node.js host or serverless function when deployed outside AI Studio).

When asked for farm profit estimates, remind users that figures are planning benchmarks and recommend verifying live mandi prices on Agmarknet/e-NAM and local soil reports before investing.
`.trim();

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/ask-ai', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server yet. Add it in Settings > Secrets.',
        });
        return;
      }

      const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 600) : '';
      if (!message) {
        res.status(400).json({ error: 'Please enter a question before sending.' });
        return;
      }

      const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
      const catalogNames = Array.isArray(req.body?.catalogNames)
        ? req.body.catalogNames.filter((n: unknown) => typeof n === 'string').slice(0, 30)
        : [];

      const historyText = rawHistory
        .filter((h: unknown) => h && typeof h === 'object' && 'role' in h && 'text' in h)
        .map((h: { role: string; text: string }) => {
          const speaker = h.role === 'user' ? 'User' : 'Assistant';
          return `${speaker}: ${String(h.text).slice(0, 500)}`;
        })
        .join('\n');

      const systemInstruction = catalogNames.length
        ? `${APP_KNOWLEDGE_BASE}\n\nCurrently active catalog models in the simulator:\n${catalogNames.join(', ')}`
        : APP_KNOWLEDGE_BASE;

      const composedInput = historyText
        ? `Conversation so far:\n${historyText}\n\nCurrent question: ${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: composedInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upstream AI service error.';
      console.error('/api/ask-ai error:', msg);
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        res.status(429).json({
          error: 'AI request limit reached right now. Please wait a moment or check your API key quota in Settings > Secrets.',
        });
        return;
      }
      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error: 'Unable to authenticate with Gemini API. Please check your API key in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({ error: 'Ask AI could not respond right now. Please try again shortly.' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.method === 'GET' || req.method === 'HEAD') {
        res.sendFile(path.join(distDir, 'index.html'));
        return;
      }
      res.status(404).end();
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`AgriProfit AI v1.0.0.0 running at http://${HOST}:${PORT}`);
  });
}

void startServer();
