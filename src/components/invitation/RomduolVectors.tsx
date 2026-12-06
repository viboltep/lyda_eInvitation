'use client';

import React, { useId } from 'react';

interface RomduolSvgProps {
  className?: string;
}

/**
 * Cambodian National Flower — Romduol (ផ្ការំដួល)
 * Single 3-outer + 3-inner cupped golden blossom.
 */
export function RomduolBlossom({ className }: RomduolSvgProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-outer`} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#fff6bf" />
          <stop offset="58%" stopColor="#f9dc7a" />
          <stop offset="100%" stopColor="#e3ad40" />
        </radialGradient>
        <radialGradient id={`${uid}-inner`} cx="46%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#fffbe0" />
          <stop offset="65%" stopColor="#fae287" />
          <stop offset="100%" stopColor="#dea638" />
        </radialGradient>
      </defs>

      <g stroke="#7a5a26" strokeWidth="2.4" strokeLinejoin="round">
        <path
          d="M60 12 C76 22 86 42 78 58 C72 68 48 68 42 58 C34 42 44 22 60 12 Z"
          fill={`url(#${uid}-outer)`}
        />
        <path
          d="M60 12 C76 22 86 42 78 58 C72 68 48 68 42 58 C34 42 44 22 60 12 Z"
          fill={`url(#${uid}-outer)`}
          transform="rotate(120 60 66)"
        />
        <path
          d="M60 12 C76 22 86 42 78 58 C72 68 48 68 42 58 C34 42 44 22 60 12 Z"
          fill={`url(#${uid}-outer)`}
          transform="rotate(240 60 66)"
        />
      </g>

      <path
        d="M58 21 C66 28 70 38 68 46"
        stroke="#fff9d6"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M58 21 C66 28 70 38 68 46"
        stroke="#fff9d6"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
        transform="rotate(120 60 66)"
      />
      <path
        d="M58 21 C66 28 70 38 68 46"
        stroke="#fff9d6"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
        transform="rotate(240 60 66)"
      />

      <circle
        cx="60"
        cy="66"
        r="19"
        fill={`url(#${uid}-inner)`}
        stroke="#7a5a26"
        strokeWidth="2.3"
      />
      <path
        d="M60 47 L60 66 M60 66 L76.5 75.5 M60 66 L43.5 75.5"
        stroke="#7a5a26"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <ellipse cx="60" cy="74" rx="5.5" ry="4" fill="#fffce8" opacity="0.78" />
    </svg>
  );
}

/**
 * Romduol blossom paired with lush green leaves.
 */
export function RomduolWithLeaves({ className }: RomduolSvgProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 140 140" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9cd355" />
          <stop offset="55%" stopColor="#69a838" />
          <stop offset="100%" stopColor="#487c24" />
        </linearGradient>
        <radialGradient id={`${uid}-outer`} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#fff6bf" />
          <stop offset="58%" stopColor="#f9dc7a" />
          <stop offset="100%" stopColor="#e3ad40" />
        </radialGradient>
        <radialGradient id={`${uid}-inner`} cx="46%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#fffbe0" />
          <stop offset="65%" stopColor="#fae287" />
          <stop offset="100%" stopColor="#dea638" />
        </radialGradient>
      </defs>

      {/* Lush green leaves behind the flower */}
      <g stroke="#4b5c25" strokeWidth="2.1" strokeLinejoin="round">
        {/* Top-right leaf */}
        <path
          d="M72 64 C84 36 108 26 126 30 C116 52 96 68 72 64 Z"
          fill={`url(#${uid}-leaf)`}
        />
        <path d="M76 61 C94 48 108 38 122 32" stroke="#b9e27e" strokeWidth="1.4" opacity="0.8" />

        {/* Bottom-left leaf */}
        <path
          d="M66 78 C54 104 34 118 16 118 C24 94 42 78 66 78 Z"
          fill={`url(#${uid}-leaf)`}
        />
        <path d="M62 81 C46 94 32 106 20 115" stroke="#b9e27e" strokeWidth="1.4" opacity="0.8" />

        {/* Top-left leaf */}
        <path
          d="M60 56 C46 34 30 22 18 22 C24 42 40 56 60 56 Z"
          fill={`url(#${uid}-leaf)`}
        />
      </g>

      {/* Golden Romduol Flower */}
      <g transform="translate(10, 10) scale(0.95)">
        <g stroke="#7a5a26" strokeWidth="2.4" strokeLinejoin="round">
          <path
            d="M60 16 C75 26 84 44 76 58 C70 67 50 67 44 58 C36 44 45 26 60 16 Z"
            fill={`url(#${uid}-outer)`}
          />
          <path
            d="M60 16 C75 26 84 44 76 58 C70 67 50 67 44 58 C36 44 45 26 60 16 Z"
            fill={`url(#${uid}-outer)`}
            transform="rotate(120 60 66)"
          />
          <path
            d="M60 16 C75 26 84 44 76 58 C70 67 50 67 44 58 C36 44 45 26 60 16 Z"
            fill={`url(#${uid}-outer)`}
            transform="rotate(240 60 66)"
          />
        </g>
        <circle
          cx="60"
          cy="66"
          r="17.5"
          fill={`url(#${uid}-inner)`}
          stroke="#7a5a26"
          strokeWidth="2.3"
        />
        <path
          d="M60 48.5 L60 66 M60 66 L75 74.5 M60 66 L45 74.5"
          stroke="#7a5a26"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="60" cy="73" rx="5" ry="3.6" fill="#fffce8" opacity="0.78" />
      </g>
    </svg>
  );
}

/**
 * Romduol green leaf sprig (5 pointed glossy leaves on a slender brown stem).
 */
export function RomduolLeafSprig({ className }: RomduolSvgProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9dd457" />
          <stop offset="55%" stopColor="#69a737" />
          <stop offset="100%" stopColor="#497d25" />
        </linearGradient>
      </defs>

      {/* Main slender stem */}
      <path
        d="M26 104 C40 82 60 56 84 26"
        stroke="#6d4f32"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <g stroke="#4b5c25" strokeWidth="2" strokeLinejoin="round">
        {/* Top center leaf */}
        <path d="M74 38 C76 22 86 12 96 10 C96 24 88 36 74 38 Z" fill={`url(#${uid}-leaf)`} />
        {/* Upper left leaf */}
        <path d="M56 60 C44 42 46 24 54 14 C64 26 66 44 56 60 Z" fill={`url(#${uid}-leaf)`} />
        {/* Upper right leaf */}
        <path d="M62 56 C78 44 96 42 108 46 C96 60 78 66 62 56 Z" fill={`url(#${uid}-leaf)`} />
        {/* Lower left leaf */}
        <path d="M40 84 C24 72 16 54 18 40 C32 50 42 66 40 84 Z" fill={`url(#${uid}-leaf)`} />
        {/* Lower right leaf */}
        <path d="M46 80 C64 68 86 68 98 76 C84 90 64 92 46 80 Z" fill={`url(#${uid}-leaf)`} />
      </g>
    </svg>
  );
}

