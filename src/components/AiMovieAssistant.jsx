import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, RotateCcw, Bookmark, Check, Star, Clock, Eye } from 'lucide-react';
import { CineLogLogo } from './CineLogLogo.jsx';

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
    text: `Hey ${firstName}! I'm CineBot. Ask me for film recommendations, trivia, director insights, or anything across CineLog's ${movies.length}-film catalog.`,
    recommendedIds: []
  });

  const [messages, setMessages] = useState([createWelcome]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const quickPrompts = [
    currentUser ? 'Pick 3 films for my taste tonight' : 'Recommend 3 films for tonight',
    'Movies like Interstellar',
    'Short thrillers under 125m',
    'Tell me about Studio Ghibli classics',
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
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    const compactCatalog = movies
      .map((m) => `${m.id}:${m.title}(${m.year},${m.genres[0] || 'Film'})`)
      .join(' | ');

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
        ? data.movieIds.filter((id) => movies.some((m) => m.id === id)).slice(0, 3)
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
          text: `CineBot couldn't reach the backend right now (${err?.message || 'network error'}). Please try again in a moment.`,
          recommendedIds: []
        }
      ]);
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
                  <Sparkles size={9} /> Gemini AI
                </span>
              </h3>
              <p className="text-[11px] text-[#7D8C9D]">Backend Concierge • {movies.length} films indexed</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleReset}
              title="Reset conversation"
              className="p-1.5 rounded-[4px] text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60 transition-colors cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={onClose}
              title="Close"
              className="p-1.5 rounded-[4px] text-[#7D8C9D] hover:text-white hover:bg-[#2C3440]/60 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {messages.map((msg) => (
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

              {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                <div className="mt-2.5 grid grid-cols-3 gap-2 w-full">
                  {msg.recommendedIds.map((id) => {
                    const m = movies.find((item) => item.id === id);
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
              <span>Thinking…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* One-Click Prompt Chips */}
        <div className="px-4 py-2.5 border-t border-[#2C3440] bg-[#181D23] flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((qp) => (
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
            placeholder="Ask CineBot anything about cinema..."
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
