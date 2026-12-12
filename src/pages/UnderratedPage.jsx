import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Eye,
  Gem,
  Search,
  Shuffle,
  Sparkles,
  Star,
  X
} from 'lucide-react';
import { GENRES } from '../data/seedData.js';
import { MoviePosterCard } from '../components/MoviePosterCard.jsx';

const PAGE_SIZE = 48;

// Verified Indian & international indie hidden-gem titles to elevate whenever present in the catalog
const CURATED_GEM_TITLES = [
  'tumbbad',
  'newton',
  'stolen',
  'court',
  'kumbalangi nights',
  'ship of theseus',
  'masaan',
  'manorama',
  'udaan',
  'ankhon dekhi',
  'sonchiriya',
  'kaathal',
  'bramayugam',
  'kishkindha',
  'aattam',
  'ulidavaru',
  'lucia',
  'c/o kancharapalem',
  'all we imagine as light',
  'superboys of malegaon',
  'sardar udham',
  'chithha',
  'gargi',
  'joji',
  'nayattu'
];

function computeGemScore(movie) {
  const rating = Number(movie.rating || 0);
  const count = Math.max(1000, Number(movie.ratingCount || 50000));
  // Reward high ratings that have lower mainstream log volume
  return rating * 2 - Math.log10(count) * 0.85;
}

function formatLogs(count) {
  const n = Number(count || 0);
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K logs`;
  return `${n} logs`;
}

export function UnderratedPage({
  movies,
  userLogs,
  watchlist,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist
}) {
  const [segment, setSegment] = useState('all'); // 'all' | 'deep' | 'acclaimed' | 'indian_world'
  const [genreFilter, setGenreFilter] = useState('All');
  const [sortBy, setSortBy] = useState('gem'); // 'gem' | 'rating' | 'least_seen' | 'newest'
  const [unwatchedOnly, setUnwatchedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [spotlightOffset, setSpotlightOffset] = useState(0);

  const underratedBase = useMemo(() => {
    return (movies || [])
      .filter((m) => {
        const rating = Number(m.rating || 0);
        const count = Number(m.ratingCount || 0);
        const titleLower = String(m.title || '').toLowerCase();
        const isCuratedTitle = CURATED_GEM_TITLES.some((t) => titleLower.includes(t));
        return isCuratedTitle || (rating >= 3.7 && count <= 40000);
      })
      .map((m) => ({
        ...m,
        gemScore: computeGemScore(m),
        isCuratedTitle: CURATED_GEM_TITLES.some((t) =>
          String(m.title || '').toLowerCase().includes(t)
        )
      }));
  }, [movies]);

  const counts = useMemo(() => {
    return {
      all: underratedBase.length,
      deep: underratedBase.filter((m) => Number(m.rating || 0) >= 3.8 && Number(m.ratingCount || 0) <= 22000).length,
      acclaimed: underratedBase.filter((m) => Number(m.rating || 0) >= 4.0 && Number(m.ratingCount || 0) <= 35000).length,
      indian_world: underratedBase.filter(
        (m) => m.isCuratedTitle || Number(m.ratingCount || 0) <= 25000
      ).length
    };
  }, [underratedBase]);

  const filteredMovies = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = underratedBase.filter((m) => {
      if (segment === 'deep' && !(Number(m.rating || 0) >= 3.8 && Number(m.ratingCount || 0) <= 22000)) {
        return false;
      }
      if (segment === 'acclaimed' && !(Number(m.rating || 0) >= 4.0 && Number(m.ratingCount || 0) <= 35000)) {
        return false;
      }
      if (segment === 'indian_world' && !m.isCuratedTitle && Number(m.ratingCount || 0) > 25000) {
        return false;
      }
      if (genreFilter !== 'All' && !(m.genres || []).includes(genreFilter)) {
        return false;
      }
      if (unwatchedOnly && userLogs?.[m.id]?.watched) {
        return false;
      }
      if (q) {
        const hay = `${m.title || ''} ${m.director || ''} ${m.year || ''} ${(m.genres || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating || a.ratingCount - b.ratingCount;
      if (sortBy === 'least_seen') return a.ratingCount - b.ratingCount || b.rating - a.rating;
      if (sortBy === 'newest') return b.year - a.year || b.gemScore - a.gemScore;
      return b.gemScore - a.gemScore;
    });
  }, [underratedBase, segment, genreFilter, unwatchedOnly, query, sortBy, userLogs]);

  const spotlightPool = filteredMovies.length > 0 ? filteredMovies : underratedBase;
  const spotlightMovie =
    spotlightPool.length > 0 ? spotlightPool[spotlightOffset % spotlightPool.length] : null;
  const visibleMovies = filteredMovies.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredMovies.length - visibleCount);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-[#445566]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF8000] mb-1">
            <Gem size={13} /> Overlooked Masterpieces &amp; Hidden Gems
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Underrated Movies
          </h1>
          <p className="text-xs text-[#9AB] mt-1">
            High-craft, critically loved films ({underratedBase.length} hidden gems in archive) that flew under the mainstream radar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search size={13} className="absolute left-3 top-2.5 text-[#678]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search underrated films..."
              className="w-full bg-[#2C3440]/70 border border-white/10 rounded-[4px] pl-8 pr-7 py-1.5 text-xs text-white placeholder-[#7D8C9D] focus:bg-[#1C2228] focus:border-[#FF8000] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-2 text-[#678] hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort underrated films"
            className="bg-[#2C3440]/80 border border-white/10 rounded-[4px] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none cursor-pointer"
          >
            <option value="gem">Sort: Best Gem Score</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="least_seen">Sort: Least Seen First</option>
            <option value="newest">Sort: Newest Releases</option>
          </select>
        </div>
      </div>

      {/* Spotlight Hidden Gem Card */}
      {spotlightMovie && (
        <div className="relative rounded-[8px] overflow-hidden border border-[#2C3440] bg-[#1C2228] shadow-xl">
          {spotlightMovie.backdrop && (
            <img
              src={spotlightMovie.backdrop}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#14181C] via-[#14181C]/90 to-[#14181C]/65" />

          <div className="relative z-10 p-4 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
            <button
              type="button"
              onClick={() => onSelectMovie(spotlightMovie.id)}
              className="w-28 sm:w-36 aspect-[2/3] rounded-[6px] overflow-hidden ring-1 ring-white/20 hover:ring-[#FF8000] shadow-xl shrink-0 cursor-pointer transition-all"
            >
              <img
                src={spotlightMovie.poster}
                alt={spotlightMovie.title}
                className="w-full h-full object-cover"
              />
            </button>

            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-[#FF8000]/20 border border-[#FF8000]/50 text-[#FF8000] text-[10px] font-extrabold uppercase tracking-wider">
                  <Sparkles size={11} /> Hidden Gem Spotlight
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00E054]">
                  <Star size={11} className="fill-[#00E054]" /> {Number(spotlightMovie.rating || 0).toFixed(1)}
                </span>
                <span className="text-[11px] text-[#9AB]">
                  • {formatLogs(spotlightMovie.ratingCount)}
                </span>
              </div>

              <h2
                onClick={() => onSelectMovie(spotlightMovie.id)}
                className="font-editorial text-xl sm:text-2xl font-bold text-white hover:text-[#40BCF4] cursor-pointer transition-colors"
              >
                {spotlightMovie.title}{' '}
                <span className="font-sans text-sm font-normal text-[#9AB]">({spotlightMovie.year})</span>
              </h2>

              <p className="text-xs text-[#9AB]">
                Directed by <strong className="text-white">{spotlightMovie.director}</strong> •{' '}
                {(spotlightMovie.genres || []).join(', ')}
              </p>

              <p className="text-xs sm:text-sm text-[#CBD5E1]/90 line-clamp-2 max-w-2xl leading-relaxed">
                {spotlightMovie.synopsis}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectMovie(spotlightMovie.id)}
                  className="px-3.5 py-1.5 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Open Film
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(spotlightMovie.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-[11px] font-bold border cursor-pointer transition-colors ${
                    watchlist.includes(spotlightMovie.id)
                      ? 'bg-[#40BCF4]/20 border-[#40BCF4] text-[#40BCF4]'
                      : 'bg-[#2C3440]/80 border-white/10 text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {watchlist.includes(spotlightMovie.id) ? <Check size={12} /> : <Bookmark size={12} />}
                  {watchlist.includes(spotlightMovie.id) ? 'In Watchlist' : 'Watchlist'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWatched(spotlightMovie.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-[11px] font-bold border cursor-pointer transition-colors ${
                    userLogs?.[spotlightMovie.id]?.watched
                      ? 'bg-[#00E054]/20 border-[#00E054] text-[#00E054]'
                      : 'bg-[#2C3440]/80 border-white/10 text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  <Eye size={12} />
                  {userLogs?.[spotlightMovie.id]?.watched ? 'Watched' : 'Mark Watched'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSpotlightOffset((prev) =>
                      spotlightPool.length > 1
                        ? (prev + 1 + Math.floor(Math.random() * (spotlightPool.length - 1))) %
                          spotlightPool.length
                        : 0
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#2C3440] hover:bg-[#3A4554] text-[11px] font-bold text-[#FF8000] cursor-pointer transition-colors"
                >
                  <Shuffle size={12} /> Shuffle Gem
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Segment Tabs + Unwatched Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: `All Hidden Gems (${counts.all})` },
            { id: 'deep', label: `Deep Cuts <22K (${counts.deep})` },
            { id: 'acclaimed', label: `4.0★+ Underseen (${counts.acclaimed})` },
            { id: 'indian_world', label: `Indie & Regional (${counts.indian_world})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSegment(tab.id);
                setVisibleCount(PAGE_SIZE);
                setSpotlightOffset(0);
              }}
              className={`px-3 py-1.5 rounded-[3px] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                segment === tab.id
                  ? 'bg-[#FF8000] text-[#14181C]'
                  : 'bg-[#2C3440]/60 text-[#9AB] hover:text-white hover:bg-[#2C3440]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setUnwatchedOnly((v) => !v);
            setVisibleCount(PAGE_SIZE);
          }}
          className={`px-3 py-1.5 rounded-[3px] text-[11px] font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
            unwatchedOnly
              ? 'bg-[#40BCF4]/20 border-[#40BCF4] text-[#40BCF4]'
              : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
          }`}
        >
          Unwatched Only
        </button>
      </div>

      {/* Genre Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setGenreFilter(g);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              genreFilter === g
                ? 'bg-[#00E054] text-[#14181C] font-bold'
                : 'bg-[#1C2228] text-[#9AB] border border-[#2C3440] hover:text-white'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Grid of Underrated Movies */}
      {filteredMovies.length === 0 ? (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-[6px] p-12 text-center space-y-2">
          <Gem size={34} className="mx-auto text-[#678]" />
          <h3 className="font-editorial text-lg font-bold text-white">No underrated films match</h3>
          <p className="text-xs text-[#9AB]">
            Try clearing the genre, segment, or unwatched filter.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {visibleMovies.map((movie) => (
              <div key={movie.id} className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-bold px-0.5">
                  <span className="text-[#FF8000] truncate">{formatLogs(movie.ratingCount)}</span>
                  <span className="text-[#00E054] shrink-0">{Number(movie.rating || 0).toFixed(1)} ★</span>
                </div>
                <MoviePosterCard
                  movie={movie}
                  userLog={userLogs[movie.id]}
                  inWatchlist={watchlist.includes(movie.id)}
                  onSelect={onSelectMovie}
                  onToggleWatched={onToggleWatched}
                  onToggleWatchlist={onToggleWatchlist}
                />
              </div>
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="pt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-4 py-2 rounded-[4px] bg-[#2C3440] hover:bg-[#384352] text-xs font-semibold text-white cursor-pointer transition-colors"
              >
                Load {Math.min(PAGE_SIZE, remainingCount)} More ({remainingCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredMovies.length)}
                className="px-4 py-2 rounded-[4px] border border-[#2C3440] hover:border-[#FF8000]/60 text-xs font-medium text-[#9AB] hover:text-white cursor-pointer transition-colors"
              >
                Show All ({filteredMovies.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
