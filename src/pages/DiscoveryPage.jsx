import React from 'react';
import { Search, Film } from 'lucide-react';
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
  return (
    <div className="pt-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Discover Films</h1>
          <p className="text-xs sm:text-sm text-[#9AB] mt-1">
            Browse {movies.length} matching titles by genre, decade, rating, cast, or director
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial min-w-[210px]">
            <Search size={14} className="absolute left-3 top-2.5 text-[#678]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Title, actor, director..."
              className="w-full bg-[#1C2228] border border-[#2C3440] rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
            />
          </div>

          <select
            value={selectedDecade}
            onChange={(e) => setSelectedDecade(e.target.value)}
            className="bg-[#1C2228] border border-[#2C3440] rounded-lg px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none"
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
            className="bg-[#1C2228] border border-[#2C3440] rounded-lg px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none"
          >
            <option value={0}>Any Rating</option>
            <option value={4.0}>4.0+ ★</option>
            <option value={4.3}>4.3+ ★</option>
            <option value={4.5}>4.5+ ★</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#1C2228] border border-[#2C3440] rounded-lg px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Releases</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Genre Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {GENRES.map(genre => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedGenre === genre
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#1C2228] text-[#9AB] border border-[#2C3440] hover:text-white'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Movie Grid */}
      {movies.length === 0 ? (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-12 text-center">
          <Film size={40} className="mx-auto text-[#678] mb-3" />
          <h3 className="text-lg font-bold text-white">No matching films found</h3>
          <p className="text-xs text-[#9AB] mt-1">Try resetting your genre, year, or search filters.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedGenre("All");
              setSelectedDecade("All");
              setMinRating(0);
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#00E054] text-[#14181C] text-xs font-bold"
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
