import React from 'react';

export function CineLogLogo({ size = "md", showTagline = false, showWordmark = true }) {
  const iconDimensions =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      {/* Custom Geometric Cinema Viewfinder + Film Frame Aperture SVG Emblem */}
      <div className={`relative ${iconDimensions} shrink-0 flex items-center justify-center`}>
        {/* Subtle Ambient Backglow */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#00E054]/25 to-[#FACC15]/25 blur-sm group-hover:blur-md group-hover:opacity-100 opacity-75 transition-all duration-300" />
        <svg
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full drop-shadow-md transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cinelogFrameGrad" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E054" />
              <stop offset="55%" stopColor="#84CC16" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
            <linearGradient id="cinelogPlayGrad" x1="17" y1="15" x2="30" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#FF8000" />
            </linearGradient>
          </defs>

          {/* Outer Rounded Cinema Frame */}
          <rect
            x="3"
            y="5"
            width="38"
            height="34"
            rx="9"
            fill="#14181C"
            stroke="url(#cinelogFrameGrad)"
            strokeWidth="2.4"
          />

          {/* Top & Bottom Sprocket Micro-Perforations */}
          <rect x="9.5" y="8.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="20.25" y="8.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="31" y="8.5" width="3.5" height="2" rx="1" fill="#FACC15" fillOpacity="0.75" />

          <rect x="9.5" y="33.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="20.25" y="33.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="31" y="33.5" width="3.5" height="2" rx="1" fill="#FACC15" fillOpacity="0.75" />

          {/* Viewfinder Precision Ring */}
          <circle
            cx="22"
            cy="22"
            r="8.8"
            stroke="#2C3440"
            strokeWidth="1.5"
            className="group-hover:stroke-[#00E054]/50 transition-colors"
          />

          {/* Stylized 'C' Lens Arc */}
          <path
            d="M26.5 15.2C25.2 14.3 23.7 13.8 22 13.8C17.47 13.8 13.8 17.47 13.8 22C13.8 26.53 17.47 30.2 22 30.2C23.7 30.2 25.2 29.7 26.5 28.8"
            stroke="url(#cinelogFrameGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Central Cinema Play / Prism Notch */}
          <path
            d="M20.2 18.2L27.2 22L20.2 25.8V18.2Z"
            fill="url(#cinelogPlayGrad)"
            className="transition-transform duration-300 origin-center group-hover:scale-110"
          />
        </svg>
      </div>

      {/* Crisp Typography Wordmark */}
      {showWordmark && (
        <div className="flex flex-col text-left leading-none">
          <div className="flex items-center gap-1">
            <span className={`${textSize} font-black tracking-tight text-white`}>
              Cine
              <span className="bg-gradient-to-r from-[#00E054] to-[#FACC15] bg-clip-text text-transparent">
                Log
              </span>
            </span>
          </div>
          {showTagline && (
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9AB] mt-1">
              Discover • Watch • Rate
            </span>
          )}
        </div>
      )}
    </div>
  );
}
