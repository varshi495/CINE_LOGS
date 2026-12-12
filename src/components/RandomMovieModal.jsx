import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Dices,
  ExternalLink,
  Eye,
  Film,
  Shuffle,
  Star,
  X
} from 'lucide-react';
import { GENRES } from '../data/seedData.js';

const DECADES = [
  { id: 'all', label: 'Any Era' },
  { id: '2020s', label: '2020s' },
  { id: '2010s', label: '2010s' },
  { id: '2000s', label: '2000s' },
  { id: 'classic', label: 'Pre-2000' }
];

function matchesDecade(year, decade) {
  if (decade === 'all') return true;
  if (decade === '2020s') return year >= 2020;
  if (decade === '2010s') return year >= 2010 && year < 2020;
  if (decade === '2000s') return year >= 2000 && year < 2010;
  if (decade === 'classic') return year < 2000;
  return true;
}

export function RandomMovieModal({
  movies,
  userLogs,
  watchlist,
  suspendKeyboard = false,
  onClose,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist
}) {
  const [genreFilter, setGenreFilter] = useState('All');
  const [decadeFilter, setDecadeFilter] = useState('all');
  const [unwatchedOnly, setUnwatchedOnly] = useState(false);
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [watchlistOnly, setWatchlistOnly] = useState(false);
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const [rolling, setRolling] = useState(false);

  const pool = useMemo(() => {
    const wlSet = new Set(watchlist || []);
    return (movies || []).filter((m) => {
      if (genreFilter !== 'All' && !(m.genres || []).includes(genreFilter)) return false;
      if (!matchesDecade(m.year, decadeFilter)) return false;
      if (unwatchedOnly && userLogs?.[m.id]?.watched) return false;
      if (topRatedOnly && Number(m.rating || 0) < 4.0) return false;
      if (watchlistOnly && !wlSet.has(m.id)) return false;
      return true;
    });
  }, [movies, genreFilter, decadeFilter, unwatchedOnly, topRatedOnly, watchlistOnly, userLogs, watchlist]);

  const pickNextMovie = useCallback(
    (sourcePool, seenIds = []) => {
      if (!sourcePool.length) return null;
      const seenSet = new Set(seenIds.slice(-Math.min(25, Math.max(1, sourcePool.length - 1))));
      const candidates = sourcePool.filter((m) => !seenSet.has(m.id));
      const activePool = candidates.length > 0 ? candidates : sourcePool;
      const picked = activePool[Math.floor(Math.random() * activePool.length)];
      return picked?.id || null;
    },
    []
  );

  // Pick initial movie or re-roll only when explicit filter settings change
  useEffect(() => {
    const nextId = pickNextMovie(pool, []);
    if (nextId) {
      setHistory([nextId]);
      setCursor(0);
    } else {
      setHistory([]);
      setCursor(-1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [genreFilter, decadeFilter, unwatchedOnly, topRatedOnly, watchlistOnly, movies?.length]);

  const handleNext = useCallback(() => {
    if (!pool.length) return;
    setRolling(true);
    window.setTimeout(() => setRolling(false), 260);

    // If stepping forward in existing history, reuse it; otherwise roll a fresh pick
    if (cursor >= 0 && cursor < history.length - 1) {
      setCursor((c) => c + 1);
      return;
    }
    const nextId = pickNextMovie(pool, history);
    if (!nextId) return;
    setHistory((prev) => [...prev.slice(-49), nextId]);
    setCursor((prev) => Math.min(49, prev + 1));
  }, [pool, cursor, history, pickNextMovie]);

  const handlePrev = useCallback(() => {
    if (cursor > 0) {
      setCursor((c) => c - 1);
    }
  }, [cursor]);

  // Lock background scroll and bind keyboard shortcuts when RandomMovieModal is topmost
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (suspendKeyboard) return;
      const tag = document.activeElement?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'ArrowRight' || (e.key === ' ' && tag !== 'BUTTON')) {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [suspendKeyboard, handleNext, handlePrev]);

  const currentMovie = useMemo(() => {
    const currentId = cursor >= 0 ? history[cursor] : null;
    if (!currentId) return null;
    return movies.find((m) => m.id === currentId) || null;
  }, [movies, history, cursor]);

  const currentLog = currentMovie ? userLogs?.[currentMovie.id] : null;
  const inWatchlist = currentMovie ? (watchlist || []).includes(currentMovie.id) : false;
  const activeBgSrc = currentMovie ? currentMovie.backdrop || currentMovie.poster : '';

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-hidden"
    >
      {/* Dynamic Full-Viewport Ambient Background matching current suggested movie */}
      {currentMovie && activeBgSrc && (
        <div key={`viewport-bg-${currentMovie.id}`} className="pointer-events-none fixed inset-0 overflow-hidden">
          <img
            src={activeBgSrc}
            alt=""
            onError={(e) => {
              if (currentMovie.poster && e.currentTarget.src !== currentMovie.poster) {
                e.currentTarget.src = currentMovie.poster;
              }
            }}
            className="w-full h-full object-cover opacity-25 blur-2xl scale-110 transition-opacity duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-black/85" />
        </div>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Random Movie Suggester"
        className="relative z-10 bg-[#1C2228]/95 border border-[#2C3440] rounded-[8px] w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-fade-up"
      >
        {/* Modal Header */}
        <div className="shrink-0 px-4 py-3.5 sm:px-6 border-b border-[#2C3440] bg-gradient-to-r from-[#FF8000]/15 via-[#1C2228] to-[#00E054]/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[6px] bg-[#00E054]/15 border border-[#00E054]/40 flex items-center justify-center text-[#00E054] shrink-0">
              <Dices size={17} className={rolling ? 'animate-spin' : ''} />
            </div>
            <div className="min-w-0">
              <h2 className="font-editorial text-base sm:text-lg font-bold text-white leading-tight truncate">
                Random Movie Suggester
              </h2>
              <p className="text-[11px] text-[#9AB]">
                {pool.length} matching {pool.length === 1 ? 'film' : 'films'} in pool
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-[4px] bg-[#14181C]/70 text-[#9AB] hover:text-white cursor-pointer transition-colors"
            aria-label="Close suggester"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="shrink-0 px-4 py-3 sm:px-6 border-b border-[#2C3440] bg-[#14181C]/75 flex flex-wrap items-center gap-2">
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            aria-label="Filter by genre"
            className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] px-2.5 py-1.5 text-xs text-white focus:border-[#00E054] focus:outline-none cursor-pointer"
          >
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g === 'All' ? 'All Genres' : g}
              </option>
            ))}
          </select>

          <select
            value={decadeFilter}
            onChange={(e) => setDecadeFilter(e.target.value)}
            aria-label="Filter by era"
            className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] px-2.5 py-1.5 text-xs text-white focus:border-[#00E054] focus:outline-none cursor-pointer"
          >
            {DECADES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setTopRatedOnly((v) => !v)}
            className={`px-2.5 py-1.5 rounded-[4px] text-[11px] font-bold border transition-colors cursor-pointer ${
              topRatedOnly
                ? 'bg-[#00E054]/20 border-[#00E054] text-[#00E054]'
                : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
            }`}
          >
            4.0★+ Only
          </button>

          <button
            type="button"
            onClick={() => setUnwatchedOnly((v) => !v)}
            className={`px-2.5 py-1.5 rounded-[4px] text-[11px] font-bold border transition-colors cursor-pointer ${
              unwatchedOnly
                ? 'bg-[#40BCF4]/20 border-[#40BCF4] text-[#40BCF4]'
                : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
            }`}
          >
            Unwatched Only
          </button>

          {watchlist && watchlist.length > 0 && (
            <button
              type="button"
              onClick={() => setWatchlistOnly((v) => !v)}
              className={`px-2.5 py-1.5 rounded-[4px] text-[11px] font-bold border transition-colors cursor-pointer ${
                watchlistOnly
                  ? 'bg-[#FF8000]/20 border-[#FF8000] text-[#FF8000]'
                  : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
              }`}
            >
              From Watchlist ({watchlist.length})
            </button>
          )}
        </div>

        {/* Movie Recommendation Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {!currentMovie ? (
            <div className="py-16 px-6 text-center space-y-3">
              <Film size={36} className="mx-auto text-[#678]" />
              <p className="text-sm font-semibold text-white">No movies match these filters</p>
              <p className="text-xs text-[#9AB]">
                Try broadening the genre, era, or watchlist filter to roll another recommendation.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGenreFilter('All');
                  setDecadeFilter('all');
                  setUnwatchedOnly(false);
                  setTopRatedOnly(false);
                  setWatchlistOnly(false);
                }}
                className="px-4 py-2 rounded-[4px] bg-[#00E054] text-[#14181C] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div key={currentMovie.id} className="relative animate-fade-up">
              {/* Movie Backdrop Banner */}
              <div className="relative h-40 sm:h-52 overflow-hidden bg-[#14181C]">
                {activeBgSrc && (
                  <img
                    key={`banner-${currentMovie.id}`}
                    src={activeBgSrc}
                    alt=""
                    onError={(e) => {
                      if (currentMovie.poster && e.currentTarget.src !== currentMovie.poster) {
                        e.currentTarget.src = currentMovie.poster;
                      } else {
                        e.currentTarget.style.display = 'none';
                      }
                    }}
                    className="w-full h-full object-cover object-center opacity-65 scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C2228] via-[#1C2228]/45 to-transparent" />
              </div>

              <div className="px-4 sm:px-6 pb-5 -mt-20 sm:-mt-24 relative z-10 flex flex-col sm:flex-row gap-5">
                {/* Poster */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectMovie(currentMovie.id);
                  }}
                  className="w-32 sm:w-44 aspect-[2/3] rounded-[6px] overflow-hidden ring-2 ring-white/15 hover:ring-[#00E054] shadow-2xl shrink-0 mx-auto sm:mx-0 transition-all cursor-pointer group"
                >
                  <img
                    key={`poster-${currentMovie.id}`}
                    src={currentMovie.poster}
                    alt={currentMovie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>

                {/* Details */}
                <div className="flex-1 min-w-0 sm:pt-12 space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#9AB] mb-1">
                      <span className="font-bold text-white">{currentMovie.year}</span>
                      <span>•</span>
                      <span>Directed by <strong className="text-[#CBD5E1]">{currentMovie.director}</strong></span>
                      {currentMovie.runtime && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> {currentMovie.runtime}m
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
                      {currentMovie.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-[#00E054]/15 border border-[#00E054]/40 text-[#00E054] text-xs font-extrabold">
                        <Star size={12} className="fill-[#00E054]" /> {Number(currentMovie.rating || 0).toFixed(1)}
                      </span>
                      {(currentMovie.genres || []).map((g) => (
                        <span
                          key={g}
                          className="px-2 py-0.5 rounded-[3px] bg-[#2C3440] text-[11px] font-semibold text-[#CBD5E1]"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  {currentMovie.tagline && (
                    <p className="text-xs italic text-[#00E054]/90 font-medium">
                      &ldquo;{currentMovie.tagline}&rdquo;
                    </p>
                  )}

                  <p className="text-xs sm:text-sm text-[#9AB] leading-relaxed line-clamp-4">
                    {currentMovie.synopsis}
                  </p>

                  {currentMovie.cast && currentMovie.cast.length > 0 && (
                    <p className="text-[11px] text-[#678]">
                      Starring: <span className="text-[#9AB]">{currentMovie.cast.slice(0, 4).join(', ')}</span>
                    </p>
                  )}

                  {/* Quick Movie Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(currentMovie.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-xs font-bold border transition-colors cursor-pointer ${
                        inWatchlist
                          ? 'bg-[#40BCF4]/20 border-[#40BCF4] text-[#40BCF4]'
                          : 'bg-[#2C3440]/80 border-white/10 text-[#CBD5E1] hover:text-white'
                      }`}
                    >
                      {inWatchlist ? <Check size={13} /> : <Bookmark size={13} />}
                      {inWatchlist ? 'In Watchlist' : 'Watchlist'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWatched(currentMovie.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-xs font-bold border transition-colors cursor-pointer ${
                        currentLog?.watched
                          ? 'bg-[#00E054]/20 border-[#00E054] text-[#00E054]'
                          : 'bg-[#2C3440]/80 border-white/10 text-[#CBD5E1] hover:text-white'
                      }`}
                    >
                      <Eye size={13} />
                      {currentLog?.watched ? 'Watched' : 'Mark Watched'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectMovie(currentMovie.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#2C3440] hover:bg-[#3A4554] text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      View Film &amp; Trailer <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer with Previous & Prominent Next Movie Controls */}
        <div className="shrink-0 px-4 py-3 sm:px-6 border-t border-[#2C3440] bg-[#14181C]/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={cursor <= 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#2C3440] hover:bg-[#384352] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} /> Previous
            </button>
            <span className="hidden sm:inline text-[11px] text-[#678]">
              Tip: press <kbd className="px-1.5 py-0.5 rounded bg-[#2C3440] text-[#9AB] font-mono">→</kbd> for next film
            </span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={pool.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] disabled:opacity-40 text-[#14181C] font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#00E054]/20 transition-all cursor-pointer"
          >
            <Shuffle size={14} className={rolling ? 'animate-spin' : ''} />
            Next Movie
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
