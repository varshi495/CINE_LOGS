import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import {
  ChevronLeft,
  Play,
  Eye,
  Heart,
  Bookmark,
  List,
  Check,
  X,
  Plus,
  Clock
} from 'lucide-react';
import { InteractiveStarInput } from '../components/StarRating.jsx';
import { ReviewCard } from '../components/ReviewCard.jsx';

export function MovieDetailPage({
  movie,
  allMovies,
  reviews,
  userLog,
  inWatchlist,
  customLists,
  currentUser,
  onBack,
  onSelectMovie,
  onToggleWatched,
  onToggleLike,
  onRate,
  onToggleWatchlist,
  onOpenLogModal,
  onLikeReview,
  onCommentReview,
  onReportReview,
  onAddToCustomList,
  onViewUser
}) {
  const [showTrailer, setShowTrailer] = useState(false);
  const [resolvedTrailerId, setResolvedTrailerId] = useState('');
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [trailerError, setTrailerError] = useState(false);
  const [listDropdownOpen, setListDropdownOpen] = useState(false);
  const [infoTab, setInfoTab] = useState('cast'); // 'cast' | 'crew' | 'genres' | 'details'
  const trailerRef = useRef(null);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
  }, [movie.id]);

  useEffect(() => {
    setShowTrailer(false);
    setResolvedTrailerId('');
    setTrailerLoading(false);
    setTrailerError(false);
  }, [movie.id]);

  const activeTrailerId = movie.trailerId || resolvedTrailerId;

  const handleToggleTrailer = async () => {
    if (showTrailer) {
      setShowTrailer(false);
      return;
    }
    setShowTrailer(true);
    window.setTimeout(() => {
      trailerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    if (activeTrailerId || trailerLoading) return;

    setTrailerLoading(true);
    setTrailerError(false);
    try {
      const res = await fetch(
        `/api/trailer?title=${encodeURIComponent(movie.title)}&year=${encodeURIComponent(movie.year || '')}`
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.videoId) {
        throw new Error('Trailer unavailable');
      }
      setResolvedTrailerId(data.videoId);
    } catch {
      setTrailerError(true);
    } finally {
      setTrailerLoading(false);
    }
  };

  const isWatched = Boolean(userLog?.watched);
  const isLiked = Boolean(userLog?.liked);
  const userRating = userLog?.rating || 0;

  const histogram = useMemo(() => {
    const r = movie.rating || 4.3;
    if (r >= 4.6) return [2, 4, 10, 27, 57];
    if (r >= 4.4) return [3, 6, 14, 30, 47];
    return [5, 9, 19, 32, 35];
  }, [movie.rating]);

  const relatedMovies = useMemo(() => {
    const baseGenres = movie.genres || [];
    return allMovies
      .filter(m => m.id !== movie.id)
      .map(m => {
        const mGenres = m.genres || [];
        const sharedGenres = mGenres.filter(g => baseGenres.includes(g)).length;
        const sameDirector = m.director === movie.director ? 2 : 0;
        return { ...m, relScore: sharedGenres * 2 + sameDirector + (m.rating || 0) * 0.2 };
      })
      .filter(m => m.relScore >= 2)
      .sort((a, b) => b.relScore - a.relScore)
      .slice(0, 6);
  }, [allMovies, movie]);

  return (
    <div className="animate-fade-up">
      {/* FULL-BLEED LETTERBOXD BACKDROP */}
      <div className="relative w-full h-[260px] sm:h-[400px] overflow-hidden bg-[#14181C]">
        <div className="max-w-[1280px] mx-auto h-full relative">
          <img
            src={movie.backdrop || movie.poster}
            alt={movie.title}
            onError={(e) => {
              if (movie.poster && e.currentTarget.src !== movie.poster) {
                e.currentTarget.src = movie.poster;
              } else {
                e.currentTarget.style.display = 'none';
              }
            }}
            className="w-full h-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14181C] via-[#14181C]/35 to-[#14181C]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#14181C] via-transparent to-[#14181C]" />
        </div>

        <button
          onClick={onBack}
          className="absolute top-4 left-4 sm:left-8 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] bg-black/55 hover:bg-black/80 border border-white/15 text-xs font-bold text-[#DDE4EC] backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} /> Films
        </button>
      </div>

      {/* 3-COLUMN LETTERBOXD FILM LAYOUT */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-28 sm:-mt-48 relative z-10 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* COL 1: STICKY POSTER + TRAILER */}
          <div className="md:col-span-3 max-w-[220px] mx-auto md:mx-0 w-full space-y-3">
            <div className="rounded-[4px] overflow-hidden ring-1 ring-white/20 shadow-2xl shadow-black/70 bg-[#1C2228]">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full aspect-[2/3] object-cover"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#9AB] px-1">
              <span className="flex items-center gap-1">
                <Eye size={12} className="text-[#00E054]" />
                {(movie.ratingCount * 1.4 / 1000).toFixed(1)}k
              </span>
              <span className="flex items-center gap-1">
                <Heart size={12} className="fill-[#FF8000] text-[#FF8000]" />
                {(movie.ratingCount * 0.45 / 1000).toFixed(1)}k
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} className="text-[#40BCF4]" />
                {movie.runtime}m
              </span>
            </div>

            <button
              onClick={handleToggleTrailer}
              className="w-full py-2 rounded-[4px] bg-[#2C3440] hover:bg-[#445566] border border-white/10 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play size={13} className="text-[#00E054] fill-[#00E054]" />
              {showTrailer ? "Hide Trailer" : "Play Trailer"}
            </button>
          </div>

          {/* COL 2: EDITORIAL TITLE, SYNOPSIS & TABBED CAST/CREW/GENRES */}
          <div className="md:col-span-5 lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  {movie.title}
                </h1>
                <span className="text-lg font-normal text-[#9AB] underline decoration-[#445566] underline-offset-4 tabular-nums">
                  {movie.year}
                </span>
              </div>
              <p className="text-sm text-[#9AB] mt-1.5">
                Directed by <strong className="text-white font-semibold">{movie.director}</strong>
              </p>
            </div>

            {movie.tagline && (
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9AB]">
                {movie.tagline}
              </p>
            )}

            <p className="font-editorial text-sm sm:text-[15px] text-[#CDD8E3] leading-relaxed">
              {movie.synopsis}
            </p>

            {/* Letterboxd-Style Metadata Tabs */}
            <div className="pt-2">
              <div className="flex items-center gap-5 border-b border-[#445566] mb-3.5">
                {[
                  { id: 'cast', label: 'Cast' },
                  { id: 'crew', label: 'Crew' },
                  { id: 'genres', label: 'Genres' },
                  { id: 'details', label: 'Details' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setInfoTab(t.id)}
                    className={`pb-2 text-[11px] font-bold uppercase tracking-[0.12em] border-b-2 -mb-px transition-colors cursor-pointer ${
                      infoTab === t.id
                        ? 'border-[#00E054] text-[#00E054]'
                        : 'border-transparent text-[#9AB] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {infoTab === 'cast' && (
                <div className="flex flex-wrap gap-1.5">
                  {(movie.cast || []).map(actor => (
                    <span
                      key={actor}
                      className="px-2.5 py-1 rounded-[3px] bg-[#2C3440]/80 text-xs font-medium text-[#DDE4EC] border border-white/5"
                    >
                      {actor}
                    </span>
                  ))}
                </div>
              )}

              {infoTab === 'crew' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-[#678] uppercase tracking-wider font-bold w-24">Director</span>
                    <span className="px-2.5 py-1 rounded-[3px] bg-[#2C3440]/80 text-[#DDE4EC] font-medium">
                      {movie.director}
                    </span>
                  </div>
                </div>
              )}

              {infoTab === 'genres' && (
                <div className="flex flex-wrap gap-1.5">
                  {(movie.genres || []).map(g => (
                    <span
                      key={g}
                      className="px-2.5 py-1 rounded-[3px] bg-[#2C3440]/80 text-xs font-medium text-[#DDE4EC] border border-white/5"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {infoTab === 'details' && (
                <div className="grid grid-cols-2 gap-3 text-xs bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-3.5">
                  <div>
                    <span className="text-[#678] uppercase font-bold block text-[10px]">Release Year</span>
                    <span className="text-white font-semibold tabular-nums">{movie.year}</span>
                  </div>
                  <div>
                    <span className="text-[#678] uppercase font-bold block text-[10px]">Runtime</span>
                    <span className="text-white font-semibold tabular-nums">{movie.runtime} mins</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* COL 3: LETTERBOXD DARK-SLATE ACTION BOX + RATINGS HISTOGRAM */}
          <div className="md:col-span-4 lg:col-span-3 space-y-5">
            <div className="bg-[#2C3440]/85 border border-white/10 rounded-[4px] overflow-hidden shadow-xl">
              {/* Top 3-Action Row: Watch / Like / Watchlist */}
              <div className="grid grid-cols-3 divide-x divide-[#445566]/60 border-b border-[#445566]/60">
                <button
                  onClick={onToggleWatched}
                  className={`py-3 flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    isWatched
                      ? 'text-[#00E054] bg-[#00E054]/10'
                      : 'text-[#9AB] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Eye size={20} />
                  <span>{isWatched ? 'Watched' : 'Watch'}</span>
                </button>

                <button
                  onClick={onToggleLike}
                  className={`py-3 flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    isLiked
                      ? 'text-[#FF8000] bg-[#FF8000]/10'
                      : 'text-[#9AB] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Heart size={20} className={isLiked ? "fill-current" : ""} />
                  <span>{isLiked ? 'Liked' : 'Like'}</span>
                </button>

                <button
                  onClick={onToggleWatchlist}
                  className={`py-3 flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    inWatchlist
                      ? 'text-[#40BCF4] bg-[#40BCF4]/10'
                      : 'text-[#9AB] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Bookmark size={20} className={inWatchlist ? "fill-current" : ""} />
                  <span>Watchlist</span>
                </button>
              </div>

              {/* Half-Star Rating Row */}
              <div className="px-4 py-3 border-b border-[#445566]/60 flex flex-col items-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9AB] mb-1.5">
                  {userRating > 0 ? "Rated" : "Rate"}
                </p>
                <InteractiveStarInput value={userRating} onChange={onRate} size={24} />
              </div>

              {/* Action Buttons */}
              <div className="divide-y divide-[#445566]/60 text-xs font-semibold">
                <button
                  onClick={onOpenLogModal}
                  className="w-full py-2.5 px-4 text-center text-white hover:bg-[#00E054] hover:text-[#14181C] font-bold transition-colors cursor-pointer"
                >
                  Review or log…
                </button>

                <div>
                  <button
                    onClick={() => setListDropdownOpen(!listDropdownOpen)}
                    className="w-full py-2.5 px-4 text-center text-[#DDE4EC] hover:bg-white/5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <List size={13} /> Add to lists…
                  </button>
                  {listDropdownOpen && (
                    <div className="bg-[#1C2228] border-t border-[#445566]/60 p-2 space-y-1">
                      {customLists.length === 0 ? (
                        <p className="text-[11px] text-[#7D8C9D] p-2 text-center">Create custom lists in the Lists tab.</p>
                      ) : (
                        customLists.map(lst => (
                          <button
                            key={lst.id}
                            onClick={() => {
                              onAddToCustomList(lst.id);
                              setListDropdownOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-[3px] hover:bg-[#2C3440] text-xs text-white flex items-center justify-between cursor-pointer"
                          >
                            <span className="truncate">{lst.title}</span>
                            {lst.movieIds.includes(movie.id) && <Check size={13} className="text-[#00E054]" />}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Letterboxd RATINGS Histogram Widget */}
            <div>
              <div className="flex items-center justify-between pb-1.5 mb-2.5 border-b border-[#445566]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
                  Ratings
                </span>
                <span className="text-[11px] text-[#678] tabular-nums">
                  {Number(movie.ratingCount || 0).toLocaleString()} fans
                </span>
              </div>
              <div className="flex items-end gap-3">
                <div className="flex-1 flex items-end gap-1 h-12">
                  {histogram.map((pct, i) => (
                    <div
                      key={i}
                      title={`${i + 1}★ (${pct}%)`}
                      className="flex-1 flex flex-col justify-end h-full group"
                    >
                      <div
                        style={{ height: `${Math.max(12, pct * 1.55)}%` }}
                        className="w-full bg-[#445566] group-hover:bg-[#00E054] rounded-t-[2px] transition-colors"
                      />
                    </div>
                  ))}
                </div>
                <div className="text-right leading-none pb-0.5">
                  <span className="text-2xl font-light text-white tabular-nums">{movie.rating.toFixed(1)}</span>
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[#00E054] mt-0.5">
                    ★★★★★
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Embedded YouTube Trailer */}
        {showTrailer && (
          <div ref={trailerRef} className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-4 animate-fade-up">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Official Trailer — {movie.title}
              </h3>
              <button onClick={() => setShowTrailer(false)} className="text-[#678] hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="aspect-video w-full rounded-[4px] overflow-hidden bg-black flex items-center justify-center">
              {trailerLoading ? (
                <div className="flex flex-col items-center gap-2 text-xs text-[#9AB]">
                  <span className="w-6 h-6 border-2 border-[#00E054] border-t-transparent rounded-full animate-spin" />
                  <span>Loading official trailer inside CineLog…</span>
                </div>
              ) : activeTrailerId ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${activeTrailerId}?autoplay=1&rel=0`}
                  title={`${movie.title} Trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="text-center space-y-2 px-4">
                  <p className="text-xs text-[#9AB]">
                    {trailerError
                      ? 'Could not load an embeddable trailer right now.'
                      : 'Preparing trailer player…'}
                  </p>
                  <button
                    onClick={() => {
                      setShowTrailer(false);
                      setTimeout(handleToggleTrailer, 50);
                    }}
                    className="px-3 py-1.5 rounded-[4px] bg-[#2C3440] hover:bg-[#445566] text-xs font-bold text-white cursor-pointer"
                  >
                    Retry Inline Player
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Community Reviews Section */}
        <section>
          <div className="flex items-center justify-between pb-1.5 border-b border-[#445566]">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
              Popular Reviews ({reviews.length})
            </h2>
            <button
              onClick={onOpenLogModal}
              className="text-[11px] font-bold uppercase tracking-wider text-[#00E054] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} /> Write a Review
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="py-10 text-center border-b border-[#2C3440]">
              <p className="text-sm text-[#9AB]">No reviews yet for {movie.title}. Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div>
              {reviews.map(rev => (
                <ReviewCard
                  key={rev.id}
                  review={rev}
                  movie={movie}
                  hideMovieHeader
                  currentUser={currentUser}
                  onSelectMovie={onSelectMovie}
                  onLike={() => onLikeReview(rev.id)}
                  onComment={(txt) => onCommentReview(rev.id, txt)}
                  onReport={() => onReportReview(rev.id)}
                  onViewUser={onViewUser}
                />
              ))}
            </div>
          )}
        </section>

        {/* Related Films */}
        {relatedMovies.length > 0 && (
          <section className="space-y-4">
            <div className="pb-1.5 border-b border-[#445566]">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
                Similar Films
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 sm:gap-4">
              {relatedMovies.map(rel => (
                <div
                  key={rel.id}
                  onClick={() => onSelectMovie(rel.id)}
                  className="group cursor-pointer space-y-1.5"
                >
                  <div className="aspect-[2/3] rounded-[4px] overflow-hidden ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-[#00E054] transition-all shadow-md">
                    <img
                      src={rel.poster}
                      alt={rel.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <p className="text-xs font-bold text-[#DDE4EC] group-hover:text-[#40BCF4] truncate transition-colors">
                    {rel.title}
                  </p>
                  <p className="text-[11px] text-[#678] tabular-nums">{rel.year}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
