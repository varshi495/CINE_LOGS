import React, { useState, useEffect } from 'react';
import { ChevronLeft, Edit3, Trash2 } from 'lucide-react';
import { MoviePosterCard } from '../components/MoviePosterCard.jsx';
import { ReviewCard } from '../components/ReviewCard.jsx';
import { StatsDashboardPage } from './StatsDashboardPage.jsx';

export function UserProfilePage({
  profileUser,
  isOwnProfile,
  currentUser,
  movies,
  reviews,
  userLogs,
  watchlist,
  customLists,
  initialSubTab = 'watched',
  onSelectMovie,
  onToggleFollow,
  onUpdateProfile,
  onToggleWatchlist,
  onToggleWatched,
  onCreateList,
  onDeleteList,
  onOpenLogin,
  onBack
}) {
  const [subTab, setSubTab] = useState(initialSubTab); // 'watched' | 'reviews' | 'watchlist' | 'lists' | 'stats'

  useEffect(() => {
    setSubTab(initialSubTab || 'watched');
  }, [profileUser.uid, initialSubTab]);
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(profileUser.bio || "");
  const [newListTitle, setNewListTitle] = useState("");
  const [newListDesc, setNewListDesc] = useState("");

  const watchedMovieIds = Object.keys(userLogs).filter(id => userLogs[id]?.watched);
  const watchedMovies = watchedMovieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
  const watchlistMovies = watchlist.map(id => movies.find(m => m.id === id)).filter(Boolean);
  const userReviews = reviews.filter(r => r.userId === profileUser.uid);
  const favoriteMovies = (profileUser.favorites || ["m1", "m3", "m4", "m11"])
    .map(id => movies.find(m => m.id === id))
    .filter(Boolean);

  const isFollowing = currentUser?.following?.includes(profileUser.uid);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8 animate-fade-up">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-[#2C3440]/70 border border-white/10 text-xs font-bold text-[#DDE4EC] hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} /> Back
        </button>
      )}

      {/* Letterboxd Member Profile Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#2C3440]">
        <div className="flex items-center gap-5">
          <img
            src={profileUser.avatar}
            alt={profileUser.name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-2 ring-white/20 shrink-0"
          />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {profileUser.name}
              </h1>
              {profileUser.isVerified && (
                <span className="px-2 py-0.5 rounded-[3px] bg-[#00E054]/15 border border-[#00E054]/30 text-[#00E054] text-[10px] font-bold uppercase tracking-wider">
                  Patron
                </span>
              )}
              {!isOwnProfile && (
                <button
                  onClick={onToggleFollow}
                  className={`px-3.5 py-1 rounded-[3px] text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                    isFollowing
                      ? 'bg-[#2C3440] text-white border border-white/10'
                      : 'bg-[#00E054] hover:bg-[#00c449] text-[#14181C]'
                  }`}
                >
                  {isFollowing ? 'Following' : '+ Follow'}
                </button>
              )}
            </div>
            <p className="text-xs text-[#678]">@{profileUser.username}</p>

            {editingBio ? (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  className="bg-[#1C2228] border border-[#445566] rounded-[4px] px-3 py-1.5 text-xs text-white w-64 focus:border-[#00E054] focus:outline-none"
                />
                <button
                  onClick={() => {
                    onUpdateProfile({ bio: bioDraft });
                    setEditingBio(false);
                  }}
                  className="px-3 py-1.5 rounded-[4px] bg-[#00E054] text-[#14181C] text-xs font-extrabold cursor-pointer"
                >
                  Save
                </button>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#9AB] max-w-lg flex items-center gap-2">
                {profileUser.bio}
                {isOwnProfile && (
                  <button
                    onClick={() => {
                      setBioDraft(profileUser.bio || "");
                      setEditingBio(true);
                    }}
                    title="Edit bio"
                    className="text-[#678] hover:text-[#40BCF4] transition-colors cursor-pointer"
                  >
                    <Edit3 size={13} />
                  </button>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Letterboxd Right Stat Counters */}
        <div className="flex items-center gap-5 text-center">
          <div>
            <p className="text-2xl font-light text-white tabular-nums">{watchedMovies.length}</p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#678] font-bold">Films</p>
          </div>
          <div className="h-9 w-px bg-[#2C3440]" />
          <div>
            <p className="text-2xl font-light text-white tabular-nums">{userReviews.length}</p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#678] font-bold">Reviews</p>
          </div>
          <div className="h-9 w-px bg-[#2C3440]" />
          <div>
            <p className="text-2xl font-light text-white tabular-nums">{profileUser.following?.length || 0}</p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#678] font-bold">Following</p>
          </div>
          <div className="h-9 w-px bg-[#2C3440]" />
          <div>
            <p className="text-2xl font-light text-white tabular-nums">{profileUser.followers?.length || 0}</p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#678] font-bold">Followers</p>
          </div>
        </div>
      </div>

      {/* Four Favorite Films Showcase */}
      <section>
        <div className="mb-3.5 pb-1.5 border-b border-[#445566]">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB]">
            Favorite Films
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl">
          {favoriteMovies.map(m => (
            <div
              key={m.id}
              onClick={() => onSelectMovie(m.id)}
              className="group relative aspect-[2/3] rounded-[4px] overflow-hidden ring-1 ring-white/10 hover:ring-2 hover:ring-[#00E054] transition-all cursor-pointer shadow-lg"
            >
              <img
                src={m.poster}
                alt={m.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/95 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-xs font-bold text-white truncate">{m.title}</p>
                <p className="text-[10px] text-[#9AB]">{m.year}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Profile Sub-Navigation Tabs (Letterboxd Dark Bar) */}
      <div className="flex items-center gap-6 border-b border-[#445566] overflow-x-auto no-scrollbar">
        {[
          { id: 'watched', label: `Films (${watchedMovies.length})` },
          { id: 'reviews', label: `Reviews (${userReviews.length})` },
          { id: 'watchlist', label: `Watchlist (${watchlistMovies.length})` },
          { id: 'lists', label: `Lists (${customLists.length})` },
          { id: 'stats', label: 'Stats' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`pb-2.5 text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
              subTab === t.id
                ? 'border-[#00E054] text-white'
                : 'border-transparent text-[#9AB] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sub-Tab Content */}
      {subTab === 'watched' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {watchedMovies.length === 0 ? (
            <div className="col-span-full bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-10 text-center">
              <p className="text-sm font-medium text-[#9AB]">No watched films logged yet.</p>
            </div>
          ) : (
            watchedMovies.map(m => (
              <MoviePosterCard
                key={m.id}
                movie={m}
                userLog={userLogs[m.id]}
                inWatchlist={watchlist.includes(m.id)}
                onSelect={onSelectMovie}
                onToggleWatched={onToggleWatched}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))
          )}
        </div>
      )}

      {subTab === 'reviews' && (
        <div>
          {userReviews.length === 0 ? (
            <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-10 text-center">
              <p className="text-sm font-medium text-[#9AB]">No written reviews published yet.</p>
            </div>
          ) : (
            userReviews.map(rev => (
              <ReviewCard
                key={rev.id}
                review={rev}
                movie={movies.find(m => m.id === rev.movieId)}
                currentUser={currentUser}
                onSelectMovie={onSelectMovie}
                onLike={() => {}}
                onComment={() => {}}
              />
            ))
          )}
        </div>
      )}

      {subTab === 'watchlist' && (
        <div>
          {watchlistMovies.length === 0 ? (
            <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-10 text-center">
              <p className="text-sm font-medium text-[#9AB]">Your watchlist is currently empty.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {watchlistMovies.map(m => (
                <MoviePosterCard
                  key={m.id}
                  movie={m}
                  userLog={userLogs[m.id]}
                  inWatchlist={true}
                  onSelect={onSelectMovie}
                  onToggleWatched={onToggleWatched}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'lists' && (
        <div className="space-y-6">
          {isOwnProfile && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newListTitle.trim()) return;
                onCreateList(newListTitle.trim(), newListDesc.trim());
                setNewListTitle("");
                setNewListDesc("");
              }}
              className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-4 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                placeholder="New list title (e.g. Best Sci-Fi Soundtracks)..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-[4px] px-3 py-2 text-xs text-white focus:border-[#40BCF4] focus:outline-none"
              />
              <input
                type="text"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder="Short description..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-[4px] px-3 py-2 text-xs text-white focus:border-[#40BCF4] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider cursor-pointer"
              >
                + New List
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customLists.map(lst => {
              const listMovies = lst.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
              return (
                <div key={lst.id} className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">{lst.title}</h3>
                      <p className="text-xs text-[#9AB]">{lst.description || "Curated film collection"}</p>
                    </div>
                    {isOwnProfile && (
                      <button
                        onClick={() => onDeleteList(lst.id)}
                        className="text-[#678] hover:text-rose-400 cursor-pointer"
                        title="Delete list"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {listMovies.length === 0 ? (
                      <span className="text-xs text-[#678]">Open any film page and click "Add to lists…".</span>
                    ) : (
                      listMovies.map(m => (
                        <img
                          key={m.id}
                          src={m.poster}
                          alt={m.title}
                          onClick={() => onSelectMovie(m.id)}
                          className="w-14 h-20 rounded-[3px] object-cover ring-1 ring-white/10 hover:ring-[#00E054] cursor-pointer"
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'stats' && (
        <StatsDashboardPage
          embedded
          movies={movies}
          userLogs={userLogs}
          reviews={userReviews}
          profileUser={profileUser}
          currentUser={currentUser}
          onOpenLogin={onOpenLogin}
        />
      )}
    </div>
  );
}
