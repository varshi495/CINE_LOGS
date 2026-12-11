/**
 * Vercel Serverless backend endpoint for CineBot (`POST /api/chat`).
 * Keeps GEMINI_API_KEY strictly on the server via environment variables
 * and fails over automatically across Gemini models on 503/429 spikes.
 */

const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest'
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

export default async function handler(req, res) {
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

  const incomingMessages = Array.isArray(body?.messages) ? body.messages.slice(-8) : [];
  if (incomingMessages.length === 0) {
    return res.status(400).json({ error: 'messages array is required.' });
  }

  const catalog = typeof body?.catalog === 'string' ? body.catalog.slice(0, 12000) : '';
  const watchedList = Array.isArray(body?.watchedTitles)
    ? body.watchedTitles.slice(0, 40).join(', ')
    : '';

  const systemPrompt = [
    'You are CineBot, a warm, knowledgeable AI film companion inside the CineLog movie app.',
    'Answer any movie question, trivia, plot analysis, director question, greeting, or recommendation concisely (2-4 crisp sentences).',
    'Include up to 3 matching movie IDs from Catalog in "movieIds" when recommending or discussing specific catalog films; otherwise use "movieIds": [].',
    watchedList ? `Avoid recommending films the user already watched (${watchedList}) unless asked.` : '',
    'Return strictly valid JSON: {"reply": string, "movieIds": string[]}.',
    catalog ? `Catalog: ${catalog}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const contents = incomingMessages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.text || m.content || '').slice(0, 2000) }]
  }));

  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7
    }
  });

  let lastStatus = 502;
  let lastError = 'Gemini upstream unavailable';

  for (const model of GEMINI_MODELS) {
    try {
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          signal: AbortSignal.timeout(9000),
          body: requestBody
        }
      );

      if (!upstream.ok) {
        lastStatus = upstream.status;
        lastError = (await upstream.text()).slice(0, 300);
        // Stop immediately on auth/client errors; retry other models on 404/429/5xx spikes
        if (upstream.status === 400 || upstream.status === 401 || upstream.status === 403) {
          return res.status(upstream.status).json({
            error: `Gemini error (${upstream.status})`,
            details: lastError
          });
        }
        continue;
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
      if (!reply) continue;

      const movieIds = Array.isArray(parsed?.movieIds)
        ? parsed.movieIds.filter((id) => typeof id === 'string').slice(0, 3)
        : [];

      return res.status(200).json({ reply, movieIds, model });
    } catch (err) {
      lastStatus = 504;
      lastError = err?.name === 'TimeoutError' ? `${model} timed out` : err?.message || 'Network error';
    }
  }

  return res.status(lastStatus).json({
    error: 'All Gemini models are temporarily busy. Please try again in a moment.',
    details: lastError
  });
}
