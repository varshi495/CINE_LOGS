import React, { useState } from 'react';
import {
  ChevronLeft,
  Play,
  Eye,
  Heart,
  Bookmark,
  List,
  Check,
  X,
  Plus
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
  const [listDropdownOpen, setListDropdownOpen] = useState(false);

  const isWatched = Boolean(userLog?.watched);
  const isLiked = Boolean(userLog?.liked);
  const userRating = userLog?.rating || 0;

  // Simulated rating distribution histogram
  const histogram = [4, 7, 14, 28, 47];

  return (
    <div className="pt-4 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9AB] hover:text-white transition-colors"
      >
        <ChevronLeft size={16} /> Back to Films
      </button>

      {/* Backdrop Header */}
      <div className="relative rounded-3xl overflow-hidden border border-[#2C3440] bg-[#1C2228]">
        <div className="h-64 sm:h-96 w-full relative">
          <img
            src={movie.backdrop}
            alt={movie.title}
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C2228] via-[#1C2228]/50 to-transparent" />
        </div>

        <div className="relative px-6 sm:px-10 pb-8 -mt-32 sm:-mt-44 flex flex-col md:flex-row gap-8">
          {/* Left Poster */}
          <div className="w-44 sm:w-56 shrink-0 mx-auto md:mx-0">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full aspect-[2/3] object-cover rounded-2xl border-2 border-[#2C3440] shadow-2xl"
            />
            <button
              onClick={() => setShowTrailer(!showTrailer)}
              className="mt-3 w-full py-2.5 rounded-xl bg-[#242C34] hover:bg-[#2C3440] border border-[#2C3440] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Play size={14} className="text-[#00E054] fill-[#00E054]" />
              {showTrailer ? "Hide Trailer" : "Watch Trailer"}
            </button>
          </div>

          {/* Center Metadata */}
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="text-3xl sm:text-4xl font-black text-white">{movie.title}</h1>
                <span className="text-lg font-semibold text-[#9AB]">{movie.year}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#9AB] mt-1">
                Directed by <strong className="text-white">{movie.director}</strong> • {movie.runtime} mins
              </p>
            </div>

            {movie.tagline && (
              <p className="text-xs uppercase tracking-widest font-bold text-[#FACC15]">
                “{movie.tagline}”
              </p>
            )}

            <p className="text-sm text-[#E1E7EF] leading-relaxed max-w-2xl">
              {movie.synopsis}
            </p>

            {/* Genres */}
            <div className="flex flex-wrap gap-2">
              {movie.genres.map(g => (
                <span
                  key={g}
                  className="px-3 py-1 rounded-full bg-[#242C34] border border-[#2C3440] text-xs font-semibold text-[#9AB]"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Cast Chips */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#678] mb-2">
                Starring Cast
              </h4>
              <div className="flex flex-wrap gap-2">
                {movie.cast.map(actor => (
                  <span
                    key={actor}
                    className="px-2.5 py-1 rounded-lg bg-[#14181C] border border-[#2C3440] text-xs text-gray-300"
                  >
                    {actor}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right CineLog Interactive Action Box */}
          <div className="w-full md:w-72 shrink-0 bg-[#14181C] border border-[#2C3440] rounded-2xl p-5 space-y-4 self-start">
            {/* Watch / Like / Watchlist Row */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={onToggleWatched}
                className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border transition-all ${
                  isWatched
                    ? 'bg-[#00E054]/15 border-[#00E054] text-[#00E054]'
                    : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
                }`}
              >
                <Eye size={18} />
                {isWatched ? 'Watched' : 'Watch'}
              </button>

              <button
                onClick={onToggleLike}
                className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border transition-all ${
                  isLiked
                    ? 'bg-[#FF8000]/15 border-[#FF8000] text-[#FF8000]'
                    : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
                }`}
              >
                <Heart size={18} className={isLiked ? "fill-current" : ""} />
                {isLiked ? 'Liked' : 'Like'}
              </button>

              <button
                onClick={onToggleWatchlist}
                className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border transition-all ${
                  inWatchlist
                    ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FACC15]'
                    : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
                }`}
              >
                <Bookmark size={18} className={inWatchlist ? "fill-current" : ""} />
                Watchlist
              </button>
            </div>

            {/* Half-Star Rating Selector */}
            <div className="pt-2 border-t border-[#2C3440]">
              <p className="text-[11px] font-bold uppercase text-[#678] mb-1.5">Your Rating</p>
              <InteractiveStarInput value={userRating} onChange={onRate} size={26} />
            </div>

            {/* Log or Review Button */}
            <button
              onClick={onOpenLogModal}
              className="w-full py-2.5 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider transition-colors"
            >
              Review or Log Film
            </button>

            {/* Add to Custom List */}
            <div className="relative">
              <button
                onClick={() => setListDropdownOpen(!listDropdownOpen)}
                className="w-full py-2 rounded-xl bg-[#1C2228] hover:bg-[#242C34] border border-[#2C3440] text-xs font-bold text-[#9AB] hover:text-white flex items-center justify-center gap-1.5"
              >
                <List size={14} /> Add to Custom List
              </button>
              {listDropdownOpen && (
                <div className="mt-2 bg-[#1C2228] border border-[#2C3440] rounded-xl p-2 space-y-1">
                  {customLists.length === 0 ? (
                    <p className="text-[11px] text-[#678] p-2">Create lists in your Profile tab.</p>
                  ) : (
                    customLists.map(lst => (
                      <button
                        key={lst.id}
                        onClick={() => {
                          onAddToCustomList(lst.id);
                          setListDropdownOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#242C34] text-xs text-white flex items-center justify-between"
                      >
                        <span className="truncate">{lst.title}</span>
                        {lst.movieIds.includes(movie.id) && <Check size={13} className="text-[#00E054]" />}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Community Rating Histogram */}
            <div className="pt-3 border-t border-[#2C3440]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase text-[#678]">CineLog Rating</span>
                <span className="text-sm font-black text-[#00E054]">{movie.rating.toFixed(1)} / 5.0</span>
              </div>
              <div className="flex items-end gap-1.5 h-12">
                {histogram.map((pct, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      style={{ height: `${pct * 1.8}%` }}
                      className="w-full bg-[#00E054]/80 rounded-t-sm min-h-[4px]"
                    />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-[#678] mt-1.5 text-right">
                Based on {movie.ratingCount.toLocaleString()} member ratings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded YouTube Trailer */}
      {showTrailer && (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white">Official Trailer — {movie.title}</h3>
            <button onClick={() => setShowTrailer(false)} className="text-[#678] hover:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${movie.trailerId}?autoplay=1`}
              title={`${movie.title} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Community Reviews Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#2C3440]">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Member Reviews ({reviews.length})
          </h2>
          <button
            onClick={onOpenLogModal}
            className="text-xs font-bold text-[#00E054] hover:underline flex items-center gap-1"
          >
            <Plus size={14} /> Write a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#9AB]">No reviews yet for {movie.title}. Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="space-y-4">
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
      </div>
    </div>
  );
}
