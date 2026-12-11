import React from 'react';
import { Star, Eye, Heart, Bookmark } from 'lucide-react';

export function MoviePosterCard({
  movie,
  userLog,
  inWatchlist,
  onSelect,
  onToggleWatched,
  onToggleWatchlist
}) {
  const isWatched = Boolean(userLog?.watched);
  const isLiked = Boolean(userLog?.liked);
  const userRating = userLog?.rating || 0;

  return (
    <div className="group relative flex flex-col">
      <div
        onClick={() => onSelect(movie.id)}
        className="relative aspect-[2/3] w-full rounded-xl overflow-hidden bg-[#1C2228] border border-[#2C3440]/90 group-hover:border-[#00E054]/80 transition-all duration-300 cursor-pointer shadow-lg shadow-black/40 group-hover:shadow-xl group-hover:shadow-[#00E054]/15 group-hover:-translate-y-1"
      >
        <img
          src={movie.poster}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Subtle Top & Bottom Cinema Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 opacity-60 group-hover:opacity-90 transition-opacity duration-300" />

        {/* Top-Right Rating Pill */}
        <div className="absolute top-2 right-2 bg-[#14181C]/85 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1 shadow-sm">
          <Star size={11} className="fill-[#00E054] text-[#00E054]" />
          <span className="text-[11px] font-bold text-white tabular-nums">{movie.rating.toFixed(1)}</span>
        </div>

        {/* Watched / Liked / User Rating Status Indicators */}
        {(isWatched || isLiked || userRating > 0) && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-[#14181C]/85 backdrop-blur-md px-1.5 py-0.5 rounded-md border border-white/10 shadow-sm">
            {isWatched && <Eye size={11} className="text-[#00E054]" />}
            {isLiked && <Heart size={11} className="fill-[#FF8000] text-[#FF8000]" />}
            {userRating > 0 && (
              <span className="text-[10px] font-extrabold text-[#00E054] tabular-nums ml-0.5">
                {userRating.toFixed(1)}★
              </span>
            )}
          </div>
        )}

        {/* Primary Genre Micro-Pill (reveals above action bar on hover) */}
        {movie.genres?.[0] && (
          <div className="pointer-events-none absolute left-2.5 bottom-12 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200">
            <span className="px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-semibold text-[#E1E7EF]">
              {movie.genres[0]}
            </span>
          </div>
        )}

        {/* Hover Quick-Action Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#0D1013] via-[#14181C]/95 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between gap-1.5"
        >
          <button
            onClick={() => onToggleWatched(movie.id)}
            title={isWatched ? "Watched" : "Mark as Watched"}
            className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              isWatched
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#242C34] text-white hover:bg-[#00E054] hover:text-[#14181C]'
            }`}
          >
            <Eye size={13} />
            {isWatched ? 'Watched' : 'Watch'}
          </button>
          <button
            onClick={() => onToggleWatchlist(movie.id)}
            title={inWatchlist ? "In Watchlist" : "Add to Watchlist"}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              inWatchlist
                ? 'bg-[#FACC15] text-[#14181C]'
                : 'bg-[#242C34] text-white hover:bg-[#FACC15] hover:text-[#14181C]'
            }`}
          >
            <Bookmark size={13} className={inWatchlist ? "fill-current" : ""} />
          </button>
        </div>
      </div>

      <div className="mt-2.5 px-0.5">
        <h4
          onClick={() => onSelect(movie.id)}
          className="text-xs sm:text-sm font-bold text-white group-hover:text-[#00E054] transition-colors truncate cursor-pointer"
        >
          {movie.title}
        </h4>
        <div className="flex items-center justify-between text-[11px] text-[#7D8C9D] mt-0.5">
          <span className="tabular-nums">{movie.year}</span>
          <span className="truncate max-w-[110px]">{movie.director}</span>
        </div>
      </div>
    </div>
  );
}
