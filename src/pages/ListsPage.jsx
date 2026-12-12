import React, { useState, useMemo } from 'react';
import { List, Search, Plus, Trash2, ChevronRight, X } from 'lucide-react';
import { ListExplorerModal } from '../components/ListExplorerModal.jsx';

export function ListsPage({
  movies,
  collections,
  customLists,
  currentUser,
  userLogs,
  watchlist,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist,
  onCreateList,
  onDeleteList,
  onOpenLogin
}) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'letterboxd' | 'custom'
  const [query, setQuery] = useState('');
  const [activeCollection, setActiveCollection] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const allCombined = useMemo(() => {
    const curated = [...collections].sort(
      (a, b) =>
        (String(b.curator || '').includes('Letterboxd') ? 1 : 0) -
        (String(a.curator || '').includes('Letterboxd') ? 1 : 0)
    );
    const mine = (customLists || []).map(l => ({
      ...l,
      curator: currentUser ? currentUser.name : 'Your List',
      isCustom: true,
      accent: 'from-[#00E054]/20 to-[#1C2228]'
    }));

    let pool = [];
    if (filterMode === 'letterboxd') {
      pool = curated.filter(c => String(c.curator || '').includes('Letterboxd'));
    } else if (filterMode === 'custom') {
      pool = mine;
    } else {
      pool = [...curated, ...mine];
    }

    const q = query.trim().toLowerCase();
    if (!q) return pool;
    return pool.filter(
      c =>
        c.title.toLowerCase().includes(q) ||
        String(c.description || '').toLowerCase().includes(q) ||
        String(c.curator || '').toLowerCase().includes(q)
    );
  }, [collections, customLists, currentUser, filterMode, query]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6 animate-fade-up">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-[#445566]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#00E054] mb-1">
            <List size={13} /> Curated Film Lists
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Letterboxd & Member Lists
          </h1>
          <p className="text-xs text-[#9AB] mt-1">
            Explore {collections.length} curated collections across {movies.length.toLocaleString()} indexed films, or build your own.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search size={13} className="absolute left-3 top-2.5 text-[#678]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter lists or curators..."
              className="w-full bg-[#2C3440]/70 border border-white/10 rounded-[4px] pl-8 pr-7 py-1.5 text-xs text-white placeholder-[#7D8C9D] focus:bg-[#1C2228] focus:border-[#40BCF4] focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-2 text-[#678] hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <button
            onClick={() => {
              if (!currentUser) {
                onOpenLogin();
                return;
              }
              setShowCreate(v => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
          >
            <Plus size={13} strokeWidth={3} />
            New List
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: `All Lists (${collections.length + (customLists?.length || 0)})` },
          {
            id: 'letterboxd',
            label: `Letterboxd Official (${collections.filter(c => String(c.curator || '').includes('Letterboxd')).length})`
          },
          { id: 'custom', label: `My Lists (${customLists?.length || 0})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterMode(tab.id)}
            className={`px-3 py-1.5 rounded-[3px] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
              filterMode === tab.id
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#2C3440]/60 text-[#9AB] hover:text-white hover:bg-[#2C3440]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Inline Create List Form */}
      {showCreate && currentUser && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTitle.trim()) return;
            onCreateList(newTitle.trim(), newDesc.trim());
            setNewTitle('');
            setNewDesc('');
            setShowCreate(false);
            setFilterMode('custom');
          }}
          className="bg-[#1C2228] border border-[#00E054]/40 rounded-[4px] p-4 flex flex-col sm:flex-row gap-3 animate-fade-up"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="List title (e.g. Rainy Night Neo-Noir)..."
            className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-[4px] px-3 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description..."
            className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-[4px] px-3 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider cursor-pointer"
          >
            Create List
          </button>
        </form>
      )}

      {/* Lists Grid */}
      {allCombined.length === 0 ? (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-12 text-center">
          <List size={36} className="mx-auto text-[#678] mb-3" />
          <h3 className="font-editorial text-lg font-bold text-white">No lists found</h3>
          <p className="text-xs text-[#9AB] mt-1">
            {filterMode === 'custom'
              ? 'Create your first list above or add films from any movie page.'
              : 'Try clearing your filter query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allCombined.map(col => {
            const colMovies = (col.movieIds || [])
              .map(id => movies.find(m => m.id === id))
              .filter(Boolean);
            return (
              <div
                key={col.id}
                onClick={() => setActiveCollection(col)}
                className="group bg-[#1C2228] border border-[#2C3440] hover:border-[#40BCF4]/70 rounded-[6px] p-4 flex flex-col justify-between gap-3.5 cursor-pointer transition-all shadow-lg"
              >
                <div className="space-y-3">
                  {/* Letterboxd 5-Poster Overlapping Strip */}
                  <div className="flex -space-x-2 rounded-[4px] overflow-hidden bg-[#14181C] p-1.5 border border-[#2C3440] min-h-[96px]">
                    {colMovies.length === 0 ? (
                      <div className="w-full flex items-center justify-center text-[11px] text-[#678]">
                        Empty list — open any film to add
                      </div>
                    ) : (
                      colMovies.slice(0, 5).map((m, idx) => (
                        <img
                          key={m.id}
                          src={m.poster}
                          alt={m.title}
                          style={{ zIndex: 10 - idx }}
                          className="w-1/5 aspect-[2/3] rounded-[3px] object-cover ring-1 ring-[#14181C] shadow-md group-hover:brightness-110 transition-all"
                        />
                      ))
                    )}
                  </div>

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-white group-hover:text-[#40BCF4] transition-colors line-clamp-1">
                        {col.title}
                      </h3>
                      {col.isCustom && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteList(col.id);
                          }}
                          title="Delete list"
                          className="text-[#678] hover:text-rose-400 p-0.5 cursor-pointer shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#9AB] line-clamp-2 mt-1 leading-relaxed">
                      {col.description || 'Curated film collection on CineLog.'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#2C3440]/80 flex items-center justify-between text-[11px] text-[#678]">
                  <span>
                    by <strong className="text-[#CBD5E1]">{col.curator}</strong> • {colMovies.length} {colMovies.length === 1 ? 'film' : 'films'}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-[#00E054] group-hover:translate-x-0.5 transition-transform">
                    Explore <ChevronRight size={13} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ListExplorerModal
        collection={activeCollection}
        movies={movies}
        userLogs={userLogs}
        watchlist={watchlist}
        onClose={() => setActiveCollection(null)}
        onSelectMovie={onSelectMovie}
        onToggleWatched={onToggleWatched}
        onToggleWatchlist={onToggleWatchlist}
      />
    </div>
  );
}
