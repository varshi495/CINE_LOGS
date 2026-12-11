import React, { useState } from 'react';
import { Heart, MessageSquare, Flag, RotateCcw } from 'lucide-react';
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
    <article className="py-5 border-b border-[#2C3440] last:border-b-0 flex gap-4 sm:gap-5">
      {!hideMovieHeader && movie && (
        <img
          src={movie.poster}
          alt={movie.title}
          onClick={() => onSelectMovie(movie.id)}
          className="w-[70px] sm:w-[82px] h-[105px] sm:h-[123px] rounded-[4px] object-cover shrink-0 ring-1 ring-white/10 hover:ring-2 hover:ring-[#00E054] cursor-pointer transition-all shadow-md"
        />
      )}

      <div className="flex-1 min-w-0 space-y-2">
        {!hideMovieHeader && movie && (
          <div className="flex flex-wrap items-baseline gap-2">
            <h3
              onClick={() => onSelectMovie(movie.id)}
              className="font-editorial text-lg sm:text-xl font-bold text-white hover:text-[#40BCF4] cursor-pointer truncate transition-colors"
            >
              {movie.title}
            </h3>
            <span className="text-xs font-medium text-[#678] tabular-nums">{movie.year}</span>
          </div>
        )}

        {/* Author + Star Rating Row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <div
            onClick={() => onViewUser && onViewUser(review.userId)}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <img
              src={review.userAvatar}
              alt={review.userName}
              className="w-5 h-5 rounded-full object-cover ring-1 ring-white/15 group-hover:ring-[#40BCF4]"
            />
            <span className="text-xs font-bold text-[#BCD] group-hover:text-white transition-colors">
              {review.userName}
            </span>
          </div>

          <StarRatingDisplay rating={review.rating} size={13} />

          {review.rewatch && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#00E054]">
              <RotateCcw size={11} /> Rewatch
            </span>
          )}

          <span className="text-[11px] text-[#678] ml-auto">Watched {review.watchedDate}</span>
        </div>

        {/* Review Body */}
        <p className="text-sm text-[#CDD8E3] leading-relaxed whitespace-pre-line pt-0.5">
          {review.text}
        </p>

        {/* Actions Footer */}
        <div className="pt-1.5 flex items-center justify-between text-xs text-[#678]">
          <div className="flex items-center gap-4">
            <button
              onClick={onLike}
              className={`flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                isLiked ? 'text-[#FF8000]' : 'hover:text-[#FF8000]'
              }`}
            >
              <Heart size={13} className={isLiked ? "fill-current" : ""} />
              <span className="tabular-nums">
                {review.likes?.length || 0} {review.likes?.length === 1 ? 'like' : 'likes'}
              </span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 font-semibold hover:text-[#40BCF4] transition-colors cursor-pointer"
            >
              <MessageSquare size={13} />
              <span className="tabular-nums">
                {review.comments?.length || 0} {review.comments?.length === 1 ? 'comment' : 'comments'}
              </span>
            </button>
          </div>

          {onReport && (
            <button
              onClick={onReport}
              title={review.reported ? "Flagged for moderation" : "Flag review"}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                review.reported ? 'text-rose-400 font-semibold' : 'hover:text-rose-400'
              }`}
            >
              <Flag size={11} className={review.reported ? "fill-current" : ""} />
              {review.reported && <span className="text-[10px]">Flagged</span>}
            </button>
          )}
        </div>

        {/* Comments Drawer */}
        {showComments && (
          <div className="pt-3 mt-2 border-t border-[#2C3440]/60 space-y-2 animate-fade-up">
            {review.comments?.map(c => (
              <div key={c.id} className="bg-[#1C2228] border border-[#2C3440] rounded-md px-3 py-2 text-xs flex items-start justify-between gap-2">
                <div>
                  <span className="font-bold text-white mr-2">{c.userName}</span>
                  <span className="text-[#9AB]">{c.text}</span>
                </div>
                {c.createdAt && <span className="text-[10px] text-[#678] shrink-0">{c.createdAt}</span>}
              </div>
            ))}
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-[#2C3440]/60 border border-[#445566]/50 rounded-[4px] px-3 py-1.5 text-xs text-white placeholder-[#678] focus:bg-[#1C2228] focus:border-[#40BCF4] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-xs font-extrabold uppercase tracking-wider text-[#14181C] transition-colors cursor-pointer"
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
