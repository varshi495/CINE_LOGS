import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, List, Search, X } from 'lucide-react';
import { MoviePosterCard } from './MoviePosterCard.jsx';

const PAGE_SIZE = 48;

export function ListExplorerModal({
  collection,
  movies,
  userLogs,
  watchlist,
  onClose,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist
}) {
  const [filterQuery, setFilterQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setFilterQuery('');
    setVisibleCount(PAGE_SIZE);
    setShowScrollTop(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [collection?.id]);

  // Lock background page scroll while modal is open and support Escape to close
  useEffect(() => {
    if (!collection) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [collection, onClose]);

  const rankedMovies = useMemo(() => {
    if (!collection) return [];
    const byId = new Map(movies.map((m) => [m.id, m]));
    return (collection.movieIds || [])
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((movie, idx) => ({ movie, rank: idx + 1 }));
  }, [collection, movies]);

  const filteredMovies = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return rankedMovies;
    return rankedMovies.filter(({ movie }) => {
      const title = (movie.title || '').toLowerCase();
      const director = (movie.director || '').toLowerCase();
      const year = String(movie.year || '');
      const genres = Array.isArray(movie.genres) ? movie.genres.join(' ').toLowerCase() : '';
      return title.includes(q) || director.includes(q) || year.includes(q) || genres.includes(q);
    });
  }, [rankedMovies, filterQuery]);

  if (!collection) return null;

  const visibleMovies = filteredMovies.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredMovies.length - visibleCount);

  const handleScroll = (e) => {
    const el = e.currentTarget;
    setShowScrollTop(el.scrollTop > 400);
    if (remainingCount > 0 && el.scrollHeight - el.scrollTop - el.clientHeight < 320) {
      setVisibleCount((prev) => Math.min(filteredMovies.length, prev + PAGE_SIZE));
    }
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={collection.title}
        className="bg-[#1C2228] border border-[#2C3440] rounded-[8px] w-full max-w-6xl h-[94vh] sm:h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-fade-up"
      >
        <div
          className={`shrink-0 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#2C3440] bg-gradient-to-r ${
            collection.accent || 'from-[#00E054]/20 to-[#1C2228]'
          } flex items-start justify-between gap-4`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#00E054] mb-1">
              <List size={12} className="shrink-0" />
              <span className="truncate">Curated List • {collection.curator || 'CineLog Member'}</span>
            </div>
            <h2 className="font-editorial text-lg sm:text-2xl font-bold text-white leading-snug">
              {collection.title}
            </h2>
            {collection.description && (
              <p className="text-xs text-[#9AB] mt-1 max-w-3xl line-clamp-2">
                {collection.description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-2 rounded-[4px] bg-[#14181C]/80 text-[#9AB] hover:text-white cursor-pointer transition-colors"
            aria-label="Close list"
          >
            <X size={18} />
          </button>
        </div>

        {rankedMovies.length > 0 && (
          <div className="shrink-0 px-4 py-2.5 sm:px-6 border-b border-[#2C3440] bg-[#14181C]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#678]" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => {
                  setFilterQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                  if (scrollRef.current) scrollRef.current.scrollTop = 0;
                }}
                placeholder="Filter films in this list by title, director, year..."
                className="w-full bg-[#1C2228] border border-[#2C3440] rounded-[4px] pl-8 pr-8 py-1.5 text-xs text-white placeholder-[#567] focus:outline-none focus:border-[#00E054]"
              />
              {filterQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterQuery('');
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#678] hover:text-white cursor-pointer"
                  aria-label="Clear filter"
                >
                  <X size={13} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#9AB] font-medium">
              <span>
                Showing <span className="text-white font-semibold">{visibleMovies.length}</span> of{' '}
                <span className="text-white font-semibold">{filteredMovies.length}</span> films
                {filterQuery.trim() && filteredMovies.length !== rankedMovies.length
                  ? ` (${rankedMovies.length} total)`
                  : ''}
              </span>
              {remainingCount > 0 && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredMovies.length)}
                  className="text-[11px] font-bold text-[#00E054] hover:underline cursor-pointer"
                >
                  Show all
                </button>
              )}
            </div>
          </div>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {rankedMovies.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#678]">
              No films added to this list yet. Open any movie page and click "Add to lists…".
            </div>
          ) : filteredMovies.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#678]">
              No films match &ldquo;{filterQuery}&rdquo; in this list.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
                {visibleMovies.map(({ movie, rank }) => (
                  <div key={movie.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#678] px-0.5">
                      <span>#{rank}</span>
                      <span className="text-[#00E054]">{movie.rating.toFixed(1)} ★</span>
                    </div>
                    <MoviePosterCard
                      movie={movie}
                      userLog={userLogs[movie.id]}
                      inWatchlist={watchlist.includes(movie.id)}
                      onSelect={(id) => {
                        onClose();
                        onSelectMovie(id);
                      }}
                      onToggleWatched={onToggleWatched}
                      onToggleWatchlist={onToggleWatchlist}
                    />
                  </div>
                ))}
              </div>
              {remainingCount > 0 && (
                <div className="mt-8 pb-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-4 py-2 rounded-[4px] bg-[#2C3440] hover:bg-[#384352] text-xs font-semibold text-white transition cursor-pointer"
                  >
                    Load {Math.min(PAGE_SIZE, remainingCount)} More ({remainingCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredMovies.length)}
                    className="px-4 py-2 rounded-[4px] border border-[#2C3440] hover:border-[#00E054]/60 text-xs font-medium text-[#9AB] hover:text-white transition cursor-pointer"
                  >
                    Show All
                  </button>
                </div>
              )}
            </>
          )}

          {showScrollTop && (
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="sticky bottom-3 ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2C3440]/95 hover:bg-[#00E054] text-white hover:text-[#14181C] border border-white/10 shadow-lg text-[11px] font-bold cursor-pointer transition-colors"
              aria-label="Scroll to top"
            >
              <ArrowUp size={13} /> Top
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
