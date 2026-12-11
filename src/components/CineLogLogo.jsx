import React from 'react';

export function CineLogLogo({ size = "md", showTagline = false, showWordmark = true }) {
  const markSize =
    size === "sm" ? "h-5 w-10" : size === "lg" ? "h-8 w-16" : "h-6 w-12";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      {/* Tri-Color Cinema Discs + Overlapping Film Aperture Mark (Orange / Green / Blue) */}
      <div className={`relative ${markSize} shrink-0 flex items-center`}>
        <svg
          viewBox="0 0 64 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          {/* Left Disc — Amber Orange */}
          <circle
            cx="14"
            cy="16"
            r="10.5"
            fill="#FF8000"
            className="transition-transform duration-300 ease-out group-hover:-translate-x-0.5"
          />
          {/* Center Disc — Cine Green */}
          <circle
            cx="32"
            cy="16"
            r="10.5"
            fill="#00E054"
            className="transition-transform duration-300 ease-out group-hover:scale-105 origin-center"
          />
          {/* Right Disc — Sky Blue */}
          <circle
            cx="50"
            cy="16"
            r="10.5"
            fill="#40BCF4"
            className="transition-transform duration-300 ease-out group-hover:translate-x-0.5"
          />

          {/* Crisp Overlap Intersections (Lens Blend) */}
          <path
            d="M23 9.7A10.5 10.5 0 0 1 23 22.3A10.5 10.5 0 0 1 23 9.7Z"
            fill="#E2F0CB"
            fillOpacity="0.28"
          />
          <path
            d="M41 9.7A10.5 10.5 0 0 1 41 22.3A10.5 10.5 0 0 1 41 9.7Z"
            fill="#CFFAFE"
            fillOpacity="0.28"
          />

          {/* Subtle Center Film Play Notch inside the Green Disc */}
          <path
            d="M30.2 12.6L35.4 16L30.2 19.4V12.6Z"
            fill="#14181C"
            fillOpacity="0.88"
          />
        </svg>
      </div>

      {/* Crisp Letterboxd-Inspired Bold Wordmark (Name Preserved: CineLog) */}
      {showWordmark && (
        <div className="flex flex-col text-left leading-none">
          <span className={`${textSize} font-black tracking-[-0.03em] text-white`}>
            Cine<span className="text-white">Log</span>
          </span>
          {showTagline && (
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9AB] mt-1">
              Discover • Watch • Rate
            </span>
          )}
        </div>
      )}
    </div>
  );
}
