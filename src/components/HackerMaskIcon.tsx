import React from 'react';

interface HackerMaskIconProps {
  className?: string;
}

export const HackerMaskIcon: React.FC<HackerMaskIconProps> = ({
  className = 'w-12 h-12',
}) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://w3.org"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id="hackerGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter="url(#hackerGlow)" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {/* Контур маски */}
        <path d="M16 24C16 14 23 9 32 9C41 9 48 14 48 24C48 39 41 51 32 55C23 51 16 39 16 24Z" />
        {/* Брови */}
        <path d="M21 22C23.5 19.5 27 20 29 21.5" />
        <path d="M43 22C40.5 19.5 37 20 35 21.5" />
        {/* Глаза */}
        <path d="M22.5 25.5C24.5 24 27.5 24 29 25.5C27.5 27 24.5 27 22.5 25.5Z" />
        <path d="M41.5 25.5C39.5 24 36.5 24 35 25.5C36.5 27 39.5 27 41.5 25.5Z" />
        {/* Нос */}
        <path d="M32 26V33.5L30 35" />
        {/* Усы с загнутыми вверх концами */}
        <path d="M22 37.5C24.5 40 29 39.5 32 37.5C35 39.5 39.5 40 42 37.5" />
        {/* Улыбка */}
        <path d="M25.5 42C28 44.5 36 44.5 38.5 42" />
        {/* Эспаньолка */}
        <path d="M32 46.5V51.5" />
      </g>
    </svg>
  );
};
