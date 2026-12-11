import React, { useState } from 'react';
import { Heart, MessageSquare, Flag, RotateCcw, Calendar } from 'lucide-react';
import { StarRatingDisplay } from './StarRating.jsx';

export function ReviewCard({
  review,
  movie,
  hideMovieHeader = false,
  currentUser,
  onSelectMovie,
  onLike,
  onComment,
  onReport,
  onViewUser
}) {
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);

  const isLiked = currentUser && review.likes?.includes(currentUser.uid);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(commentText);
    setCommentText("");
    setShowComments(true);
  };

  return (
    <article className="bg-[#1C2228]/90 border border-[#2C3440] rounded-2xl p-5 flex gap-4 transition-all duration-200 hover:border-[#3A4554] shadow-md shadow-black/20">
      {!hideMovieHeader && movie && (
        <img
          src={movie.poster}
          alt={movie.title}
          onClick={() => onSelectMovie(movie.id)}
          className="w-16 sm:w-20 h-24 sm:h-28 rounded-xl object-cover shrink-0 border border-[#2C3440] cursor-pointer hover:border-[#00E054] transition-all hover:scale-[1.02]"
        />
      )}

      <div className="flex-1 min-w-0 space-y-2.5">
        {!hideMovieHeader && movie && (
          <div className="flex items-baseline gap-2">
            <h3
              onClick={() => onSelectMovie(movie.id)}
              className="text-base font-extrabold text-white hover:text-[#00E054] cursor-pointer truncate transition-colors"
            >
              {movie.title}
            </h3>
            <span className="text-xs font-medium text-[#7D8C9D] tabular-nums">{movie.year}</span>
          </div>
        )}

        {/* Author + Star Rating */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            onClick={() => onViewUser && onViewUser(review.userId)}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <img
              src={review.userAvatar}
              alt={review.userName}
              className="w-6 h-6 rounded-full object-cover ring-1 ring-[#2C3440] group-hover:ring-[#00E054] transition-all"
            />
            <span className="text-xs font-bold text-gray-200 group-hover:text-white transition-colors">
              {review.userName}
            </span>
            <span className="text-[11px] text-[#7D8C9D]">@{review.userHandle}</span>
          </div>

          <div className="flex items-center gap-2">
            <StarRatingDisplay rating={review.rating} size={13} />
            {review.rewatch && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#00E054]/10 border border-[#00E054]/30 text-[#00E054]">
                <RotateCcw size={10} /> Rewatch
              </span>
            )}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#E1E7EF] leading-relaxed whitespace-pre-line">
          {review.text}
        </p>

        {/* Actions Footer */}
        <div className="pt-1.5 flex items-center justify-between text-xs text-[#7D8C9D]">
          <div className="flex items-center gap-4">
            <button
              onClick={onLike}
              className={`flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                isLiked ? 'text-[#FF8000]' : 'hover:text-white'
              }`}
            >
              <Heart size={14} className={isLiked ? "fill-current" : ""} />
              <span className="tabular-nums">{review.likes?.length || 0} Likes</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 font-semibold hover:text-white transition-colors cursor-pointer"
            >
              <MessageSquare size={14} />
              <span className="tabular-nums">{review.comments?.length || 0} Comments</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[11px]">
              <Calendar size={11} className="text-[#678]" />
              {review.watchedDate}
            </span>
            {onReport && (
              <button
                onClick={onReport}
                title={review.reported ? "Flagged for moderation" : "Flag review"}
                className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  review.reported ? 'text-rose-400 font-semibold' : 'hover:text-rose-400'
                }`}
              >
                <Flag size={12} className={review.reported ? "fill-current" : ""} />
                {review.reported && <span className="text-[10px]">Flagged</span>}
              </button>
            )}
          </div>
        </div>

        {/* Comments Drawer */}
        {showComments && (
          <div className="pt-3 border-t border-[#2C3440]/80 space-y-2.5 animate-fade-up">
            {review.comments?.map(c => (
              <div key={c.id} className="bg-[#14181C]/90 border border-[#2C3440]/60 rounded-xl px-3.5 py-2.5 text-xs flex items-start justify-between gap-2">
                <div>
                  <span className="font-bold text-white mr-2">{c.userName}</span>
                  <span className="text-[#B8C4D0]">{c.text}</span>
                </div>
                {c.createdAt && <span className="text-[10px] text-[#678] shrink-0">{c.createdAt}</span>}
              </div>
            ))}
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Reply to review..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white placeholder-[#678] focus:border-[#00E054] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#242C34] hover:bg-[#00E054] hover:text-[#14181C] text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}
