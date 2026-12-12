import React from 'react';
import { Film, Clock, MessageSquare, Award, Star } from 'lucide-react';

export function StatsDashboardPage({
  movies,
  userLogs,
  reviews,
  currentUser,
  profileUser = null,
  embedded = false,
  onOpenLogin
}) {
  const displayUser = profileUser || currentUser;
  const watchedIds = Object.keys(userLogs || {}).filter(id => userLogs[id]?.watched);
  const sampleFallbackIds = ["m1", "m2", "m3", "m4", "m5", "m7", "m11", "m14"];
  const activeIds = watchedIds.length > 0 ? watchedIds : sampleFallbackIds;
  const activeMovies = activeIds.map(id => movies.find(m => m.id === id)).filter(Boolean);

  const totalHours = Math.round(activeMovies.reduce((sum, m) => sum + (m.runtime || 120), 0) / 60);

  const ratedEntries = Object.values(userLogs).filter(l => l?.rating > 0);
  const avgRating =
    ratedEntries.length > 0
      ? (ratedEntries.reduce((sum, l) => sum + l.rating, 0) / ratedEntries.length).toFixed(1)
      : activeMovies.length > 0
      ? (activeMovies.reduce((sum, m) => sum + m.rating, 0) / activeMovies.length).toFixed(1)
      : "0.0";

  const genreCounts = {};
  activeMovies.forEach(m => {
    m.genres.forEach(g => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
  });
  const topGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxGenreCount = topGenres[0]?.[1] || 1;

  const directorCounts = {};
  activeMovies.forEach(m => {
    directorCounts[m.director] = (directorCounts[m.director] || 0) + 1;
  });
  const topDirectors = Object.entries(directorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const decadeCounts = { "Classics": 0, "2000s": 0, "2010s": 0, "2020s": 0 };
  activeMovies.forEach(m => {
    if (m.year >= 2020) decadeCounts["2020s"]++;
    else if (m.year >= 2010) decadeCounts["2010s"]++;
    else if (m.year >= 2000) decadeCounts["2000s"]++;
    else decadeCounts["Classics"]++;
  });

  const kpis = [
    { label: "Films Watched", value: activeMovies.length, accent: "text-[#00E054]", icon: Film },
    { label: "Hours Logged", value: `${totalHours}h`, accent: "text-[#FF8000]", icon: Clock },
    { label: "Reviews", value: watchedIds.length > 0 ? reviews.length : reviews.length || 4, accent: "text-[#40BCF4]", icon: MessageSquare },
    { label: "Avg Rating", value: `${avgRating} ★`, accent: "text-[#00E054]", icon: Star },
    { label: "Directors", value: Object.keys(directorCounts).length, accent: "text-[#FF8000]", icon: Award }
  ];

  return (
    <div className={embedded ? "space-y-6 animate-fade-up" : "max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8 animate-fade-up"}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#445566]">
        <div>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-white tracking-tight">
            {displayUser ? `${displayUser.name}’s Year in Film` : "CineLog Stats"}
          </h2>
          <p className="text-xs text-[#9AB] mt-1">
            {watchedIds.length > 0
              ? "Live analytics computed from your CineLog diary"
              : "Sample analytics — log films to build your personal year in film."}
          </p>
        </div>
        {!currentUser && onOpenLogin && (
          <button
            onClick={onOpenLogin}
            className="px-4 py-2 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-[11px] uppercase tracking-wider cursor-pointer"
          >
            Sign In to Track Yours
          </button>
        )}
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpis.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-4">
              <div className="flex items-center justify-between mb-1.5">
                <p className={`text-2xl sm:text-3xl font-light tabular-nums ${stat.accent}`}>{stat.value}</p>
                <Icon size={16} className={`${stat.accent} opacity-75`} />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9AB]">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Favorite Genres Bar Chart */}
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-5 space-y-4">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB] pb-1.5 border-b border-[#445566]">
            Genres Breakdown
          </h3>
          <div className="space-y-3">
            {topGenres.map(([genre, count]) => (
              <div key={genre} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-white">{genre}</span>
                  <span className="text-[#00E054] tabular-nums">{count} {count === 1 ? 'film' : 'films'}</span>
                </div>
                <div className="h-2 w-full bg-[#14181C] rounded-[2px] overflow-hidden">
                  <div
                    style={{ width: `${(count / maxGenreCount) * 100}%` }}
                    className="h-full bg-gradient-to-r from-[#FF8000] via-[#00E054] to-[#40BCF4] transition-all duration-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most-Watched Directors */}
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-5 space-y-4">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB] pb-1.5 border-b border-[#445566]">
            Most-Watched Directors
          </h3>
          <div className="divide-y divide-[#2C3440]">
            {topDirectors.map(([director, count], idx) => (
              <div key={director} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[#678] w-4 tabular-nums">{idx + 1}.</span>
                  <span className="text-sm font-bold text-white">{director}</span>
                </div>
                <span className="text-xs font-bold text-[#00E054] tabular-nums">
                  {count} {count === 1 ? 'film' : 'films'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Films Watched by Era */}
        <div className="lg:col-span-2 bg-[#1C2228] border border-[#2C3440] rounded-[4px] p-5">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9AB] pb-1.5 mb-5 border-b border-[#445566]">
            By Release Decade
          </h3>
          <div className="grid grid-cols-4 gap-4 items-end h-36 pt-2">
            {Object.entries(decadeCounts).map(([era, count]) => {
              const heightPct = activeMovies.length > 0 ? Math.max(15, (count / activeMovies.length) * 100) : 15;
              return (
                <div key={era} className="flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-xs font-bold text-[#00E054] tabular-nums">{count}</span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[72px] bg-[#445566] group-hover:bg-[#00E054] rounded-t-[2px] border-t-2 border-[#00E054] transition-colors"
                  />
                  <span className="text-xs font-bold text-[#9AB]">{era}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
