/**
 * Vercel Serverless backend endpoint to resolve an embeddable YouTube trailer ID
 * (`GET /api/trailer?title=...&year=...`) so every movie plays inline on CineLog.
 */

const trailerCache = new Map();

async function isEmbeddable(videoId) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
      { signal: AbortSignal.timeout(4000) }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let title = '';
  let year = '';
  try {
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    title = String(req.query?.title ?? parsedUrl.searchParams.get('title') ?? '').trim();
    year = String(req.query?.year ?? parsedUrl.searchParams.get('year') ?? '').trim();
  } catch {
    title = String(req.query?.title ?? '').trim();
    year = String(req.query?.year ?? '').trim();
  }

  if (!title) {
    return res.status(400).json({ error: 'title query parameter is required.' });
  }

  const cacheKey = `${title.toLowerCase()}|${year}`;
  if (trailerCache.has(cacheKey)) {
    return res.status(200).json({ videoId: trailerCache.get(cacheKey), cached: true });
  }

  try {
    const q = encodeURIComponent(`${title} ${year} official trailer`.trim());
    const ytRes = await fetch(`https://www.youtube.com/results?search_query=${q}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      signal: AbortSignal.timeout(7000)
    });

    if (!ytRes.ok) {
      return res.status(502).json({ error: 'Trailer lookup failed upstream.' });
    }

    const html = await ytRes.text();
    const candidates = [
      ...new Set([...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((m) => m[1]))
    ].slice(0, 4);

    let chosenId = null;
    for (const id of candidates) {
      if (await isEmbeddable(id)) {
        chosenId = id;
        break;
      }
    }

    if (!chosenId) {
      return res.status(404).json({ error: 'No embeddable trailer found for this title.' });
    }

    trailerCache.set(cacheKey, chosenId);
    return res.status(200).json({ videoId: chosenId });
  } catch (err) {
    return res.status(502).json({
      error: err?.name === 'TimeoutError' ? 'Trailer lookup timed out.' : 'Trailer lookup failed.'
    });
  }
}
