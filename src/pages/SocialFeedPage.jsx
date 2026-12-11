import React, { useState, useMemo } from 'react';
import { Users, CheckCircle2 } from 'lucide-react';
import { ReviewCard } from '../components/ReviewCard.jsx';

export function SocialFeedPage({
  reviews,
  movies,
  communityUsers,
  currentUser,
  onSelectMovie,
  onLikeReview,
  onCommentReview,
  onReportReview,
  onToggleFollow,
  onViewUser
}) {
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'following'

  const displayedReviews = useMemo(() => {
    if (feedFilter === 'following' && currentUser) {
      return reviews.filter(
        r => currentUser.following?.includes(r.userId) || r.userId === currentUser.uid
      );
    }
    return reviews;
  }, [reviews, feedFilter, currentUser]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 grid grid-cols-1 lg:grid-cols-3 gap-10 animate-fade-up">
      <div className="lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#445566] pb-2">
          <h1 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
            Activity Feed
          </h1>
          <div className="flex items-center gap-1 bg-[#1C2228] p-0.5 rounded-[4px] border border-[#2C3440]">
            <button
              onClick={() => setFeedFilter('all')}
              className={`px-3 py-1 rounded-[3px] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                feedFilter === 'all' ? 'bg-[#00E054] text-[#14181C]' : 'text-[#9AB] hover:text-white'
              }`}
            >
              Everyone
            </button>
            <button
              onClick={() => setFeedFilter('following')}
              className={`px-3 py-1 rounded-[3px] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                feedFilter === 'following' ? 'bg-[#00E054] text-[#14181C]' : 'text-[#9AB] hover:text-white'
              }`}
            >
              Friends
            </button>
          </div>
        </div>

        {displayedReviews.length === 0 ? (
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-10 text-center mt-4">
            <Users size={30} className="mx-auto text-[#678] mb-2" />
            <p className="text-sm font-bold text-white">No friend activity yet</p>
            <p className="text-xs text-[#9AB] mt-1">Follow members on the right to see their reviews here.</p>
          </div>
        ) : (
          <div>
            {displayedReviews.map(rev => {
              const movie = movies.find(m => m.id === rev.movieId);
              if (!movie) return null;
              return (
                <ReviewCard
                  key={rev.id}
                  review={rev}
                  movie={movie}
                  currentUser={currentUser}
                  onSelectMovie={onSelectMovie}
                  onLike={() => onLikeReview(rev.id)}
                  onComment={(txt) => onCommentReview(rev.id, txt)}
                  onReport={() => onReportReview(rev.id)}
                  onViewUser={onViewUser}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Discover Members Sidebar */}
      <div className="space-y-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB] pb-2 border-b border-[#445566]">
          Popular Members
        </h2>
        <div className="divide-y divide-[#2C3440]">
          {communityUsers.map(member => {
            const isFollowing = currentUser?.following?.includes(member.uid);
            const isSelf = currentUser?.uid === member.uid;
            return (
              <div key={member.uid} className="py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div
                    onClick={() => onViewUser(member.uid)}
                    className="flex items-center gap-3 cursor-pointer group min-w-0"
                  >
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-9 h-9 rounded-full object-cover ring-1 ring-white/15 group-hover:ring-[#00E054] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white group-hover:text-[#40BCF4] flex items-center gap-1 truncate transition-colors">
                        <span className="truncate">{member.name}</span>
                        {member.isVerified && <CheckCircle2 size={12} className="text-[#00E054] shrink-0" />}
                      </p>
                      <p className="text-[11px] text-[#678] truncate">@{member.username}</p>
                    </div>
                  </div>
                  {!isSelf && (
                    <button
                      onClick={() => onToggleFollow(member.uid)}
                      className={`px-2.5 py-1 rounded-[3px] text-[10px] font-extrabold uppercase tracking-wider transition-colors shrink-0 cursor-pointer ${
                        isFollowing
                          ? 'bg-[#2C3440] text-white border border-white/10'
                          : 'bg-[#00E054] hover:bg-[#00c449] text-[#14181C]'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-[#9AB] line-clamp-2 leading-relaxed">{member.bio}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
