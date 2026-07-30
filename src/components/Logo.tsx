import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block ${className}`}
    >
      {/* 1. Pink/Magenta Main Arch & Upper Stem */}
      <path
        d="M 28 110 C 28 65 32 20 62 10 C 72 6 82 8 88 16 C 92 22 92 30 84 34 C 66 42 52 50 52 75 L 52 110 Z"
        fill="#F43F5E"
      />

      {/* 2. Navy Dark Lower Stem */}
      <path
        d="M 28 55 C 28 80 28 100 38 112 C 44 118 52 118 52 110 L 52 70 C 44 65 34 60 28 55 Z"
        fill="#0B1F41"
      />

      {/* 3. Orange-Red Circle Center Accent */}
      <circle cx="50" cy="30" r="18" fill="#FF4D30" />

      {/* 4. Yellow Top Bar Extension */}
      <rect x="42" y="10" width="48" height="24" rx="12" fill="#FBBF24" />

      {/* 5. Light Blue Middle Arm */}
      <path
        d="M 44 54 H 74 C 82 54 88 60 88 68 C 88 76 82 82 74 82 H 44 Z"
        fill="#2E8FE0"
      />
    </svg>
  );
};
