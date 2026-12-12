import React, { useState, useEffect } from 'react';
import { Search, Film, X } from 'lucide-react';
import { GENRES } from '../data/seedData.js';
import { MoviePosterCard } from '../components/MoviePosterCard.jsx';

export function DiscoveryPage({
  movies,
  searchQuery,
  setSearchQuery,
  selectedGenre,
  setSelectedGenre,
  selectedDecade,
  setSelectedDecade,
  minRating,
  setMinRating,
  sortBy,
  setSortBy,
  userLogs,
  watchlist,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist
}) {
  const [visibleCount, setVisibleCount] = useState(48);

  useEffect(() => {
    setVisibleCount(48);
  }, [searchQuery, selectedGenre, selectedDecade, minRating, sortBy]);

  const displayedMovies = movies.slice(0, visibleCount);
  const remainingCount = Math.max(0, movies.length - displayedMovies.length);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedGenre !== "All" ||
    selectedDecade !== "All" ||
    minRating > 0;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedGenre("All");
    setSelectedDecade("All");
    setMinRating(0);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6 animate-fade-up">
      {/* Letterboxd-Style "Browse By" Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#445566]">
          <div className="flex items-baseline gap-3">
            <h1 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#9AB]">
              Browse Films
            </h1>
            <span className="text-xs text-[#678]">
              {movies.length} {movies.length === 1 ? 'film' : 'films'}
            </span>
          </div>

          {/* Search & Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial min-w-[200px]">
              <Search size={13} className="absolute left-3 top-2.5 text-[#678]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Title, actor, director..."
                className="w-full bg-[#2C3440]/70 border border-white/10 rounded-[4px] pl-8 pr-7 py-1.5 text-xs text-white placeholder-[#7D8C9D] focus:bg-[#1C2228] focus:border-[#40BCF4] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2 text-[#678] hover:text-white cursor-pointer"
                  aria-label="Clear filter query"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              value={selectedDecade}
              onChange={(e) => setSelectedDecade(e.target.value)}
              className="bg-[#2C3440]/70 border border-white/10 rounded-[4px] px-3 py-1.5 text-xs font-semibold text-[#DDE4EC] focus:border-[#40BCF4] focus:outline-none cursor-pointer"
            >
              <option value="All">Year: All</option>
              <option value="2020s">2020s</option>
              <option value="2010s">2010s</option>
              <option value="2000s">2000s</option>
              <option value="Classics">Pre-2000</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="bg-[#2C3440]/70 border border-white/10 rounded-[4px] px-3 py-1.5 text-xs font-semibold text-[#DDE4EC] focus:border-[#40BCF4] focus:outline-none cursor-pointer"
            >
              <option value={0}>Rating: Any</option>
              <option value={4.0}>4.0+ ★</option>
              <option value={4.3}>4.3+ ★</option>
              <option value={4.5}>4.5+ ★</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#2C3440]/70 border border-white/10 rounded-[4px] px-3 py-1.5 text-xs font-semibold text-[#DDE4EC] focus:border-[#40BCF4] focus:outline-none cursor-pointer"
            >
              <option value="popular">Sort: Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Release Date (New)</option>
              <option value="oldest">Release Date (Old)</option>
            </select>
          </div>
        </div>

        {/* Genre Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {GENRES.map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 py-1 rounded-[3px] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                selectedGenre === genre
                  ? 'bg-[#00E054] text-[#14181C]'
                  : 'bg-[#2C3440]/60 text-[#9AB] hover:text-white hover:bg-[#2C3440]'
              }`}
            >
              {genre}
            </button>
          ))}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="ml-auto px-2.5 py-1 rounded-[3px] bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold uppercase tracking-wider whitespace-nowrap flex items-center gap-1 transition-colors cursor-pointer"
            >
              <X size={12} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Movie Grid */}
      {movies.length === 0 ? (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-12 text-center">
          <Film size={40} className="mx-auto text-[#678] mb-3" />
          <h3 className="font-editorial text-lg font-bold text-white">No matching films found</h3>
          <p className="text-xs text-[#9AB] mt-1">Try resetting your genre, year, or search filters.</p>
          <button
            onClick={resetFilters}
            className="mt-4 px-5 py-2 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {displayedMovies.map(movie => (
              <MoviePosterCard
                key={movie.id}
                movie={movie}
                userLog={userLogs[movie.id]}
                inWatchlist={watchlist.includes(movie.id)}
                onSelect={onSelectMovie}
                onToggleWatched={onToggleWatched}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="pt-4 pb-2 flex flex-col items-center gap-2">
              <p className="text-[11px] text-[#678]">
                Showing {displayedMovies.length} of {movies.length.toLocaleString()} films
              </p>
              <button
                onClick={() => setVisibleCount(c => c + 48)}
                className="px-6 py-2.5 rounded-[4px] bg-[#2C3440] hover:bg-[#445566] border border-white/10 text-xs font-extrabold uppercase tracking-wider text-white transition-colors cursor-pointer"
              >
                Load {Math.min(48, remainingCount)} More ({remainingCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
