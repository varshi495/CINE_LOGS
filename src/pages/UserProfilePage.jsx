import React, { useState } from 'react';
import { ChevronLeft, Edit3, Trash2 } from 'lucide-react';
import { MoviePosterCard } from '../components/MoviePosterCard.jsx';
import { ReviewCard } from '../components/ReviewCard.jsx';

export function UserProfilePage({
  profileUser,
  isOwnProfile,
  currentUser,
  movies,
  reviews,
  userLogs,
  watchlist,
  customLists,
  onSelectMovie,
  onToggleFollow,
  onUpdateProfile,
  onToggleWatchlist,
  onToggleWatched,
  onCreateList,
  onDeleteList,
  onBack
}) {
  const [subTab, setSubTab] = useState('watched'); // 'watched' | 'reviews' | 'watchlist' | 'lists'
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
    <div className="pt-6 space-y-8">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9AB] hover:text-white"
        >
          <ChevronLeft size={16} /> Back
        </button>
      )}

      {/* Profile Header Card */}
      <div className="bg-[#1C2228] border border-[#2C3440] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={profileUser.avatar}
            alt={profileUser.name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-[#00E054]"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-white">{profileUser.name}</h1>
              {profileUser.isVerified && (
                <span className="px-2 py-0.5 rounded-full bg-[#00E054]/15 text-[#00E054] text-[10px] font-bold uppercase">
                  Verified Patron
                </span>
              )}
            </div>
            <p className="text-xs text-[#678]">@{profileUser.username}</p>

            {editingBio ? (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  className="bg-[#14181C] border border-[#2C3440] rounded-lg px-3 py-1 text-xs text-white w-64"
                />
                <button
                  onClick={() => {
                    onUpdateProfile({ bio: bioDraft });
                    setEditingBio(false);
                  }}
                  className="px-3 py-1 rounded-lg bg-[#00E054] text-[#14181C] text-xs font-bold"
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
                    className="text-[#678] hover:text-white"
                  >
                    <Edit3 size={13} />
                  </button>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Stats Counters + Follow Button */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-5 text-center">
            <div>
              <p className="text-xl font-black text-white">{watchedMovies.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Films</p>
            </div>
            <div className="h-8 w-px bg-[#2C3440]" />
            <div>
              <p className="text-xl font-black text-white">{userReviews.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Reviews</p>
            </div>
            <div className="h-8 w-px bg-[#2C3440]" />
            <div>
              <p className="text-xl font-black text-white">{profileUser.followers?.length || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Followers</p>
            </div>
            <div className="h-8 w-px bg-[#2C3440]" />
            <div>
              <p className="text-xl font-black text-white">{profileUser.following?.length || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Following</p>
            </div>
          </div>

          {!isOwnProfile && (
            <button
              onClick={onToggleFollow}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-colors ${
                isFollowing
                  ? 'bg-[#242C34] text-white border border-[#2C3440]'
                  : 'bg-[#00E054] text-[#14181C]'
              }`}
            >
              {isFollowing ? 'Following' : '+ Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Four Favorite Films Showcase */}
      <section>
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] mb-3">
          Favorite Films
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl">
          {favoriteMovies.map(m => (
            <div
              key={m.id}
              onClick={() => onSelectMovie(m.id)}
              className="group relative aspect-[2/3] rounded-xl overflow-hidden border border-[#2C3440] hover:border-[#00E054] cursor-pointer"
            >
              <img src={m.poster} alt={m.title} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
                <p className="text-xs font-bold text-white truncate">{m.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Profile Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#2C3440] pb-3 overflow-x-auto">
        {[
          { id: 'watched', label: `Watched (${watchedMovies.length})` },
          { id: 'reviews', label: `Reviews (${userReviews.length})` },
          { id: 'watchlist', label: `Watchlist (${watchlistMovies.length})` },
          { id: 'lists', label: `Custom Lists (${customLists.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
              subTab === t.id
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#1C2228] text-[#9AB] hover:text-white'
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
            <p className="col-span-full text-sm text-[#678] py-8 text-center">No watched films logged yet.</p>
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
        <div className="space-y-4">
          {userReviews.length === 0 ? (
            <p className="text-sm text-[#678] py-8 text-center">No written reviews published yet.</p>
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
        <div className="space-y-4">
          {watchlistMovies.length === 0 ? (
            <p className="text-sm text-[#678] py-8 text-center">Your watchlist is currently empty.</p>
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
              className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                placeholder="New custom list title (e.g. Best Sci-Fi Soundtracks)..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
              />
              <input
                type="text"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder="Short description..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#00E054] text-[#14181C] font-extrabold text-xs uppercase"
              >
                + Create List
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customLists.map(lst => {
              const listMovies = lst.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
              return (
                <div key={lst.id} className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-white">{lst.title}</h3>
                      <p className="text-xs text-[#9AB]">{lst.description || "Curated film collection"}</p>
                    </div>
                    {isOwnProfile && (
                      <button
                        onClick={() => onDeleteList(lst.id)}
                        className="text-[#678] hover:text-rose-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {listMovies.length === 0 ? (
                      <span className="text-xs text-[#678]">Open any movie page and click "Add to Custom List".</span>
                    ) : (
                      listMovies.map(m => (
                        <img
                          key={m.id}
                          src={m.poster}
                          alt={m.title}
                          onClick={() => onSelectMovie(m.id)}
                          className="w-14 h-20 rounded-lg object-cover border border-[#2C3440] cursor-pointer hover:border-[#00E054]"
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
    </div>
  );
}
