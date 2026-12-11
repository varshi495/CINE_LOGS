import React from 'react';
import {
  TrendingUp,
  Play,
  ChevronRight,
  Star,
  Sparkles,
  List,
  MessageSquare,
  Award,
  CheckCircle2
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
  const heroMovie = movies[0]; // Dune: Part Two
  const trendingMovies = movies.filter(m => m.trending).slice(0, 6);
  const popularWeekMovies = movies.filter(m => m.popularWeek).slice(0, 6);

  return (
    <div className="space-y-12 pt-4">
      {/* CINEMATIC HERO BANNER */}
      <section className="relative rounded-3xl overflow-hidden border border-[#2C3440] bg-[#1C2228] min-h-[380px] sm:min-h-[440px] flex items-end">
        <img
          src={heroMovie.backdrop}
          alt={heroMovie.title}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14181C] via-[#14181C]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14181C] via-[#14181C]/60 to-transparent" />

        <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E054]/15 border border-[#00E054]/40 text-[#00E054] text-xs font-bold uppercase tracking-wider">
            <TrendingUp size={13} /> #1 Trending on CineLog
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            {currentUser
              ? `Welcome back, ${currentUser.name.split(' ')[0]}.`
              : "Track films you’ve watched. Save those you want to see."}
          </h1>
          <p className="text-sm sm:text-base text-[#9AB] leading-relaxed">
            {currentUser
              ? `Featured tonight: ${heroMovie.title} (${heroMovie.year}) directed by ${heroMovie.director}.`
              : "Discover. Watch. Rate. Review. Join a thriving community of cinephiles logging films, curating lists, and sharing reviews."}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!currentUser ? (
              <button
                onClick={onOpenSignup}
                className="px-6 py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-sm tracking-wide shadow-xl shadow-[#00E054]/20 transition-all"
              >
                Get Started — It's Free
              </button>
            ) : (
              <button
                onClick={() => onSelectMovie(heroMovie.id)}
                className="px-6 py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-sm tracking-wide shadow-xl shadow-[#00E054]/20 transition-all flex items-center gap-2"
              >
                <Play size={16} className="fill-current" /> Explore {heroMovie.title}
              </button>
            )}
            <button
              onClick={onExploreAll}
              className="px-5 py-3 rounded-xl bg-[#242C34]/90 hover:bg-[#2C3440] text-white border border-[#2C3440] font-bold text-sm transition-colors"
            >
              Browse Catalog
            </button>
          </div>
        </div>
      </section>

      {/* TRENDING MOVIES */}
      <section>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#2C3440]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
            <TrendingUp size={15} className="text-[#00E054]" /> Trending Movies
          </h2>
          <button
            onClick={onExploreAll}
            className="text-xs font-bold text-[#678] hover:text-[#00E054] flex items-center gap-1"
          >
            View All <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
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
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#2C3440]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
            <Star size={15} className="text-[#FACC15]" /> Popular This Week
          </h2>
          <button
            onClick={onExploreAll}
            className="text-xs font-bold text-[#678] hover:text-[#FACC15] flex items-center gap-1"
          >
            More <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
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
      <section className="bg-[#1C2228]/70 border border-[#2C3440] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
              <Sparkles size={16} className="text-[#00E054]" />
              {currentUser ? `Recommended For ${currentUser.name.split(' ')[0]}` : "Critically Acclaimed Picks For You"}
            </h2>
            <p className="text-xs text-[#678] mt-0.5">
              Curated dynamically from your watched genres and top-rated favorites
            </p>
          </div>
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
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#2C3440]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
            <List size={15} className="text-[#FACC15]" /> Featured Movie Collections
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {collections.map(col => {
            const colMovies = col.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
            return (
              <div
                key={col.id}
                className={`rounded-2xl border border-[#2C3440] bg-gradient-to-br ${col.accent || 'from-[#1C2228] to-[#242C34]'} bg-[#1C2228] p-5 hover:border-[#00E054]/60 transition-all`}
              >
                {/* Overlapping Poster Stack */}
                <div className="flex -space-x-4 mb-4">
                  {colMovies.slice(0, 5).map((m, idx) => (
                    <img
                      key={m.id}
                      src={m.poster}
                      alt={m.title}
                      onClick={() => onSelectMovie(m.id)}
                      style={{ zIndex: 10 - idx }}
                      className="w-16 h-24 rounded-lg object-cover border-2 border-[#14181C] shadow-lg cursor-pointer hover:-translate-y-1.5 transition-transform"
                    />
                  ))}
                </div>
                <h3 className="text-base font-bold text-white">{col.title}</h3>
                <p className="text-xs text-[#9AB] mt-1 line-clamp-2">{col.description}</p>
                <div className="mt-3 pt-3 border-t border-[#2C3440]/70 flex items-center justify-between text-[11px] text-[#678]">
                  <span>Curated by <strong className="text-gray-300">{col.curator}</strong></span>
                  <span className="text-[#00E054] font-bold">{colMovies.length} films</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENTLY REVIEWED MOVIES (SOCIAL FEED PREVIEW) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#2C3440]">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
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
          <div className="pb-2 border-b border-[#2C3440]">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
              <Award size={15} className="text-[#FACC15]" /> Popular Reviewers
            </h2>
          </div>
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl divide-y divide-[#2C3440]">
            {communityUsers.map(member => (
              <div key={member.uid} className="p-4 flex items-center justify-between gap-3">
                <div
                  onClick={() => onViewUser(member.uid)}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#2C3440] group-hover:border-[#00E054]"
                  />
                  <div>
                    <p className="text-sm font-bold text-white group-hover:text-[#00E054] flex items-center gap-1">
                      {member.name}
                      {member.isVerified && <CheckCircle2 size={13} className="text-[#00E054]" />}
                    </p>
                    <p className="text-xs text-[#678]">@{member.username} • {member.followers.length} followers</p>
                  </div>
                </div>
                <button
                  onClick={() => onViewUser(member.uid)}
                  className="px-3 py-1 rounded-lg bg-[#242C34] hover:bg-[#2C3440] text-xs font-bold text-white"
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
