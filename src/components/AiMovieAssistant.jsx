import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, RotateCcw, Bookmark, Check, Star, Clock, Eye, Key } from 'lucide-react';
import { CineLogLogo } from './CineLogLogo.jsx';

const AI_KEY_STORAGE = 'cinelog_custom_ai_key';

function parseAiJson(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  const cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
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

async function fetchWikipediaFilmInfo(queryText) {
  const cleaned = queryText
    .replace(/[?!.]/g, ' ')
    .replace(/\b(who|what|when|where|why|how|did|does|do|is|are|was|were|the|a|an|me|about|tell|explain|recommend|suggest|movies|movie|films|film|like|similar|to|find|pick|give|can|you|could|please|direct|directed|cast|plot|ending|summary|review|watch)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length < 2) return null;

  const searchRes = await fetch(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned + ' film')}&format=json&origin=*&srlimit=1`,
    { signal: AbortSignal.timeout(5000) }
  );
  if (!searchRes.ok) return null;
  const searchData = await searchRes.json();
  const title = searchData?.query?.search?.[0]?.title;
  if (!title) return null;

  const summaryRes = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`,
    { signal: AbortSignal.timeout(5000) }
  );
  if (!summaryRes.ok) return null;
  const summary = await summaryRes.json();
  if (!summary?.extract) return null;
  return {
    title: summary.title,
    extract: summary.extract.split(/(?<=[.!?])\s+/).slice(0, 3).join(' ')
  };
}

const GENRE_SYNONYMS = {
  'Sci-Fi': ['sci-fi', 'scifi', 'science fiction', 'space', 'cosmic', 'cyberpunk', 'alien', 'multiverse', 'dystopian', 'future'],
  Thriller: ['thriller', 'suspense', 'tense', 'psychological', 'intense', 'mind-bending', 'twist', 'paranoid'],
  Crime: ['crime', 'noir', 'neo-noir', 'detective', 'killer', 'heist', 'gangster', 'murder', 'courtroom'],
  Mystery: ['mystery', 'whodunit', 'enigma', 'investigation', 'clue'],
  Drama: ['drama', 'emotional', 'character', 'masterpiece', 'oscar', 'indie', 'tearjerker', 'poignant'],
  Action: ['action', 'adrenaline', 'chase', 'fast-paced', 'kinetic', 'fight', 'explosion'],
  Comedy: ['comedy', 'funny', 'satire', 'dark comedy', 'absurd', 'witty', 'laugh'],
  Romance: ['romance', 'romantic', 'love', 'relationship', 'heartbreak'],
  Animation: ['animation', 'animated', 'anime', 'studio ghibli', 'cartoon'],
  Horror: ['horror', 'scary', 'body horror', 'creepy', 'disturbing', 'gore']
};

function recommendFromCatalog(queryText, movies, userLogs, alreadyRecommendedIds = []) {
  const q = queryText.toLowerCase().trim();
  const watchedIds = new Set(
    Object.keys(userLogs || {}).filter(id => userLogs[id]?.watched)
  );

  // Build user taste weights from watch history
  const tasteGenres = {};
  const tasteDirectors = {};
  watchedIds.forEach(id => {
    const m = movies.find(item => item.id === id);
    if (!m) return;
    const weight = (userLogs[id]?.rating || 3.5) + (userLogs[id]?.liked ? 2 : 0);
    m.genres.forEach(g => {
      tasteGenres[g] = (tasteGenres[g] || 0) + weight;
    });
    tasteDirectors[m.director] = (tasteDirectors[m.director] || 0) + weight;
  });

  // Detect referenced movie in query ("like Interstellar", "similar to Dune")
  const referencedMovie = movies.find(m => {
    const titleLower = m.title.toLowerCase();
    return q.includes(titleLower) || (titleLower.length > 5 && q.includes(titleLower.split(':')[0].trim()));
  });

  // Detect requested genres
  const matchedGenres = Object.entries(GENRE_SYNONYMS)
    .filter(([genre, terms]) => q.includes(genre.toLowerCase()) || terms.some(t => q.includes(t)))
    .map(([genre]) => genre);

  // Detect director or cast mentions
  const matchedDirectors = new Set();
  const matchedActors = new Set();
  movies.forEach(m => {
    const dirParts = m.director.toLowerCase().split(/\s+/).filter(p => p.length > 3);
    if (q.includes(m.director.toLowerCase()) || dirParts.some(p => q.includes(p))) {
      matchedDirectors.add(m.director);
    }
    m.cast.forEach(actor => {
      const actorParts = actor.toLowerCase().split(/\s+/).filter(p => p.length > 3);
      if (q.includes(actor.toLowerCase()) || actorParts.some(p => q.includes(p))) {
        matchedActors.add(actor);
      }
    });
  });

  // Runtime constraints ("under 130m", "under 2 hours", "short", "quick", "epic")
  let maxRuntime = null;
  let minRuntime = null;
  const underMinMatch = q.match(/under\s+(\d{2,3})\s*(m|min|mins|minutes)?/);
  const underHrMatch = q.match(/under\s+(\d)\s*(h|hr|hrs|hour|hours)/);
  if (underHrMatch) {
    maxRuntime = Number(underHrMatch[1]) * 60;
  } else if (underMinMatch) {
    maxRuntime = Number(underMinMatch[1]);
  } else if (/\b(short|quick|brief)\b/.test(q)) {
    maxRuntime = 130;
  } else if (/\b(long|epic|marathon)\b/.test(q)) {
    minRuntime = 150;
  }

  // Era constraints
  let eraFilter = null;
  if (q.includes('90s') || q.includes('1990s')) eraFilter = { min: 1990, max: 1999, label: '1990s' };
  else if (q.includes('2000s')) eraFilter = { min: 2000, max: 2009, label: '2000s' };
  else if (q.includes('2010s')) eraFilter = { min: 2010, max: 2019, label: '2010s' };
  else if (q.includes('2020s') || q.includes('recent') || q.includes('latest') || q.includes('new')) {
    eraFilter = { min: 2020, max: 2030, label: '2020s' };
  } else if (q.includes('classic') || q.includes('older')) {
    eraFilter = { min: 1900, max: 2010, label: 'classic' };
  }

  const wantsFresh = /\b(more|another|different|else|other|next)\b/.test(q);
  const excludeSet = new Set(wantsFresh ? alreadyRecommendedIds : []);
  if (referencedMovie) excludeSet.add(referencedMovie.id);

  // Score every movie
  const scored = movies
    .filter(m => !excludeSet.has(m.id))
    .map(m => {
      let score = m.rating; // base quality bias (4.2 - 4.7)
      let reasons = [];

      if (watchedIds.has(m.id)) {
        score -= 4.0; // prefer unwatched films unless nothing else fits
      }

      if (referencedMovie) {
        const sharedG = m.genres.filter(g => referencedMovie.genres.includes(g));
        score += sharedG.length * 4.5;
        if (m.director === referencedMovie.director) {
          score += 5.0;
          reasons.push(`directed by ${m.director}`);
        }
        const sharedCast = m.cast.filter(a => referencedMovie.cast.includes(a));
        score += sharedCast.length * 2.5;
      }

      if (matchedGenres.length > 0) {
        const hits = m.genres.filter(g => matchedGenres.includes(g));
        score += hits.length * 6.0;
      }

      if (matchedDirectors.has(m.director)) {
        score += 12.0;
      }

      const actorHits = m.cast.filter(a => matchedActors.has(a));
      if (actorHits.length > 0) {
        score += actorHits.length * 10.0;
      }

      if (maxRuntime !== null) {
        score += m.runtime <= maxRuntime ? 5.0 : -8.0;
      }
      if (minRuntime !== null) {
        score += m.runtime >= minRuntime ? 5.0 : -6.0;
      }

      if (eraFilter) {
        score += m.year >= eraFilter.min && m.year <= eraFilter.max ? 6.0 : -7.0;
      }

      // Personal taste boost (especially for "tonight", "my taste", "for me", or broad prompts)
      if (watchedIds.size > 0) {
        const tasteScore = m.genres.reduce((acc, g) => acc + (tasteGenres[g] || 0), 0);
        score += tasteScore * 0.35 + (tasteDirectors[m.director] || 0) * 0.4;
      }

      if (q.includes('underrated') || q.includes('hidden')) {
        if (m.ratingCount < 55000) score += 3.5;
      } else if (q.includes('popular') || q.includes('trending')) {
        if (m.trending || m.popularWeek) score += 3.0;
      }

      return { movie: m, score, reasons };
    })
    .sort((a, b) => b.score - a.score);

  const picks = scored.slice(0, 3).map(s => s.movie);
  const titles = picks.map(p => `${p.title} (${p.year})`).join(', ');

  let reply = '';
  if (referencedMovie) {
    reply = `If you loved ${referencedMovie.title}, queue up ${titles}. They echo its ${referencedMovie.genres.slice(0, 2).join(' & ').toLowerCase()} sensibility, atmospheric craft, and standout performances.`;
  } else if (matchedDirectors.size > 0) {
    const dirs = Array.from(matchedDirectors).join(' & ');
    reply = `Spotlight on ${dirs}: check out ${titles} — precision filmmaking and unforgettable framing from start to finish.`;
  } else if (matchedActors.size > 0) {
    const actors = Array.from(matchedActors).join(' & ');
    reply = `Featuring ${actors}, these standout picks deliver top-tier performances: ${titles}.`;
  } else if (matchedGenres.length > 0) {
    const genreList = matchedGenres.slice(0, 2).join(' & ');
    const runtimeNote = maxRuntime ? ` under ${maxRuntime} minutes` : minRuntime ? ` with epic scale` : '';
    reply = `For ${genreList}${runtimeNote}, I curated ${titles} — each rated ${picks[0]?.rating.toFixed(1)}★+ by the CineLog community.`;
  } else if (maxRuntime) {
    reply = `Tight, punchy screenings under ${maxRuntime} minutes: ${titles}. Zero filler, maximum impact.`;
  } else if (eraFilter) {
    reply = `Top ${eraFilter.label} picks from the CineLog catalog: ${titles}.`;
  } else if (watchedIds.size > 0) {
    const topGenre = Object.entries(tasteGenres).sort((a, b) => b[1] - a[1])[0]?.[0];
    reply = `Based on your CineLog diary${topGenre ? ` and affinity for ${topGenre}` : ''}, tonight's picks are ${titles}.`;
  } else {
    reply = `For tonight's screening, you can't miss ${titles} — three essential, highly rated films in the CineLog catalog.`;
  }

  return { reply, recommendedIds: picks.map(p => p.id) };
}

export function AiMovieAssistant({
  movies,
  userLogs,
  watchlist = [],
  currentUser,
  onClose,
  onSelectMovie,
  onAddWatchlist
}) {
  const initialWelcome = {
    id: "welcome",
    role: "assistant",
    text: `Hey ${currentUser ? currentUser.name.split(' ')[0] : 'cinephile'}! I'm CineBot, your film curator. Ask for movies by mood, genre, director, cast, runtime, or similarity to a film you love.`,
    recommendedIds: ["m1", "m4", "m10"]
  };

  const [messages, setMessages] = useState([initialWelcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [customKey, setCustomKey] = useState(() => {
    try { return localStorage.getItem(AI_KEY_STORAGE) || ""; } catch { return ""; }
  });
  const [keyDraft, setKeyDraft] = useState(() => {
    try { return localStorage.getItem(AI_KEY_STORAGE) || ""; } catch { return ""; }
  });
  const [cooldownSec, setCooldownSec] = useState(0);
  const envGeminiKey = import.meta.env?.VITE_GEMINI_API_KEY || "";
  const envGroqKey = import.meta.env?.VITE_GROQ_API_KEY || "";
  const getDefaultModeLabel = (k) => {
    const active = (k || envGeminiKey || envGroqKey).trim();
    if (!active) return "Pollinations AI";
    return active.startsWith("gsk_") ? "Groq AI" : "Gemini AI";
  };
  const [modeLabel, setModeLabel] = useState(() =>
    getDefaultModeLabel((() => { try { return localStorage.getItem(AI_KEY_STORAGE) || ""; } catch { return ""; } })())
  );
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setInterval(() => setCooldownSec(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldownSec]);

  const saveCustomKey = () => {
    const trimmed = keyDraft.trim();
    try {
      if (trimmed) localStorage.setItem(AI_KEY_STORAGE, trimmed);
      else localStorage.removeItem(AI_KEY_STORAGE);
    } catch {}
    setCustomKey(trimmed);
    setModeLabel(getDefaultModeLabel(trimmed));
    setCooldownSec(0);
    setShowKeyPanel(false);
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const quickPrompts = [
    currentUser ? "Pick for my taste tonight" : "Recommend a movie for tonight",
    "Movies like Interstellar",
    "Short thrillers under 130m",
    "Denis Villeneuve films",
    "Best 90s & 2000s classics",
    "Top-rated animation"
  ];

  const handleReset = () => {
    setMessages([{ ...initialWelcome, id: `welcome_${Date.now()}` }]);
    setInput("");
    inputRef.current?.focus();
  };

  const handleSend = async (promptText) => {
    const queryText = (promptText || input).trim();
    if (!queryText || loading) return;

    const userMsg = { id: `u_${Date.now()}`, role: "user", text: queryText };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    const alreadyRecommendedIds = messages
      .flatMap(m => m.recommendedIds || [])
      .filter(Boolean);

    const compactCatalog = movies
      .map(m => `${m.id}:${m.title}(${m.year},${m.genres.slice(0, 2).join('/')},${m.runtime}m)`)
      .join(" | ");

    const watchedTitles = Object.keys(userLogs || {})
      .filter(id => userLogs[id]?.watched)
      .map(id => movies.find(m => m.id === id)?.title)
      .filter(Boolean);

    try {
      const activeKey = (customKey || envGeminiKey || envGroqKey).trim();
      const systemPrompt = `You are CineBot, a knowledgeable AI film companion inside CineLog.
Answer any movie question, trivia, plot discussion, director/cast question, greeting, or recommendation naturally in 2-4 sentences using your cinema knowledge.
Include up to 3 matching IDs from Catalog in "movieIds" ONLY when recommending or specifically discussing catalog films; otherwise use "movieIds": [].
Avoid recommending watched films (${watchedTitles.join(", ") || "none"}) unless asked.
Return ONLY valid JSON: {"reply": string, "movieIds": string[]}.
Catalog: ${compactCatalog}`;

      const convoMessages = nextHistory
        .filter(m => !String(m.id || "").startsWith("welcome"))
        .slice(-6)
        .map(m => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.text
        }));

      let rawText = "";
      let activeProvider = "Pollinations AI";

      if (activeKey && activeKey.startsWith("gsk_")) {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeKey}`
          },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "system", content: systemPrompt }, ...convoMessages],
            response_format: { type: "json_object" },
            max_tokens: 450,
            temperature: 0.7
          })
        });
        if (!res.ok) throw new Error(`Groq error ${res.status}`);
        const data = await res.json();
        rawText = data?.choices?.[0]?.message?.content || "";
        activeProvider = "Groq AI";
      } else if (activeKey) {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${activeKey}`;
        const contents = convoMessages.map(m => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }]
        }));

        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            contents,
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: "application/json" }
          })
        });

        if (!res.ok) throw new Error(`Gemini error ${res.status}`);
        const data = await res.json();
        rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        activeProvider = "Gemini AI";
      } else {
        const res = await fetch("https://text.pollinations.ai/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({
            messages: [
              { role: "system", content: systemPrompt },
              ...convoMessages
            ],
            model: "openai",
            jsonMode: true
          })
        });

        if (res.status === 402 || res.status === 429) {
          const errBody = await res.text();
          const secMatch = errBody.match(/retry\s+after\s+(\d+)s?/i);
          const waitSec = secMatch ? Number(secMatch[1]) : 45;
          setCooldownSec(waitSec);
          throw new Error(`POLLINATIONS_LIMIT:${waitSec}`);
        }
        if (!res.ok) throw new Error(`Pollinations error ${res.status}`);
        rawText = await res.text();
        activeProvider = "Pollinations AI";
      }

      const parsed = parseAiJson(rawText);
      const replyText = parsed?.reply?.trim() || (rawText && !rawText.trim().startsWith("{") ? rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim() : "");
      if (!replyText) throw new Error("Empty AI response");

      const validIds = Array.isArray(parsed?.movieIds)
        ? parsed.movieIds.filter(id => movies.some(m => m.id === id)).slice(0, 3)
        : [];

      setCooldownSec(0);
      setModeLabel(activeProvider);
      setMessages(prev => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          role: "assistant",
          text: replyText,
          recommendedIds: validIds
        }
      ]);
    } catch (err) {
      const isCatalogFilter = /\b(recommend|under\s+\d+|tonight|90s|2000s|2010s|2020s|short|thriller|sci-fi|scifi|drama|comedy|action|animation|horror|watchlist|taste|my log)\b/i.test(queryText);
      let wikiHit = null;
      if (!isCatalogFilter) {
        try {
          wikiHit = await fetchWikipediaFilmInfo(queryText);
        } catch {}
      }

      if (wikiHit) {
        const matchedCatalog = movies
          .filter(m => wikiHit.title.toLowerCase().includes(m.title.toLowerCase()) || wikiHit.extract.toLowerCase().includes(m.title.toLowerCase()))
          .map(m => m.id)
          .slice(0, 3);
        setModeLabel("Wikipedia API");
        setMessages(prev => [
          ...prev,
          {
            id: `wiki_${Date.now()}`,
            role: "assistant",
            text: wikiHit.extract,
            recommendedIds: matchedCatalog
          }
        ]);
      } else {
        setModeLabel("Catalog Curator");
        const { reply, recommendedIds } = recommendFromCatalog(
          queryText,
          movies,
          userLogs,
          alreadyRecommendedIds
        );
        const limitMsg = String(err?.message || "").startsWith("POLLINATIONS_LIMIT:")
          ? ` (Free Pollinations AI allows 1 msg / 45s — retry in ${err.message.split(":")[1]}s or add a free Groq/Gemini key via the key icon.)`
          : "";
        setMessages(prev => [
          ...prev,
          {
            id: `ai_${Date.now()}`,
            role: "assistant",
            text: `${reply}${limitMsg}`,
            recommendedIds
          }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1C2228] border-l border-[#2C3440] w-full max-w-md h-full flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-4 border-b border-[#2C3440] flex items-center justify-between bg-[#14181C]">
          <div className="flex items-center gap-3">
            <CineLogLogo size="sm" showWordmark={false} />
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                CineBot
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] bg-[#00E054]/15 text-[#00E054] border border-[#00E054]/30">
                  <Sparkles size={9} /> {modeLabel}
                </span>
              </h3>
              <p className="text-[11px] text-[#7D8C9D]">Film Concierge • {movies.length} films indexed</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowKeyPanel(v => !v)}
              title="Configure optional free Groq or Gemini API key"
              className={`p-1.5 rounded-[4px] transition-colors cursor-pointer ${
                customKey
                  ? 'text-[#00E054] bg-[#00E054]/10 hover:bg-[#00E054]/20'
                  : 'text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60'
              }`}
            >
              <Key size={15} />
            </button>
            <button
              onClick={handleReset}
              title="Reset conversation"
              className="p-1.5 rounded-[4px] text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60 transition-colors cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={onClose}
              title="Close (Esc)"
              className="p-1.5 rounded-[4px] text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Optional Free API Key Panel */}
        {showKeyPanel && (
          <div className="px-4 py-3 bg-[#181D23] border-b border-[#2C3440] space-y-2 text-[11px]">
            <div className="flex items-center justify-between text-[#CDD8E3]">
              <span className="font-bold">Optional Free AI Key (Unlimited Chat)</span>
              <div className="flex gap-2">
                <a
                  href="https://console.groq.com/keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#00E054] hover:underline"
                >
                  Free Groq Key
                </a>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#40BCF4] hover:underline"
                >
                  Free Gemini Key
                </a>
              </div>
            </div>
            <p className="text-[#7D8C9D] leading-snug">
              Without a key, CineBot uses free Pollinations AI (1 reply / 45s limit) + Wikipedia API. Paste a free <code className="text-[#CDD8E3]">gsk_...</code> or <code className="text-[#CDD8E3]">AIza...</code> key for instant unlimited replies.
            </p>
            <div className="flex gap-1.5">
              <input
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="Paste free Groq (gsk_...) or Gemini (AIza...) key"
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-[4px] px-2.5 py-1.5 text-xs text-white placeholder-[#567] focus:border-[#00E054] focus:outline-none"
              />
              <button
                onClick={saveCustomKey}
                className="px-3 py-1.5 rounded-[4px] bg-[#00E054] text-[#14181C] font-bold cursor-pointer hover:bg-[#00c449]"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {cooldownSec > 0 && !customKey && (
          <div className="px-4 py-1.5 bg-[#FF8000]/10 border-b border-[#FF8000]/25 text-[11px] text-[#FFAD5C] flex items-center justify-between">
            <span>Free Pollinations AI ready in {cooldownSec}s (using Wikipedia/Catalog now)</span>
            <button
              onClick={() => setShowKeyPanel(true)}
              className="underline font-bold hover:text-white cursor-pointer"
            >
              Remove limit
            </button>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col animate-fade-up ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-[6px] px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#00E054] text-[#14181C] font-bold'
                    : 'bg-[#2C3440]/75 text-[#E1E7EF] border border-white/5'
                }`}
              >
                {msg.text}
              </div>

              {/* Embedded Clickable Movie Cards */}
              {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                <div className="mt-2.5 grid grid-cols-3 gap-2 w-full">
                  {msg.recommendedIds.map(id => {
                    const m = movies.find(item => item.id === id);
                    if (!m) return null;
                    const inList = watchlist.includes(m.id);
                    const isSeen = Boolean(userLogs?.[m.id]?.watched);
                    return (
                      <div
                        key={m.id}
                        className="bg-[#14181C] border border-[#2C3440] hover:border-[#00E054]/70 rounded-[4px] overflow-hidden group transition-colors flex flex-col"
                      >
                        <div
                          onClick={() => onSelectMovie(m.id)}
                          className="relative aspect-[2/3] cursor-pointer overflow-hidden"
                        >
                          <img
                            src={m.poster}
                            alt={m.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-1 right-1 bg-black/80 px-1 py-0.5 rounded-[2px] flex items-center gap-0.5">
                            <Star size={8} className="fill-[#00E054] text-[#00E054]" />
                            <span className="text-[9px] font-bold text-white tabular-nums">{m.rating.toFixed(1)}</span>
                          </div>
                          {isSeen && (
                            <div className="absolute top-1 left-1 bg-black/80 p-0.5 rounded-[2px]" title="Watched">
                              <Eye size={9} className="text-[#00E054]" />
                            </div>
                          )}
                        </div>
                        <div className="p-1.5 flex-1 flex flex-col justify-between gap-1">
                          <div>
                            <p
                              onClick={() => onSelectMovie(m.id)}
                              className="text-[10px] font-bold text-white truncate cursor-pointer hover:text-[#40BCF4] transition-colors"
                              title={m.title}
                            >
                              {m.title}
                            </p>
                            <p className="text-[9px] text-[#678] flex items-center gap-1 tabular-nums">
                              <span>{m.year}</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-0.5"><Clock size={8} />{m.runtime}m</span>
                            </p>
                          </div>
                          <button
                            onClick={() => onAddWatchlist(m.id)}
                            className={`w-full py-1 rounded-[3px] text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                              inList
                                ? 'bg-[#40BCF4]/15 text-[#40BCF4] border border-[#40BCF4]/40'
                                : 'bg-[#2C3440]/80 hover:bg-[#00E054] hover:text-[#14181C] text-[#9AB]'
                            }`}
                          >
                            {inList ? <><Check size={9} /> Saved</> : <><Bookmark size={9} /> Watchlist</>}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="bg-[#2C3440]/75 border border-white/5 rounded-[6px] px-3.5 py-2.5 text-xs text-[#9AB] w-fit flex items-center gap-2">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF8000] animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E054] animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#40BCF4] animate-pulse" />
              </span>
              <span>Curating picks…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* One-Click Prompt Chips */}
        <div className="px-4 py-2.5 border-t border-[#2C3440] bg-[#181D23] flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map(qp => (
            <button
              key={qp}
              onClick={() => handleSend(qp)}
              className="px-2.5 py-1 rounded-[3px] bg-[#2C3440]/70 hover:bg-[#445566] border border-white/5 text-[11px] font-medium text-[#CDD8E3] hover:text-white whitespace-nowrap transition-colors cursor-pointer"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-[#14181C] border-t border-[#2C3440] flex items-center gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask by genre, director, actor, mood, or film..."
            className="flex-1 bg-[#2C3440]/60 border border-[#445566]/50 rounded-[4px] px-3 py-2 text-xs text-white placeholder-[#7D8C9D] focus:bg-[#1C2228] focus:border-[#00E054] focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-2 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] disabled:opacity-40 transition-colors cursor-pointer"
            aria-label="Send message"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
