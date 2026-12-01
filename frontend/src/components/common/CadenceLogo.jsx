import React from 'react';

export function CadenceLogo({ compact = false, lightText = true, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Flowing Crimson Dancer Mark */}
      <div className="relative flex items-center justify-center w-10 h-10 flex-shrink-0">
        <svg viewBox="0 0 48 48" className="w-10 h-10 drop-shadow-[0_0_12px_rgba(200,75,92,0.45)]" fill="none">
          <defs>
            <linearGradient id="cadenceMarkGrad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E88D9A" />
              <stop offset="55%" stopColor="#C84B5C" />
              <stop offset="100%" stopColor="#7C182A" />
            </linearGradient>
          </defs>
          {/* Flowing ribbon arc */}
          <path
            d="M8 10C15 16 21 18 33 14C26 22 21 29 12 41C16 31 18 23 14 16C11 13 9 11 8 10Z"
            fill="url(#cadenceMarkGrad)"
          />
          {/* Dancer head */}
          <circle cx="24" cy="11" r="2.6" fill="#E88D9A" />
          {/* Raised arm & sweeping skirt */}
          <path
            d="M21 16C25 18 30 22 38 20C32 25 25 27 21 31C23 25 22 20 21 16Z"
            fill="url(#cadenceMarkGrad)"
            opacity="0.9"
          />
        </svg>
      </div>

      {!compact && (
        <div className="leading-none">
          <span
            className={`font-serif text-xl sm:text-[22px] font-bold tracking-[0.06em] block ${
              lightText ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            CADENCE
          </span>
          <span className="block text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] text-brand-300 dark:text-brand-300 uppercase mt-1">
            Dance Academy
          </span>
        </div>
      )}
    </div>
  );
}
