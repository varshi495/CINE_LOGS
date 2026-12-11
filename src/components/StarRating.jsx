import React, { useState } from 'react';
import { Star } from 'lucide-react';

export function StarRatingDisplay({ rating, size = 14, showNumber = false }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center text-[#00E054]">
        {[1, 2, 3, 4, 5].map((star) => {
          if (star <= fullStars) {
            return <Star key={star} size={size} className="fill-[#00E054] text-[#00E054]" />;
          }
          if (star === fullStars + 1 && hasHalf) {
            return (
              <div key={star} className="relative" style={{ width: size, height: size }}>
                <Star size={size} className="text-[#2C3440]" />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star size={size} className="fill-[#00E054] text-[#00E054]" />
                </div>
              </div>
            );
          }
          return <Star key={star} size={size} className="text-[#2C3440]" />;
        })}
      </div>
      {showNumber && (
        <span className="text-xs font-semibold text-gray-300 ml-1">{rating.toFixed(1)}</span>
      )}
    </div>
  );
}

export function InteractiveStarInput({ value, onChange, size = 28 }) {
  const [hoverVal, setHoverVal] = useState(null);
  const displayVal = hoverVal !== null ? hoverVal : value;

  const handleMouseMove = (e, starIndex) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    setHoverVal(isLeftHalf ? starIndex - 0.5 : starIndex);
  };

  return (
    <div className="flex items-center gap-1 select-none" onMouseLeave={() => setHoverVal(null)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFull = displayVal >= star;
        const isHalf = !isFull && displayVal >= star - 0.5;
        return (
          <button
            key={star}
            type="button"
            onMouseMove={(e) => handleMouseMove(e, star)}
            onClick={() => onChange(displayVal === value ? 0 : displayVal)}
            className="relative inline-flex items-center justify-center p-0.5 transition-transform hover:scale-110 focus:outline-none"
            aria-label={`Rate ${star} stars`}
          >
            <div className="relative" style={{ width: size, height: size }}>
              <Star
                size={size}
                width={size}
                height={size}
                className="text-[#2C3440] fill-[#1C2228] block"
              />
              {isFull && (
                <Star
                  size={size}
                  width={size}
                  height={size}
                  className="absolute inset-0 fill-[#00E054] text-[#00E054] block"
                />
              )}
              {isHalf && (
                <div
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${size / 2}px` }}
                >
                  <Star
                    size={size}
                    width={size}
                    height={size}
                    style={{ width: size, height: size, maxWidth: 'none' }}
                    className="fill-[#00E054] text-[#00E054] block"
                  />
                </div>
              )}
            </div>
          </button>
        );
      })}
      <span className="ml-2 text-sm font-bold text-[#00E054] min-w-[36px]">
        {displayVal > 0 ? `${displayVal.toFixed(1)} ★` : "Rate"}
      </span>
    </div>
  );
}
