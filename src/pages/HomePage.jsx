import React, { useState, useEffect } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Eye,
  Heart,
  Star,
  List,
  MessageSquare,
  Calendar,
  Sparkles,
  CheckCircle2,
  Play,
  X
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
  const [activeCollection, setActiveCollection] = useState(null);
  const [showAllLists, setShowAllLists] = useState(false);
  const orderedCollections = [...collections].sort(
    (a, b) => (String(b.curator || '').includes('Letterboxd') ? 1 : 0) - (String(a.curator || '').includes('Letterboxd') ? 1 : 0)
  );

  useEffect(() => {
    if (heroCandidates.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroCandidates.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [heroCandidates.length]);

  const heroMovie = heroCandidates[heroIndex % heroCandidates.length] || movies[0];

  const letterboxdFeatures = [
    {
      icon: Eye,
      text: "Keep track of every film you’ve ever watched (or just start from the day you join).",
      hoverAccent: "hover:bg-[#00E054]/15 hover:border-[#00E054]/40 group-hover:text-[#00E054]"
    },
    {
      icon: Heart,
      text: "Show some love for your favorite films, lists and reviews with a “like”.",
      hoverAccent: "hover:bg-[#FF8000]/15 hover:border-[#FF8000]/40 group-hover:text-[#FF8000]"
    },
    {
      icon: MessageSquare,
      text: "Write and share reviews, and follow friends and other members to read theirs.",
      hoverAccent: "hover:bg-[#40BCF4]/15 hover:border-[#40BCF4]/40 group-hover:text-[#40BCF4]"
    },
    {
      icon: Star,
      text: "Rate each film on a five-star scale (with halves) to record and share your reaction.",
      hoverAccent: "hover:bg-[#00E054]/15 hover:border-[#00E054]/40 group-hover:text-[#00E054]"
    },
    {
      icon: Calendar,
      text: "Keep a diary of your film watching and build a personal watchlist for later.",
      hoverAccent: "hover:bg-[#FF8000]/15 hover:border-[#FF8000]/40 group-hover:text-[#FF8000]"
    },
    {
      icon: List,
      text: "Compile and share lists of films on any topic and explore curated collections.",
      hoverAccent: "hover:bg-[#40BCF4]/15 hover:border-[#40BCF4]/40 group-hover:text-[#40BCF4]"
    }
  ];

  return (
    <div className="animate-fade-up">
      {/* FULL-BLEED LETTERBOXD-STYLE FADING BACKDROP HERO */}
      <section className="relative w-full min-h-[430px] sm:min-h-[500px] flex items-end justify-center overflow-hidden bg-[#14181C]">
        <div className="absolute inset-0 max-w-[1280px] mx-auto">
          <img
            key={heroMovie.id}
            src={heroMovie.backdrop}
            alt={heroMovie.title}
            className="w-full h-full object-cover object-center opacity-70 transition-opacity duration-700"
          />
          {/* Signature 4-side Letterboxd radial + linear vignette into #14181C */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#14181C] via-[#14181C]/45 to-[#14181C]/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#14181C] via-transparent to-[#14181C]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#14181C_95%)]" />
        </div>

        {/* Backdrop Film Attribution + Switcher */}
        <div className="absolute top-4 right-4 sm:right-8 z-20 flex items-center gap-2">
          <button
            onClick={() => onSelectMovie(heroMovie.id)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-black/55 hover:bg-black/80 border border-white/10 text-[11px] font-medium text-[#CDD8E3] hover:text-white backdrop-blur-md transition-colors cursor-pointer"
          >
            <span>Still from <strong className="text-white">{heroMovie.title}</strong> ({heroMovie.year})</span>
          </button>
          {heroCandidates.length > 1 && (
            <div className="flex items-center gap-1 bg-black/55 border border-white/10 rounded-[4px] p-0.5 backdrop-blur-md">
              <button
                onClick={() => setHeroIndex(prev => (prev - 1 + heroCandidates.length) % heroCandidates.length)}
                className="p-1 text-[#9AB] hover:text-white cursor-pointer"
                aria-label="Previous backdrop"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setHeroIndex(prev => (prev + 1) % heroCandidates.length)}
                className="p-1 text-[#9AB] hover:text-white cursor-pointer"
                aria-label="Next backdrop"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Centered Editorial Headline */}
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14 text-center space-y-5">
          {!currentUser ? (
            <>
              <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white leading-[1.18] tracking-tight drop-shadow-lg">
                Track films you’ve watched.
                <br />
                Save those you want to see.
                <br />
                <span className="text-[#DDE4EC]">Tell your friends what’s good.</span>
              </h1>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={onOpenSignup}
                  className="px-6 py-3 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs sm:text-sm uppercase tracking-[0.09em] shadow-xl shadow-[#00E054]/20 transition-all cursor-pointer"
                >
                  Get started — it’s free!
                </button>
                <button
                  onClick={onExploreAll}
                  className="px-5 py-3 rounded-[4px] bg-[#2C3440]/85 hover:bg-[#445566] text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  Browse Films
                </button>
              </div>
              <p className="text-xs text-[#9AB] tracking-wide">
                The social network for film lovers on CineLog.
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#00E054]">
                Welcome back, {currentUser.name.split(' ')[0]}
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-white leading-tight drop-shadow-lg">
                Here’s what CineLog is watching tonight.
              </h1>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => onSelectMovie(heroMovie.id)}
                  className="px-5 py-2.5 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-[0.09em] flex items-center gap-2 shadow-lg shadow-[#00E054]/20 cursor-pointer"
                >
                  <Play size={14} className="fill-current" /> Open {heroMovie.title}
                </button>
                <button
                  onClick={onExploreAll}
                  className="px-5 py-2.5 rounded-[4px] bg-[#2C3440]/90 hover:bg-[#445566] text-white font-bold text-xs uppercase tracking-[0.08em] cursor-pointer"
                >
                  Explore Catalog
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* MAIN EDITORIAL CONTENT */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12 pt-2">
        {/* POPULAR THIS WEEK */}
        <section>
          <div className="flex items-center justify-between mb-3.5 pb-1.5 border-b border-[#445566]">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
              Popular Films This Week
            </h2>
            <button
              onClick={onExploreAll}
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#678] hover:text-white flex items-center gap-0.5 cursor-pointer"
            >
              More <ChevronRight size={13} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 sm:gap-4">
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

        {/* "CINELOG LETS YOU..." FEATURE GRID (Iconic Letterboxd 2x3 Tiles) */}
        {!currentUser && (
          <section>
            <div className="mb-3.5 pb-1.5 border-b border-[#445566]">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
                CineLog Lets You…
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {letterboxdFeatures.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={i}
                    onClick={onOpenSignup}
                    className={`group bg-[#2C3440]/60 border border-white/5 rounded-[4px] p-4 flex items-start gap-3.5 transition-all cursor-pointer ${feat.hoverAccent}`}
                  >
                    <Icon size={26} className="text-[#678] shrink-0 mt-0.5 transition-colors" />
                    <p className="text-xs sm:text-[13px] text-[#9AB] group-hover:text-white leading-relaxed transition-colors">
                      {feat.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TRENDING ON CINELOG */}
        <section>
          <div className="flex items-center justify-between mb-3.5 pb-1.5 border-b border-[#445566]">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
              Trending on CineLog
            </h2>
            <button
              onClick={onExploreAll}
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#678] hover:text-white flex items-center gap-0.5 cursor-pointer"
            >
              View All <ChevronRight size={13} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 sm:gap-4">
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

        {/* RECOMMENDED FOR YOU */}
        <section>
          <div className="flex items-center justify-between mb-3.5 pb-1.5 border-b border-[#445566]">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB] flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#00E054]" />
              {currentUser ? `Recommended For ${currentUser.name.split(' ')[0]}` : "Critically Acclaimed Picks"}
            </h2>
            <button
              onClick={onExploreAll}
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#678] hover:text-white flex items-center gap-0.5 cursor-pointer"
            >
              Browse <ChevronRight size={13} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 sm:gap-4">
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

        {/* TWO-COLUMN REVIEWS & LISTS / REVIEWERS */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left 2/3: Popular Reviews This Week */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-1 pb-1.5 border-b border-[#445566]">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
                Popular Reviews This Week
              </h2>
            </div>
            <div>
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
          </div>

          {/* Right 1/3: Popular Lists + Popular Reviewers */}
          <div className="space-y-8">
            {/* Curated & Letterboxd Lists */}
            <div>
              <div className="mb-3 pb-1.5 border-b border-[#445566] flex items-center justify-between">
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
                  Popular Lists ({collections.length})
                </h2>
                {collections.length > 6 && (
                  <button
                    onClick={() => setShowAllLists(v => !v)}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#00E054] hover:underline cursor-pointer"
                  >
                    {showAllLists ? 'Show Fewer' : `View All ${collections.length}`}
                  </button>
                )}
              </div>
              <div className="space-y-4">
                {(showAllLists ? orderedCollections : orderedCollections.slice(0, 6)).map(col => {
                  const colMovies = col.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
                  return (
                    <div key={col.id} className="group space-y-2">
                      {/* Letterboxd Overlapping Poster Strip */}
                      <div className="flex -space-x-2 rounded-[4px] overflow-hidden bg-[#1C2228] p-1.5 border border-[#2C3440] group-hover:border-[#40BCF4]/60 transition-colors">
                        {colMovies.slice(0, 5).map((m, idx) => (
                          <img
                            key={m.id}
                            src={m.poster}
                            alt={m.title}
                            onClick={() => onSelectMovie(m.id)}
                            style={{ zIndex: 10 - idx }}
                            className="w-1/5 aspect-[2/3] rounded-[3px] object-cover ring-1 ring-[#14181C] shadow-md cursor-pointer hover:scale-105 hover:z-20 transition-transform"
                          />
                        ))}
                      </div>
                      <div
                        onClick={() => setActiveCollection(col)}
                        className="cursor-pointer"
                      >
                        <h3 className="text-sm font-bold text-white group-hover:text-[#40BCF4] transition-colors flex items-center justify-between gap-2">
                          <span className="truncate">{col.title}</span>
                          <ChevronRight size={13} className="text-[#678] group-hover:text-[#40BCF4] shrink-0" />
                        </h3>
                        <p className="text-[11px] text-[#678]">
                          Curated by <strong className="text-[#9AB]">{col.curator}</strong> • {colMovies.length} films
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Popular Reviewers */}
            <div>
              <div className="mb-2 pb-1.5 border-b border-[#445566]">
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
                  Popular Reviewers
                </h2>
              </div>
              <div className="divide-y divide-[#2C3440]">
                {communityUsers.slice(0, 5).map(member => (
                  <div key={member.uid} className="py-3 flex items-center justify-between gap-3">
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
                        <p className="text-[11px] text-[#678] truncate">
                          @{member.username} • {member.followers.length} followers
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => onViewUser(member.uid)}
                      className="px-2.5 py-1 rounded-[3px] bg-[#2C3440] hover:bg-[#445566] text-[10px] font-bold uppercase tracking-wider text-white transition-colors shrink-0 cursor-pointer"
                    >
                      Profile
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Letterboxd List Explorer Modal */}
      {activeCollection && (
        <div
          onClick={() => setActiveCollection(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C2228] border border-[#2C3440] rounded-[6px] w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-fade-up"
          >
            <div className={`p-5 border-b border-[#2C3440] bg-gradient-to-r ${activeCollection.accent || 'from-[#00E054]/20 to-[#1C2228]'} flex items-start justify-between gap-4`}>
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#00E054] mb-1">
                  <List size={12} /> Curated List • {activeCollection.curator}
                </div>
                <h2 className="font-editorial text-xl sm:text-2xl font-bold text-white">
                  {activeCollection.title}
                </h2>
                <p className="text-xs text-[#9AB] mt-1 max-w-2xl">
                  {activeCollection.description}
                </p>
              </div>
              <button
                onClick={() => setActiveCollection(null)}
                className="p-1.5 rounded-[4px] bg-[#14181C]/70 text-[#9AB] hover:text-white cursor-pointer"
                aria-label="Close list"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {activeCollection.movieIds
                .map(id => movies.find(m => m.id === id))
                .filter(Boolean)
                .map((movie, idx) => (
                  <div key={movie.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#678] px-0.5">
                      <span>#{idx + 1}</span>
                      <span className="text-[#00E054]">{movie.rating.toFixed(1)} ★</span>
                    </div>
                    <MoviePosterCard
                      movie={movie}
                      userLog={userLogs[movie.id]}
                      inWatchlist={watchlist.includes(movie.id)}
                      onSelect={(id) => {
                        setActiveCollection(null);
                        onSelectMovie(id);
                      }}
                      onToggleWatched={onToggleWatched}
                      onToggleWatchlist={onToggleWatchlist}
                    />
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
