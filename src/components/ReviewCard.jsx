import React, { useState } from 'react';
import { Heart, MessageSquare, Flag } from 'lucide-react';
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
    <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5 flex gap-4 transition-colors hover:border-[#2C3440]/90">
      {!hideMovieHeader && movie && (
        <img
          src={movie.poster}
          alt={movie.title}
          onClick={() => onSelectMovie(movie.id)}
          className="w-16 sm:w-20 h-24 sm:h-28 rounded-xl object-cover shrink-0 border border-[#2C3440] cursor-pointer hover:border-[#00E054]"
        />
      )}

      <div className="flex-1 min-w-0 space-y-2.5">
        {!hideMovieHeader && movie && (
          <div className="flex items-baseline gap-2">
            <h3
              onClick={() => onSelectMovie(movie.id)}
              className="text-base font-extrabold text-white hover:text-[#00E054] cursor-pointer truncate"
            >
              {movie.title}
            </h3>
            <span className="text-xs text-[#678]">{movie.year}</span>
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
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-xs font-bold text-gray-300 group-hover:text-white">
              {review.userName}
            </span>
            <span className="text-[11px] text-[#678]">@{review.userHandle}</span>
          </div>

          <div className="flex items-center gap-2">
            <StarRatingDisplay rating={review.rating} size={13} />
            {review.rewatch && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#242C34] text-[#00E054]">
                Rewatch
              </span>
            )}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#E1E7EF] leading-relaxed">{review.text}</p>

        {/* Actions Footer */}
        <div className="pt-1 flex items-center justify-between text-xs text-[#678]">
          <div className="flex items-center gap-4">
            <button
              onClick={onLike}
              className={`flex items-center gap-1.5 font-semibold transition-colors ${
                isLiked ? 'text-[#FF8000]' : 'hover:text-white'
              }`}
            >
              <Heart size={14} className={isLiked ? "fill-current" : ""} />
              <span>{review.likes?.length || 0} Likes</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 font-semibold hover:text-white transition-colors"
            >
              <MessageSquare size={14} />
              <span>{review.comments?.length || 0} Comments</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span>Watched {review.watchedDate}</span>
            {onReport && (
              <button
                onClick={onReport}
                title="Flag review"
                className="hover:text-rose-400 transition-colors"
              >
                <Flag size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Comments Drawer */}
        {showComments && (
          <div className="pt-3 border-t border-[#2C3440] space-y-2.5">
            {review.comments?.map(c => (
              <div key={c.id} className="bg-[#14181C] rounded-lg px-3 py-2 text-xs">
                <span className="font-bold text-white mr-2">{c.userName}</span>
                <span className="text-[#9AB]">{c.text}</span>
              </div>
            ))}
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Reply to review..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-lg px-3 py-1.5 text-xs text-white focus:border-[#00E054] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#242C34] hover:bg-[#00E054] hover:text-[#14181C] text-xs font-bold text-white transition-colors"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
