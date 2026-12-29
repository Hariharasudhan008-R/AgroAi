import { GoogleGenAI } from '@google/genai';

const APP_KNOWLEDGE_BASE = `
You are "Ask AI", the built-in context-aware guide inside AgriProfit AI (Version 1.1.0).
Always reply clearly, accurately, and concisely in the user's selected language (Tamil, English, Hindi, or Tanglish).
You help Indian farmers with:
- Profit simulation (79+ crops & agri-ventures, soil, water, acreage, INR budget, ROI)
- Live Weather, Smart Irrigation, Market Prices, Government Schemes & Subsidies
- Value-Added Agri Products, Loans/KCC EMI Calculator, Crop Calendar & Smart Tools
- Firebase Login (Google Sign-In, Email/Password, Phone Number OTP with +91) & Vault PIN
- Always remind farmers to verify critical crop, chemical, or loan decisions with their local KVK / agronomist.
`;

function getGeminiClient() {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function buildFallbackReply(message, lang, plannerSummary, catalogNames) {
  const isTamil = lang === 'ta' || /[\u0B80-\u0BFF]/.test(message);
  const topCrops = catalogNames.slice(0, 6).join(', ') || 'Turmeric, Banana, Paddy, Tomato, Groundnut, Millets';

  if (isTamil) {
    return (
      `வணக்கம்! **AgriProfit AI (v1.1.0)** built-in உதவி:\n\n` +
      `• நீங்கள் கேட்டது: "${message}"\n` +
      (plannerSummary ? `• தற்போதைய செட்டிங்ஸ்: ${plannerSummary}\n` : '') +
      `• முக்கிய பயிர்கள்: ${topCrops}\n\n` +
      `முழு Gemini AI பதில்களைப் பெற Netlify Site Settings → Environment variables-இல் \`GEMINI_API_KEY\` சேர்த்து redeploy செய்யவும். ` +
      `அதுவரை **Profit Simulator**, **Compare & Forecast**, **Crop Calendar**, **Agri Hub**, மற்றும் **Smart Tools** அனைத்தையும் login இல்லாமலேயே பயன்படுத்தலாம்!`
    );
  }

  return (
    `Hello! **AgriProfit AI (v1.1.0)** built-in guide:\n\n` +
    `• Your question: "${message}"\n` +
    (plannerSummary ? `• Current simulator settings: ${plannerSummary}\n` : '') +
    `• Sample active models: ${topCrops}\n\n` +
    `To enable live Gemini AI answers, add \`GEMINI_API_KEY\` under Netlify → Site configuration → Environment variables and redeploy. ` +
    `In the meantime, all tools (Profit Simulator, Weather, Market Prices, Crop Calendar, Agri Hub, and Smart Tools) work right away!`
  );
}

function jsonResponse(body, status = 200) {
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(body),
  };
}

export async function handler(event) {
  const rawPath = event.path || '';
  const route = rawPath
    .replace(/^\/\.netlify\/functions\/api/, '')
    .replace(/^\/api/, '');

  if (event.httpMethod === 'GET' && route === '/voice-status') {
    const configured = Boolean(getGeminiClient());
    return jsonResponse({
      serverTranscribe: configured,
      provider: 'gemini',
      envVar: 'GEMINI_API_KEY',
      ...(configured ? {} : { reason: 'missing_key' }),
    });
  }

  if (event.httpMethod === 'POST' && route === '/ask-ai') {
    try {
      const body = event.body ? JSON.parse(event.body) : {};
      const message =
        typeof body?.message === 'string' ? body.message.trim().slice(0, 600) : '';
      if (!message) {
        return jsonResponse({ error: 'Please enter a question before sending.' }, 400);
      }

      const language = typeof body?.language === 'string' ? body.language : 'en';
      const activeSection =
        typeof body?.activeSection === 'string' ? body.activeSection.slice(0, 32) : 'overview';
      const workspace =
        body?.workspace === 'value_added'
          ? 'Agri Value Added Products Dashboard'
          : 'Agri Farms Dashboard';

      const pc =
        body?.plannerContext && typeof body.plannerContext === 'object'
          ? body.plannerContext
          : null;
      const plannerSummary = pc
        ? `State: ${pc.state ?? ''}, Soil: ${pc.soil ?? ''}, Water: ${pc.water ?? ''}, Acres: ${pc.acres ?? ''}, Budget: ₹${pc.budget ?? ''}, Focus: ${pc.focus ?? ''}`
        : '';

      const catalogNames = Array.isArray(body?.catalogNames)
        ? body.catalogNames.filter((n) => typeof n === 'string').slice(0, 30)
        : [];
      const dashboardContext =
        typeof body?.dashboardContext === 'string'
          ? body.dashboardContext.trim().slice(0, 1200)
          : '';
      const rawHistory = Array.isArray(body?.history) ? body.history.slice(-6) : [];

      const client = getGeminiClient();
      if (!client) {
        return jsonResponse({
          reply: buildFallbackReply(message, language, plannerSummary, catalogNames),
          detectedLang: language,
          mode: 'built-in',
        });
      }

      const historyText = rawHistory
        .filter((h) => h && typeof h === 'object' && 'role' in h && 'text' in h)
        .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${String(h.text).slice(0, 500)}`)
        .join('\n');

      const systemParts = [
        APP_KNOWLEDGE_BASE,
        `Active workspace: ${workspace}. Active section: ${activeSection}.`,
      ];
      if (dashboardContext) systemParts.push(`Live dashboard snapshot:\n${dashboardContext}`);
      if (plannerSummary) systemParts.push(`Simulator settings: ${plannerSummary}`);
      if (catalogNames.length) systemParts.push(`Active crops/models: ${catalogNames.join(', ')}`);
      systemParts.push(`Reply language code: ${language}.`);

      const prompt = historyText
        ? `${systemParts.join('\n')}\n\nConversation so far:\n${historyText}\n\nUser: ${message}`
        : `${systemParts.join('\n')}\n\nUser: ${message}`;

      const result = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const reply = (result.text || '').trim();
      if (!reply) {
        return jsonResponse({
          reply: buildFallbackReply(message, language, plannerSummary, catalogNames),
          detectedLang: language,
          mode: 'built-in',
        });
      }

      return jsonResponse({
        reply,
        detectedLang: language,
        mode: 'gemini',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to process Ask AI request.';
      return jsonResponse({ error: msg }, 502);
    }
  }

  return jsonResponse({ error: `API route not found: ${route || '/'}` }, 404);
}
