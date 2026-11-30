import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const LoadingScreen: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // Non-blocking quick reveal once initial frame paints
    const fadeTimer = window.setTimeout(() => setFading(true), reducedMotion ? 80 : 320);
    const hideTimer = window.setTimeout(() => setVisible(false), reducedMotion ? 120 : 620);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [reducedMotion]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 bg-[#120E0C] text-[#F7F4EE] flex flex-col items-center justify-center transition-opacity duration-300 pointer-events-none ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center px-6">
        <svg
          width="56"
          height="56"
          viewBox="0 0 64 64"
          className="mb-5 text-[#D48C46]"
          aria-hidden="true"
        >
          <path
            d="M16 26h24v14a12 12 0 0 1-24 0V26Z"
            fill="currentColor"
          />
          <path
            d="M40 29h4.5a5 5 0 0 1 0 10H40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M23 19c0-3.5 3-4.5 3-8M31 19c0-3.5 3-4.5 3-8"
            fill="none"
            stroke="#F7F4EE"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={reducedMotion ? '' : 'animate-pulse'}
          />
        </svg>
        <p className="font-display text-2xl tracking-wide font-semibold text-[#F7F4EE]">
          BIDHOLI CAFE
        </p>
        <p className="mt-1.5 text-sm text-[#C8BCAE] tracking-wide">
          Brewing your data...
        </p>
      </div>
    </div>
  );
};
