import React from 'react';

interface HackerMaskIconProps {
  className?: string;
}

export const HackerMaskIcon: React.FC<HackerMaskIconProps> = ({
  className = 'w-12 h-12',
}) => {
  return (
    <svg
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_0_10px_rgba(52,211,153,0.75)] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Контур маски */}
      <path
        d="M60 12C35 12 22 28 22 54C22 82 38 104 60 108C82 104 98 82 98 54C98 28 85 12 60 12Z"
        fill="#0A1412"
        stroke="#34D399"
        strokeWidth="3"
      />
      {/* Брови */}
      <path
        d="M34 42C40 36 49 36 54 41"
        stroke="#34D399"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M86 42C80 36 71 36 66 41"
        stroke="#34D399"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Прищуренные глаза */}
      <path
        d="M35 49C40 45 48 45 53 49C48 52 40 52 35 49Z"
        fill="#34D399"
      />
      <path
        d="M85 49C80 45 72 45 67 49C72 52 80 52 85 49Z"
        fill="#34D399"
      />
      {/* Тонкий нос */}
      <path
        d="M60 46L57 65L63 65"
        stroke="#34D399"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Усы с загнутыми вверх концами */}
      <path
        d="M60 72C53 72 47 76 38 71C36 70 35 67 37 65"
        stroke="#34D399"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M60 72C67 72 73 76 82 71C84 70 85 67 83 65"
        stroke="#34D399"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Ухмылка */}
      <path
        d="M44 80C50 86 70 86 76 80"
        stroke="#6EE7B7"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Эспаньолка на подбородке */}
      <path
        d="M60 88L56 101L60 105L64 101L60 88Z"
        fill="#34D399"
      />
    </svg>
  );
};
