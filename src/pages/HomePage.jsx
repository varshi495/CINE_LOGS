import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Play,
  ChevronRight,
  ChevronLeft,
  Star,
  Sparkles,
  List,
  MessageSquare,
  Award,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { MoviePosterCard } from '../components/MoviePosterCard.jsx';
import { ReviewCard } from '../components/ReviewCard.jsx';

export function HomePage({
  movies,
  recommendedMovies,
  reviews,
  collections,
  communityUsers,
  currentUser,
  userLogs,
  watchlist,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist,
  onLikeReview,
  onCommentReview,
  onExploreAll,
  onOpenSignup,
  onViewUser
}) {
  const trendingMovies = movies.filter(m => m.trending).slice(0, 6);
  const popularWeekMovies = movies.filter(m => m.popularWeek).slice(0, 6);
  const heroCandidates = trendingMovies.length > 0 ? trendingMovies.slice(0, 4) : movies.slice(0, 4);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (heroCandidates.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroCandidates.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [heroCandidates.length]);

  const heroMovie = heroCandidates[heroIndex % heroCandidates.length] || movies[0];

  return (
    <div className="space-y-12 pt-5 animate-fade-up">
      {/* CINEMATIC HERO SPOTLIGHT */}
      <section className="relative rounded-3xl overflow-hidden border border-[#2C3440] bg-[#1C2228] min-h-[400px] sm:min-h-[460px] flex items-end shadow-2xl shadow-black/50">
        <img
          key={heroMovie.id}
          src={heroMovie.backdrop}
          alt={heroMovie.title}
          className="absolute inset-0 w-full h-full object-cover opacity-60 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14181C] via-[#14181C]/70 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14181C] via-[#14181C]/75 to-transparent" />

        {/* Spotlight Switcher Controls */}
        {heroCandidates.length > 1 && (
          <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
            <button
              onClick={() => setHeroIndex(prev => (prev - 1 + heroCandidates.length) % heroCandidates.length)}
              className="p-2 rounded-full bg-black/50 hover:bg-black/80 border border-white/15 text-white backdrop-blur-md transition-colors cursor-pointer"
              aria-label="Previous featured film"
            >
              <ChevronLeft size={15} />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 border border-white/10 backdrop-blur-md">
              {heroCandidates.map((m, idx) => (
                <button
                  key={m.id}
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Feature ${m.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === heroIndex ? 'w-5 bg-[#00E054]' : 'w-1.5 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => setHeroIndex(prev => (prev + 1) % heroCandidates.length)}
              className="p-2 rounded-full bg-black/50 hover:bg-black/80 border border-white/15 text-white backdrop-blur-md transition-colors cursor-pointer"
              aria-label="Next featured film"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}

        <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00E054]/15 border border-[#00E054]/40 text-[#00E054] text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              <TrendingUp size={13} /> Trending Spotlight
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 border border-white/10 text-xs font-bold text-white backdrop-blur-sm">
              <Star size={12} className="fill-[#FACC15] text-[#FACC15]" />
              {heroMovie.rating.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 border border-white/10 text-xs font-medium text-[#B8C4D0] backdrop-blur-sm">
              <Clock size={12} /> {heroMovie.runtime}m
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.1]">
            {currentUser
              ? `Welcome back, ${currentUser.name.split(' ')[0]}.`
              : "Track films you’ve watched. Save those you want to see."}
          </h1>

          <p className="text-sm sm:text-base text-[#B8C4D0] leading-relaxed">
            {currentUser
              ? `Tonight's spotlight: ${heroMovie.title} (${heroMovie.year}) directed by ${heroMovie.director} — ${heroMovie.tagline || heroMovie.genres.join(' • ')}`
              : "Discover. Watch. Rate. Review. Join a thriving community of cinephiles logging films, curating lists, and sharing reviews."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!currentUser ? (
              <button
                onClick={onOpenSignup}
                className="px-6 py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-sm tracking-wide shadow-xl shadow-[#00E054]/20 transition-all cursor-pointer"
              >
                Get Started — It's Free
              </button>
            ) : (
              <button
                onClick={() => onSelectMovie(heroMovie.id)}
                className="px-6 py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-sm tracking-wide shadow-xl shadow-[#00E054]/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Play size={16} className="fill-current" /> Explore {heroMovie.title}
              </button>
            )}
            <button
              onClick={() => onSelectMovie(heroMovie.id)}
              className="px-5 py-3 rounded-xl bg-[#242C34]/85 hover:bg-[#2C3440] text-white border border-white/10 font-bold text-sm backdrop-blur-md transition-colors cursor-pointer"
            >
              {currentUser ? "Film Details" : `View ${heroMovie.title}`}
            </button>
            <button
              onClick={onExploreAll}
              className="px-4 py-3 rounded-xl text-[#B8C4D0] hover:text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Browse Catalog →
            </button>
          </div>
        </div>
      </section>

      {/* TRENDING MOVIES */}
      <section>
        <div className="flex items-center justify-between mb-5 pb-2.5 border-b border-[#2C3440]/80">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B8C4D0] flex items-center gap-2">
            <TrendingUp size={15} className="text-[#00E054]" /> Trending Movies
          </h2>
          <button
            onClick={onExploreAll}
            className="text-xs font-bold text-[#7D8C9D] hover:text-[#00E054] flex items-center gap-1 transition-colors cursor-pointer"
          >
            View All <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-5">
          {trendingMovies.map(movie => (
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
      </section>

      {/* POPULAR THIS WEEK */}
      <section>
        <div className="flex items-center justify-between mb-5 pb-2.5 border-b border-[#2C3440]/80">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B8C4D0] flex items-center gap-2">
            <Star size={15} className="text-[#FACC15]" /> Popular This Week
          </h2>
          <button
            onClick={onExploreAll}
            className="text-xs font-bold text-[#7D8C9D] hover:text-[#FACC15] flex items-center gap-1 transition-colors cursor-pointer"
          >
            More <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-5">
          {popularWeekMovies.map(movie => (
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
      </section>

      {/* PERSONALIZED RECOMMENDATIONS */}
      <section className="bg-gradient-to-br from-[#1C2228]/90 to-[#161B20] border border-[#2C3440] rounded-3xl p-5 sm:p-7 shadow-xl shadow-black/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
              <Sparkles size={16} className="text-[#00E054]" />
              {currentUser ? `Recommended For ${currentUser.name.split(' ')[0]}` : "Critically Acclaimed Picks For You"}
            </h2>
            <p className="text-xs text-[#7D8C9D] mt-1">
              Curated dynamically from your watched genres and top-rated favorites
            </p>
          </div>
          <button
            onClick={onExploreAll}
            className="self-start sm:self-auto text-xs font-bold text-[#00E054] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Explore All Films <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {recommendedMovies.map(movie => (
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
      </section>

      {/* FEATURED MOVIE COLLECTIONS */}
      <section>
        <div className="flex items-center justify-between mb-5 pb-2.5 border-b border-[#2C3440]/80">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B8C4D0] flex items-center gap-2">
            <List size={15} className="text-[#FACC15]" /> Featured Movie Collections
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {collections.map(col => {
            const colMovies = col.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
            return (
              <div
                key={col.id}
                className={`group rounded-2xl border border-[#2C3440] bg-gradient-to-br ${col.accent || 'from-[#1C2228] to-[#242C34]'} bg-[#1C2228] p-5 hover:border-[#00E054]/60 transition-all duration-300 shadow-lg shadow-black/20 flex flex-col justify-between`}
              >
                <div>
                  {/* Overlapping Poster Stack */}
                  <div className="flex -space-x-3 group-hover:-space-x-1.5 transition-all duration-300 mb-5">
                    {colMovies.slice(0, 5).map((m, idx) => (
                      <img
                        key={m.id}
                        src={m.poster}
                        alt={m.title}
                        onClick={() => onSelectMovie(m.id)}
                        style={{ zIndex: 10 - idx }}
                        className="w-16 h-24 rounded-xl object-cover border-2 border-[#14181C] shadow-lg cursor-pointer hover:-translate-y-2 hover:z-30 transition-all duration-200"
                      />
                    ))}
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#00E054] transition-colors">
                    {col.title}
                  </h3>
                  <p className="text-xs text-[#9AB] mt-1.5 line-clamp-2 leading-relaxed">
                    {col.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2C3440]/70 flex items-center justify-between text-[11px] text-[#7D8C9D]">
                  <span>
                    Curated by <strong className="text-gray-200">{col.curator}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#00E054]/10 text-[#00E054] font-bold">
                    {colMovies.length} films
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENTLY REVIEWED MOVIES (SOCIAL FEED PREVIEW) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#2C3440]/80">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B8C4D0] flex items-center gap-2">
              <MessageSquare size={15} className="text-[#00E054]" /> Popular Reviews This Week
            </h2>
          </div>
          {reviews.slice(0, 4).map(review => {
            const movie = movies.find(m => m.id === review.movieId);
            if (!movie) return null;
            return (
              <ReviewCard
                key={review.id}
                review={review}
                movie={movie}
                currentUser={currentUser}
                onSelectMovie={onSelectMovie}
                onLike={() => onLikeReview(review.id)}
                onComment={(txt) => onCommentReview(review.id, txt)}
                onViewUser={onViewUser}
              />
            );
          })}
        </div>

        {/* Popular Reviewers Sidebar */}
        <div className="space-y-4">
          <div className="pb-2.5 border-b border-[#2C3440]/80">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B8C4D0] flex items-center gap-2">
              <Award size={15} className="text-[#FACC15]" /> Popular Reviewers
            </h2>
          </div>
          <div className="bg-[#1C2228]/90 border border-[#2C3440] rounded-2xl divide-y divide-[#2C3440]/80 overflow-hidden shadow-lg shadow-black/20">
            {communityUsers.slice(0, 6).map(member => (
              <div key={member.uid} className="p-4 flex items-center justify-between gap-3 hover:bg-[#242C34]/40 transition-colors">
                <div
                  onClick={() => onViewUser(member.uid)}
                  className="flex items-center gap-3 cursor-pointer group min-w-0"
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#2C3440] group-hover:ring-[#00E054] transition-all shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white group-hover:text-[#00E054] flex items-center gap-1 truncate transition-colors">
                      <span className="truncate">{member.name}</span>
                      {member.isVerified && <CheckCircle2 size={13} className="text-[#00E054] shrink-0" />}
                    </p>
                    <p className="text-xs text-[#7D8C9D] truncate">
                      @{member.username} • {member.followers.length} followers
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onViewUser(member.uid)}
                  className="px-3 py-1.5 rounded-lg bg-[#242C34] hover:bg-[#00E054] hover:text-[#14181C] text-xs font-bold text-white transition-colors shrink-0 cursor-pointer"
                >
                  Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
