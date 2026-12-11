import React from 'react';
import { Star, Eye, Heart, Bookmark } from 'lucide-react';

export function MoviePosterCard({
  movie,
  userLog,
  inWatchlist,
  onSelect,
  onToggleWatched,
  onToggleWatchlist,
  compact = false
}) {
  const isWatched = Boolean(userLog?.watched);
  const isLiked = Boolean(userLog?.liked);
  const userRating = userLog?.rating || 0;

  return (
    <div className="group relative flex flex-col">
      <div
        onClick={() => onSelect(movie.id)}
        className="relative aspect-[2/3] w-full rounded-[4px] overflow-hidden bg-[#1C2228] ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-[#00E054] transition-all duration-200 cursor-pointer shadow-lg shadow-black/50"
      >
        <img
          src={movie.poster}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Subtle Inner Bottom Gradient on Hover */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 opacity-30 group-hover:opacity-90 transition-opacity duration-200" />

        {/* Status Corner Indicators (Watched / Liked / Watchlist) */}
        {(isWatched || isLiked || inWatchlist) && (
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-[#14181C]/90 backdrop-blur-sm px-1.5 py-0.5 rounded-[3px] ring-1 ring-white/10">
            {isWatched && <Eye size={10} className="text-[#00E054]" />}
            {isLiked && <Heart size={10} className="fill-[#FF8000] text-[#FF8000]" />}
            {inWatchlist && !isWatched && <Bookmark size={10} className="fill-[#40BCF4] text-[#40BCF4]" />}
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute top-1.5 right-1.5 bg-[#14181C]/85 backdrop-blur-sm px-1.5 py-0.5 rounded-[3px] ring-1 ring-white/10 flex items-center gap-1">
          <Star size={10} className="fill-[#00E054] text-[#00E054]" />
          <span className="text-[10px] font-bold text-[#E1E7EF] tabular-nums">{movie.rating.toFixed(1)}</span>
        </div>

        {/* Letterboxd-style Hover Floating Pill Action Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-2 bottom-2 px-2 py-1.5 rounded-[4px] bg-[#14181C]/95 backdrop-blur-md ring-1 ring-white/15 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 flex items-center justify-around gap-1"
        >
          <button
            onClick={() => onToggleWatched(movie.id)}
            title={isWatched ? "Watched" : "Mark as Watched"}
            className={`flex-1 py-1 rounded-[3px] text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              isWatched
                ? 'text-[#00E054] bg-[#00E054]/10'
                : 'text-[#9AB] hover:text-[#00E054]'
            }`}
          >
            <Eye size={13} />
            <span>{isWatched ? 'Seen' : 'Watch'}</span>
          </button>
          <div className="w-px h-3.5 bg-[#2C3440]" />
          <button
            onClick={() => onToggleWatchlist(movie.id)}
            title={inWatchlist ? "In Watchlist" : "Add to Watchlist"}
            className={`px-2 py-1 rounded-[3px] transition-colors cursor-pointer ${
              inWatchlist
                ? 'text-[#40BCF4] bg-[#40BCF4]/10'
                : 'text-[#9AB] hover:text-[#40BCF4]'
            }`}
          >
            <Bookmark size={13} className={inWatchlist ? "fill-current" : ""} />
          </button>
        </div>
      </div>

      {!compact && (
        <div className="mt-2 px-0.5">
          <h4
            onClick={() => onSelect(movie.id)}
            className="text-xs font-bold text-[#DDE4EC] group-hover:text-[#40BCF4] transition-colors truncate cursor-pointer"
          >
            {movie.title}
          </h4>
          <div className="flex items-center justify-between text-[11px] text-[#678] mt-0.5">
            <span className="tabular-nums">{movie.year}</span>
            {userRating > 0 ? (
              <span className="text-[10px] font-bold text-[#00E054] tabular-nums">
                You: {userRating.toFixed(1)}★
              </span>
            ) : (
              <span className="truncate max-w-[100px]">{movie.director}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
