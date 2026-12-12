import React from 'react';
import { List, X } from 'lucide-react';
import { MoviePosterCard } from './MoviePosterCard.jsx';

export function ListExplorerModal({
  collection,
  movies,
  userLogs,
  watchlist,
  onClose,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist
}) {
  if (!collection) return null;

  const listMovies = (collection.movieIds || [])
    .map(id => movies.find(m => m.id === id))
    .filter(Boolean);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1C2228] border border-[#2C3440] rounded-[6px] w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-fade-up"
      >
        <div
          className={`p-5 border-b border-[#2C3440] bg-gradient-to-r ${
            collection.accent || 'from-[#00E054]/20 to-[#1C2228]'
          } flex items-start justify-between gap-4`}
        >
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#00E054] mb-1">
              <List size={12} /> Curated List • {collection.curator || 'CineLog Member'}
            </div>
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-white">
              {collection.title}
            </h2>
            {collection.description && (
              <p className="text-xs text-[#9AB] mt-1 max-w-2xl">
                {collection.description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[4px] bg-[#14181C]/70 text-[#9AB] hover:text-white cursor-pointer"
            aria-label="Close list"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          {listMovies.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#678]">
              No films added to this list yet. Open any movie page and click "Add to lists…".
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {listMovies.map((movie, idx) => (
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
                      onClose();
                      onSelectMovie(id);
                    }}
                    onToggleWatched={onToggleWatched}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
