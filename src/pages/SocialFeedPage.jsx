import React, { useState, useMemo } from 'react';
import { Users, CheckCircle2, Activity } from 'lucide-react';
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
    <div className="pt-6 grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-up">
      <div className="lg:col-span-2 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C3440] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Activity size={18} className="text-[#00E054]" />
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Cinephile Activity Feed
            </h1>
          </div>
          <div className="flex items-center gap-1.5 bg-[#1C2228] p-1 rounded-xl border border-[#2C3440]">
            <button
              onClick={() => setFeedFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                feedFilter === 'all' ? 'bg-[#00E054] text-[#14181C]' : 'text-[#9AB] hover:text-white'
              }`}
            >
              Everyone
            </button>
            <button
              onClick={() => setFeedFilter('following')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                feedFilter === 'following' ? 'bg-[#00E054] text-[#14181C]' : 'text-[#9AB] hover:text-white'
              }`}
            >
              Friends
            </button>
          </div>
        </div>

        {displayedReviews.length === 0 ? (
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-10 text-center">
            <Users size={32} className="mx-auto text-[#678] mb-2" />
            <p className="text-sm font-bold text-white">No friend activity yet</p>
            <p className="text-xs text-[#9AB] mt-1">Follow cinephiles on the right to see their reviews and logs here!</p>
          </div>
        ) : (
          displayedReviews.map(rev => {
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
          })
        )}
      </div>

      {/* Discover Members Sidebar */}
      <div className="space-y-4">
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B8C4D0] pb-2.5 border-b border-[#2C3440]">
          Suggested Cinephiles
        </h2>
        <div className="bg-[#1C2228]/90 border border-[#2C3440] rounded-2xl divide-y divide-[#2C3440]/80 shadow-lg shadow-black/20">
          {communityUsers.map(member => {
            const isFollowing = currentUser?.following?.includes(member.uid);
            const isSelf = currentUser?.uid === member.uid;
            return (
              <div key={member.uid} className="p-4 space-y-2.5 hover:bg-[#242C34]/35 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div
                    onClick={() => onViewUser(member.uid)}
                    className="flex items-center gap-3 cursor-pointer group min-w-0"
                  >
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-[#2C3440] group-hover:ring-[#00E054] transition-all shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white group-hover:text-[#00E054] flex items-center gap-1 truncate transition-colors">
                        <span className="truncate">{member.name}</span>
                        {member.isVerified && <CheckCircle2 size={13} className="text-[#00E054] shrink-0" />}
                      </p>
                      <p className="text-xs text-[#7D8C9D] truncate">@{member.username}</p>
                    </div>
                  </div>
                  {!isSelf && (
                    <button
                      onClick={() => onToggleFollow(member.uid)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                        isFollowing
                          ? 'bg-[#242C34] text-white border border-[#2C3440]'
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
