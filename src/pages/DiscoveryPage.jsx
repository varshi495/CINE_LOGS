import React from 'react';
import { Search, Film, X, SlidersHorizontal } from 'lucide-react';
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
    <div className="pt-6 space-y-6 animate-fade-up">
      {/* Header & Filter Bar */}
      <div className="bg-[#1C2228]/80 border border-[#2C3440] rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg shadow-black/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Discover Films
            </h1>
            <p className="text-xs sm:text-sm text-[#9AB] mt-0.5">
              Showing <strong className="text-white">{movies.length}</strong> matching {movies.length === 1 ? 'title' : 'titles'} by genre, decade, rating, cast, or director
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial min-w-[220px]">
              <Search size={14} className="absolute left-3 top-2.5 text-[#678]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Title, actor, director..."
                className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl pl-8 pr-8 py-2 text-xs text-white placeholder-[#678] focus:border-[#00E054] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 text-[#678] hover:text-white cursor-pointer"
                  aria-label="Clear filter query"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              value={selectedDecade}
              onChange={(e) => setSelectedDecade(e.target.value)}
              className="bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none cursor-pointer"
            >
              <option value="All">All Years</option>
              <option value="2020s">2020s</option>
              <option value="2010s">2010s</option>
              <option value="2000s">2000s</option>
              <option value="Classics">Pre-2000 Classics</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none cursor-pointer"
            >
              <option value={0}>Any Rating</option>
              <option value={4.0}>4.0+ ★</option>
              <option value={4.3}>4.3+ ★</option>
              <option value={4.5}>4.5+ ★</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Releases</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Genre Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5 no-scrollbar">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#678] flex items-center gap-1 shrink-0 mr-1">
            <SlidersHorizontal size={12} /> Genre:
          </span>
          {GENRES.map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedGenre === genre
                  ? 'bg-[#00E054] text-[#14181C] shadow-sm shadow-[#00E054]/20'
                  : 'bg-[#14181C] text-[#9AB] border border-[#2C3440] hover:text-white hover:border-[#3A4554]'
              }`}
            >
              {genre}
            </button>
          ))}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="ml-auto px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 text-[11px] font-bold whitespace-nowrap flex items-center gap-1 transition-colors cursor-pointer"
            >
              <X size={12} /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Movie Grid */}
      {movies.length === 0 ? (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-3xl p-12 text-center">
          <Film size={42} className="mx-auto text-[#678] mb-3" />
          <h3 className="text-lg font-bold text-white">No matching films found</h3>
          <p className="text-xs text-[#9AB] mt-1">Try resetting your genre, year, or search filters.</p>
          <button
            onClick={resetFilters}
            className="mt-4 px-5 py-2 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {movies.map(movie => (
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
      )}
    </div>
  );
}
