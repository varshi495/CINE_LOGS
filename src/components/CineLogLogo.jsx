import React from 'react';

export function CineLogLogo({ size = "md", showTagline = false, showWordmark = true }) {
  const emblemSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-[22px]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      {/* Custom 35mm Cinema Frame & Tri-Color Shutter Mark */}
      <div className={`relative ${emblemSize} shrink-0 flex items-center justify-center`}>
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cinelogFrameBg" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#262E38" />
              <stop offset="100%" stopColor="#14181C" />
            </linearGradient>
          </defs>

          {/* Outer Film-Frame Housing */}
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="9"
            fill="url(#cinelogFrameBg)"
            stroke="#3B4756"
            strokeWidth="1.25"
            className="transition-colors duration-300 group-hover:stroke-[#00E054]/70"
          />

          {/* Top 35mm Sprocket Perforations */}
          <rect x="8.5" y="5.5" width="4" height="2.4" rx="0.8" fill="#445566" />
          <rect x="18" y="5.5" width="4" height="2.4" rx="0.8" fill="#445566" />
          <rect x="27.5" y="5.5" width="4" height="2.4" rx="0.8" fill="#445566" />

          {/* Bottom 35mm Sprocket Perforations */}
          <rect x="8.5" y="32.1" width="4" height="2.4" rx="0.8" fill="#445566" />
          <rect x="18" y="32.1" width="4" height="2.4" rx="0.8" fill="#445566" />
          <rect x="27.5" y="32.1" width="4" height="2.4" rx="0.8" fill="#445566" />

          {/* Tri-Color Film Bars / Aperture Spectrum (Orange, Green, Blue) */}
          <rect
            x="8.5"
            y="11.5"
            width="6.2"
            height="17"
            rx="3.1"
            fill="#FF8000"
            className="transition-transform duration-300 ease-out origin-center group-hover:-translate-y-0.5"
          />
          <rect
            x="16.9"
            y="10.2"
            width="6.2"
            height="19.6"
            rx="3.1"
            fill="#00E054"
            className="transition-transform duration-300 ease-out origin-center group-hover:scale-y-105"
          />
          <rect
            x="25.3"
            y="11.5"
            width="6.2"
            height="17"
            rx="3.1"
            fill="#40BCF4"
            className="transition-transform duration-300 ease-out origin-center group-hover:translate-y-0.5"
          />

          {/* Crisp Center Play Notch inside Green Aperture Bar */}
          <path
            d="M18.6 17.3L22.2 20L18.6 22.7V17.3Z"
            fill="#14181C"
          />
        </svg>
      </div>

      {/* Bespoke Editorial Wordmark (Name Preserved: CineLog) */}
      {showWordmark && (
        <div className="flex flex-col text-left leading-none">
          <span className={`${textSize} font-black tracking-[-0.04em] inline-flex items-baseline`}>
            <span className="text-white">Cine</span>
            <span className="text-[#CBD5E1] font-extrabold">Log</span>
            <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-[#00E054] inline-block group-hover:scale-125 transition-transform" />
          </span>
          {showTagline && (
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8FA1B3] mt-1">
              Discover • Watch • Rate
            </span>
          )}
        </div>
      )}
    </div>
  );
}
