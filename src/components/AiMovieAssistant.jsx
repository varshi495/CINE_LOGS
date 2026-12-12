import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Bookmark,
  Check,
  Star,
  Clock,
  Eye,
  Film,
  RefreshCw
} from 'lucide-react';
import { CineLogLogo } from './CineLogLogo.jsx';

function FormattedText({ text }) {
  // Render simple inline **bold** segments cleanly without raw markdown asterisks
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={idx} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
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
  const firstName = currentUser ? currentUser.name.split(' ')[0] : 'cinephile';
  const createWelcome = () => ({
    id: `welcome_${Date.now()}`,
    role: 'assistant',
    text: `Welcome back, ${firstName}. Tell me your mood, a director you admire, or a film you loved—I'll pull picks straight from CineLog's ${movies.length}-film archive.`,
    recommendedIds: []
  });

  const [messages, setMessages] = useState([createWelcome]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const quickPrompts = [
    currentUser ? 'Pick 3 films for my taste tonight' : 'Recommend 3 films for tonight',
    'Movies like Interstellar',
    'Short thrillers under 125m',
    'Studio Ghibli classics',
    'Best Letterboxd Top 250 picks'
  ];

  const handleReset = () => {
    setMessages([createWelcome()]);
    setInput('');
    inputRef.current?.focus();
  };

  const handleSend = async (promptText) => {
    const queryText = (promptText || input).trim();
    if (!queryText || loading) return;

    const userMsg = { id: `u_${Date.now()}`, role: 'user', text: queryText };
    const nextHistory = [...messages.filter((m) => !m.isError), userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    const qTokens = queryText
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    const rankedMovies = [...movies].sort((a, b) => {
      const hayA = `${a.title} ${a.director} ${(a.genres || []).join(' ')} ${(a.cast || []).join(' ')} ${a.synopsis || ''} ${a.year} ${a.runtime || ''}m`.toLowerCase();
      const hayB = `${b.title} ${b.director} ${(b.genres || []).join(' ')} ${(b.cast || []).join(' ')} ${b.synopsis || ''} ${b.year} ${b.runtime || ''}m`.toLowerCase();
      const hitsA = qTokens.reduce((acc, tok) => acc + (hayA.includes(tok) ? 10 : 0), 0);
      const hitsB = qTokens.reduce((acc, tok) => acc + (hayB.includes(tok) ? 10 : 0), 0);
      const scoreA = hitsA + (a.trending ? 2 : 0) + (a.rating || 0) * 0.4;
      const scoreB = hitsB + (b.trending ? 2 : 0) + (b.rating || 0) * 0.4;
      return scoreB - scoreA;
    });

    const compactCatalog = rankedMovies
      .map(
        (m) =>
          `${m.id}:${m.title}(${m.year},${(m.genres || []).slice(0, 2).join('/') || 'Film'},${m.runtime || 0}m,${Number(m.rating || 0).toFixed(1)},${m.director || ''})`
      )
      .join('|');

    const watchedTitles = Object.keys(userLogs || {})
      .filter((id) => userLogs[id]?.watched)
      .map((id) => movies.find((m) => m.id === id)?.title)
      .filter(Boolean);

    const convoMessages = nextHistory
      .filter((m) => !String(m.id || '').startsWith('welcome'))
      .slice(-8)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        text: m.text
      }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          messages: convoMessages,
          catalog: compactCatalog,
          watchedTitles
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.reply) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }

      const validIds = Array.isArray(data.movieIds)
        ? data.movieIds
            .map((raw) => {
              const token = String(raw || '').trim().toLowerCase();
              return movies.find(
                (m) => m.id.toLowerCase() === token || m.title.toLowerCase() === token
              )?.id;
            })
            .filter(Boolean)
            .slice(0, 3)
        : [];

      setMessages((prev) => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          recommendedIds: validIds
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          isError: true,
          retryQuery: queryText,
          text: `Couldn't reach CineBot's backend right now (${err?.message || 'network error'}).`,
          recommendedIds: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const hasUserTurns = messages.some((m) => m.role === 'user');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#161B21] border-l border-[#2C3440] w-full max-w-[440px] h-full flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.85)] relative"
      >
        {/* Top Letterboxd Tri-Color Hairline Accent */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#FF8000] via-[#00E054] to-[#40BCF4] shrink-0" />

        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#2C3440]/90 flex items-center justify-between bg-[#14181C]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <CineLogLogo size="sm" showWordmark={false} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white tracking-tight">CineBot</h3>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#00E054]/12 text-[#00E054] border border-[#00E054]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E054] animate-pulse" />
                  Gemini AI
                </span>
              </div>
              <p className="text-[11px] text-[#7D8C9D] flex items-center gap-1.5 mt-0.5">
                <Film size={10} className="text-[#40BCF4]" />
                <span>{movies.length} curated films indexed</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleReset}
              title="New conversation"
              className="p-2 rounded-[6px] text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60 transition-colors cursor-pointer"
              aria-label="New conversation"
            >
              <RotateCcw size={15} />
            </button>
            <button
              onClick={onClose}
              title="Close (Esc)"
              className="p-2 rounded-[6px] text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60 transition-colors cursor-pointer"
              aria-label="Close CineBot"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 bg-gradient-to-b from-[#161B21] to-[#13171C]">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const cardGridClass =
              msg.recommendedIds?.length === 1
                ? 'grid-cols-1 max-w-[200px]'
                : msg.recommendedIds?.length === 2
                  ? 'grid-cols-2 max-w-[300px]'
                  : 'grid-cols-3 w-full';

            return (
              <div
                key={msg.id}
                className={`flex flex-col animate-fade-up ${isUser ? 'items-end' : 'items-start'}`}
              >
                {!isUser && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#678] mb-1.5 px-1 flex items-center gap-1">
                    <Sparkles size={9} className="text-[#00E054]" />
                    CineBot
                  </span>
                )}

                <div
                  className={`max-w-[88%] px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                    isUser
                      ? 'rounded-2xl rounded-br-[4px] bg-gradient-to-br from-[#00E054] to-[#00C449] text-[#0D1317] font-bold'
                      : msg.isError
                        ? 'rounded-2xl rounded-bl-[4px] bg-[#EF4444]/10 text-[#FCA5A5] border border-[#EF4444]/30'
                        : 'rounded-2xl rounded-bl-[4px] bg-[#222A34] text-[#DFE6EE] border border-white/[0.07]'
                  }`}
                >
                  {isUser ? msg.text : <FormattedText text={msg.text} />}
                  {msg.isError && msg.retryQuery && (
                    <button
                      onClick={() => handleSend(msg.retryQuery)}
                      className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#2C3440] hover:bg-[#445566] text-[11px] font-bold text-white transition-colors cursor-pointer"
                    >
                      <RefreshCw size={11} />
                      Retry
                    </button>
                  )}
                </div>

                {/* Clickable Film Recommendation Cards */}
                {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                  <div className={`mt-3 grid gap-2.5 ${cardGridClass}`}>
                    {msg.recommendedIds.map((id) => {
                      const m = movies.find((item) => item.id === id);
                      if (!m) return null;
                      const inList = watchlist.includes(m.id);
                      const isSeen = Boolean(userLogs?.[m.id]?.watched);
                      return (
                        <div
                          key={m.id}
                          className="bg-[#1B222A] border border-[#2C3440] hover:border-[#00E054]/70 rounded-[6px] overflow-hidden group transition-all duration-200 flex flex-col shadow-md"
                        >
                          <div
                            onClick={() => onSelectMovie(m.id)}
                            className="relative aspect-[2/3] cursor-pointer overflow-hidden bg-[#14181C]"
                          >
                            <img
                              src={m.poster}
                              alt={m.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                            <div className="absolute top-1.5 right-1.5 bg-black/80 backdrop-blur-sm px-1.5 py-0.5 rounded-[3px] flex items-center gap-0.5 ring-1 ring-white/10">
                              <Star size={8} className="fill-[#00E054] text-[#00E054]" />
                              <span className="text-[9px] font-bold text-white tabular-nums">
                                {m.rating.toFixed(1)}
                              </span>
                            </div>
                            {isSeen && (
                              <div
                                className="absolute top-1.5 left-1.5 bg-black/80 backdrop-blur-sm p-1 rounded-[3px] ring-1 ring-white/10"
                                title="Watched"
                              >
                                <Eye size={9} className="text-[#00E054]" />
                              </div>
                            )}
                          </div>
                          <div className="p-2 flex-1 flex flex-col justify-between gap-1.5">
                            <div>
                              <p
                                onClick={() => onSelectMovie(m.id)}
                                className="text-[11px] font-bold text-white truncate cursor-pointer hover:text-[#40BCF4] transition-colors"
                                title={m.title}
                              >
                                {m.title}
                              </p>
                              <p className="text-[9px] text-[#7D8C9D] flex items-center gap-1 tabular-nums mt-0.5">
                                <span>{m.year}</span>
                                <span>•</span>
                                <span className="inline-flex items-center gap-0.5">
                                  <Clock size={8} />
                                  {m.runtime}m
                                </span>
                              </p>
                            </div>
                            <button
                              onClick={() => onAddWatchlist(m.id)}
                              className={`w-full py-1 rounded-[4px] text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                                inList
                                  ? 'bg-[#40BCF4]/15 text-[#40BCF4] border border-[#40BCF4]/40'
                                  : 'bg-[#2C3440]/90 hover:bg-[#00E054] hover:text-[#14181C] text-[#A8B7C7]'
                              }`}
                            >
                              {inList ? (
                                <>
                                  <Check size={9} /> Saved
                                </>
                              ) : (
                                <>
                                  <Bookmark size={9} /> Watchlist
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex flex-col items-start animate-fade-up">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#678] mb-1.5 px-1 flex items-center gap-1">
                <Sparkles size={9} className="text-[#00E054]" />
                CineBot
              </span>
              <div className="bg-[#222A34] border border-white/[0.07] rounded-2xl rounded-bl-[4px] px-4 py-2.5 text-xs text-[#9AB] flex items-center gap-2.5">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF8000] animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E054] animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#40BCF4] animate-bounce" />
                </span>
                <span>Curating your response…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Starter / Quick Prompt Chips */}
        <div className="px-4 py-2.5 border-t border-[#2C3440]/80 bg-[#181D24]">
          {!hasUserTurns && (
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#678] mb-2">
              Try asking
            </p>
          )}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => handleSend(qp)}
                disabled={loading}
                className="px-2.5 py-1 rounded-full bg-[#222A34] hover:bg-[#2C3644] hover:border-[#00E054]/50 border border-white/[0.08] text-[11px] font-medium text-[#CDD8E3] hover:text-white whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {/* Polished Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-[#14181C] border-t border-[#2C3440]"
        >
          <div className="flex items-center gap-2 bg-[#1D242C] border border-[#2C3440] focus-within:border-[#00E054]/80 focus-within:ring-2 focus-within:ring-[#00E054]/15 rounded-xl p-1.5 transition-all">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for films, moods, directors, trivia..."
              className="flex-1 bg-transparent px-2.5 py-1.5 text-xs text-white placeholder-[#7D8C9D] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-3 py-1.5 rounded-lg bg-[#00E054] hover:bg-[#00c449] text-[#0D1317] font-bold text-xs flex items-center gap-1 disabled:opacity-35 transition-colors cursor-pointer shrink-0"
              aria-label="Send message"
            >
              <Send size={13} />
            </button>
          </div>
          <p className="text-[10px] text-[#567] mt-1.5 px-1 flex justify-between">
            <span>Enter to send • Esc to close</span>
            <span>Powered by Gemini AI</span>
          </p>
        </form>
      </div>
    </div>
  );
}
