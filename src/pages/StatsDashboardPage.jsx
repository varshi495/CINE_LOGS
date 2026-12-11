import React from 'react';

export function StatsDashboardPage({ movies, userLogs, reviews, currentUser, onOpenLogin }) {
  const watchedIds = Object.keys(userLogs).filter(id => userLogs[id]?.watched);
  const sampleFallbackIds = ["m1", "m2", "m3", "m4", "m5", "m7", "m11", "m14"];
  const activeIds = watchedIds.length > 0 ? watchedIds : sampleFallbackIds;
  const activeMovies = activeIds.map(id => movies.find(m => m.id === id)).filter(Boolean);

  const totalHours = Math.round(activeMovies.reduce((sum, m) => sum + (m.runtime || 120), 0) / 60);

  // Genre breakdown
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

  // Most-watched directors
  const directorCounts = {};
  activeMovies.forEach(m => {
    directorCounts[m.director] = (directorCounts[m.director] || 0) + 1;
  });
  const topDirectors = Object.entries(directorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Movies watched by release decade/year
  const decadeCounts = { "1990s": 0, "2000s": 0, "2010s": 0, "2020s": 0 };
  activeMovies.forEach(m => {
    if (m.year >= 2020) decadeCounts["2020s"]++;
    else if (m.year >= 2010) decadeCounts["2010s"]++;
    else if (m.year >= 2000) decadeCounts["2000s"]++;
    else decadeCounts["1990s"]++;
  });

  return (
    <div className="pt-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {currentUser ? `${currentUser.name}'s Year in Film` : "CineLog Stats Preview"}
          </h1>
          <p className="text-xs sm:text-sm text-[#9AB] mt-1">
            {watchedIds.length > 0
              ? "Live analytics computed from your CineLog watch diary"
              : "Showing sample analytics — log films to generate your personal stats!"}
          </p>
        </div>
        {!currentUser && (
          <button
            onClick={onOpenLogin}
            className="px-4 py-2 rounded-xl bg-[#00E054] text-[#14181C] font-extrabold text-xs uppercase"
          >
            Sign In to Track Yours
          </button>
        )}
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Films Watched", value: activeMovies.length, accent: "text-[#00E054]" },
          { label: "Hours Logged", value: `${totalHours}h`, accent: "text-[#FACC15]" },
          { label: "Reviews Written", value: reviews.length || 4, accent: "text-sky-400" },
          { label: "Distinct Directors", value: Object.keys(directorCounts).length, accent: "text-[#FF8000]" }
        ].map(stat => (
          <div key={stat.label} className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5">
            <p className={`text-3xl font-black ${stat.accent}`}>{stat.value}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9AB] mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Favorite Genres Bar Chart */}
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Favorite Genres Breakdown
          </h3>
          <div className="space-y-3">
            {topGenres.map(([genre, count]) => (
              <div key={genre} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-white">{genre}</span>
                  <span className="text-[#00E054]">{count} films</span>
                </div>
                <div className="h-2.5 w-full bg-[#14181C] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${(count / maxGenreCount) * 100}%` }}
                    className="h-full bg-gradient-to-r from-[#00E054] to-[#FACC15] rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most-Watched Directors */}
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Most-Watched Directors
          </h3>
          <div className="divide-y divide-[#2C3440]">
            {topDirectors.map(([director, count], idx) => (
              <div key={director} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#242C34] text-xs font-black text-[#FACC15] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-white">{director}</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#00E054]/15 text-[#00E054]">
                  {count} {count === 1 ? 'film' : 'films'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Films Watched by Era */}
        <div className="lg:col-span-2 bg-[#1C2228] border border-[#2C3440] rounded-2xl p-6">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-5">
            Films Watched by Release Era
          </h3>
          <div className="grid grid-cols-4 gap-4 items-end h-40 pt-4">
            {Object.entries(decadeCounts).map(([era, count]) => {
              const heightPct = Math.max(15, (count / activeMovies.length) * 100);
              return (
                <div key={era} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-[#00E054]">{count}</span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[80px] bg-gradient-to-t from-[#00E054]/40 to-[#00E054] rounded-t-xl border-t-2 border-[#FACC15]"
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
