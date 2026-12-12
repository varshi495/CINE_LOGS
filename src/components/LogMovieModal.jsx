import React, { useState } from 'react';
import { X } from 'lucide-react';
import { InteractiveStarInput } from './StarRating.jsx';

export function LogMovieModal({ initialMovie, movies, existingLog, onClose, onSubmit }) {
  const [selectedId, setSelectedId] = useState(initialMovie.id);
  const [rating, setRating] = useState(existingLog?.rating || 4.0);
  const [text, setText] = useState("");
  const [watchedDate, setWatchedDate] = useState(new Date().toISOString().slice(0, 10));
  const [rewatch, setRewatch] = useState(false);

  const movie = movies.find(m => m.id === selectedId) || initialMovie;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      movieId: movie.id,
      rating,
      text: text.trim() || `Watched ${movie.title} (${movie.year}).`,
      watchedDate,
      rewatch
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1C2228] border border-[#2C3440] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-fade-up"
      >
        <div className="flex items-center justify-between border-b border-[#2C3440] pb-3">
          <h3 className="text-base font-black text-white uppercase tracking-wider">
            I Watched...
          </h3>
          <button onClick={onClose} className="text-[#678] hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Movie Selector */}
          <div className="flex items-center gap-4">
            <img src={movie.poster} alt={movie.title} className="w-16 h-24 rounded-xl object-cover border border-[#2C3440]" />
            <div className="flex-1 space-y-2">
              <label className="block text-[11px] font-bold uppercase text-[#678]">Select Film</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-sm font-bold text-white focus:border-[#00E054] focus:outline-none"
              >
                {movies.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.year})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#678] mb-1">Watched On</label>
              <input
                type="date"
                value={watchedDate}
                onChange={(e) => setWatchedDate(e.target.value)}
                className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rewatch}
                  onChange={(e) => setRewatch(e.target.checked)}
                  className="accent-[#00E054] w-4 h-4"
                />
                I've watched this before
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#678] mb-1">Rating</label>
            <InteractiveStarInput value={rating} onChange={setRating} size={28} />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#678] mb-1">Review</label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a review... What stood out about the direction, score, or performances?"
              className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl p-3 text-sm text-white placeholder-[#678] focus:border-[#00E054] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#242C34] text-xs font-bold text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider"
            >
              Save & Publish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
