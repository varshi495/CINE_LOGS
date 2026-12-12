/**
 * Vercel Serverless backend endpoint for CineBot (`POST /api/chat`).
 * Keeps GEMINI_API_KEY strictly on the server via environment variables
 * and uses fast primary + parallel multi-model failover to avoid 10s timeouts.
 */

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const BACKUP_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite'
];

function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  const cleaned = rawText.trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

async function callGeminiModel(model, apiKey, requestBody, timeoutMs) {
  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: AbortSignal.timeout(timeoutMs),
      body: requestBody
    }
  );

  if (!upstream.ok) {
    const errText = (await upstream.text()).slice(0, 300);
    const err = new Error(errText || `HTTP ${upstream.status}`);
    err.status = upstream.status;
    throw err;
  }

  const data = await upstream.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const rawText = parts
    .filter((p) => !p.thought)
    .map((p) => p.text || '')
    .join('')
    .trim();

  const parsed = parseJsonResponse(rawText);
  const reply = parsed?.reply?.trim() || rawText;
  if (!reply) {
    const err = new Error('Empty response from Gemini');
    err.status = 502;
    throw err;
  }

  const movieIds = Array.isArray(parsed?.movieIds)
    ? parsed.movieIds.map((id) => String(id).trim()).filter(Boolean).slice(0, 3)
    : [];

  return { reply, movieIds, model };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Server AI configuration missing (GEMINI_API_KEY).' });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const incomingMessages = (Array.isArray(body?.messages) ? body.messages : [])
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      text: String(m.text || m.content || '').trim().slice(0, 2000)
    }))
    .filter((m) => m.text)
    .slice(-8);

  if (incomingMessages.length === 0) {
    return res.status(400).json({ error: 'messages array is required.' });
  }

  const catalog = typeof body?.catalog === 'string' ? body.catalog.slice(0, 90000) : '';
  const watchedList = Array.isArray(body?.watchedTitles)
    ? body.watchedTitles.slice(0, 60).join(', ')
    : '';

  const systemPrompt = [
    'You are CineBot, a warm, knowledgeable AI film companion inside the CineLog movie app.',
    'Answer any movie question, trivia, plot analysis, director question, greeting, or recommendation concisely (2-4 crisp sentences).',
    'The Catalog below lists every movie in CineLog formatted as id:Title(Year,Genres,Runtime,Rating,Director). Use Year, Genres, Runtime, Rating, and Director when filtering or recommending.',
    'Include up to 3 matching movie IDs from Catalog in "movieIds" when recommending or discussing specific catalog films; otherwise use "movieIds": [].',
    watchedList ? `Avoid recommending films the user already watched (${watchedList}) unless asked.` : '',
    'Return strictly valid JSON: {"reply": string, "movieIds": string[]}.',
    catalog ? `Catalog: ${catalog}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: incomingMessages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }]
    })),
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7
    }
  });

  try {
    const primaryResult = await callGeminiModel(PRIMARY_MODEL, apiKey, requestBody, 5000);
    return res.status(200).json(primaryResult);
  } catch (primaryErr) {
    if (primaryErr?.status === 400 || primaryErr?.status === 401 || primaryErr?.status === 403) {
      return res.status(primaryErr.status).json({
        error: `Gemini error (${primaryErr.status})`,
        details: primaryErr.message
      });
    }
    try {
      const backupResult = await Promise.any(
        BACKUP_MODELS.map((m) => callGeminiModel(m, apiKey, requestBody, 6500))
      );
      return res.status(200).json(backupResult);
    } catch (aggErr) {
      const firstErr = aggErr?.errors?.[0] || primaryErr;
      return res.status(firstErr?.status || 503).json({
        error: 'Gemini service is momentarily busy. Please retry.',
        details: String(firstErr?.message || '').slice(0, 200)
      });
    }
  }
}
