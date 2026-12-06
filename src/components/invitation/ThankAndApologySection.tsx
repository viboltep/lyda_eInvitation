'use client';

import React, { useId } from 'react';
import { getDictionary } from '@/lib/i18n';

interface ThankAndApologySectionProps {
  locale?: string;
  groomNameEn?: string;
  brideNameEn?: string;
}

function extractInitial(name?: string, fallback = 'D'): string {
  if (!name) return fallback;
  const cleaned = name.trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s+/);
  const target = parts[parts.length - 1] || parts[0];
  const letter = target.replace(/[^A-Za-z]/g, '')[0];
  return (letter || fallback).toUpperCase();
}

/**
 * Draped pearl necklace SVG positioned along a gentle catenary curve
 * echoing luxury editorial wedding stationery.
 */
function PearlNecklace({ idPrefix }: { idPrefix: string }) {
  // Parametric quadratic Bezier: P0=(-12, 26), P1=(300, 128), P2=(612, 14)
  const pearlCount = 27;
  const pearls = Array.from({ length: pearlCount }, (_, i) => {
    const t = i / (pearlCount - 1);
    const inv = 1 - t;
    const x = Number((inv * inv * -12 + 2 * inv * t * 300 + t * t * 612).toFixed(2));
    const y = Number((inv * inv * 26 + 2 * inv * t * 128 + t * t * 14).toFixed(2));
    // Slight natural radius variation (center pearls slightly fuller)
    const r = Number((11.4 + Math.sin(t * Math.PI) * 1.4).toFixed(2));
    return { x, y, r };
  });

  const gradId = `${idPrefix}-pearl-grad`;
  const shadowId = `${idPrefix}-pearl-shadow`;

  return (
    <svg
      viewBox="0 0 600 110"
      className="w-full h-auto block select-none pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="36%" cy="30%" r="68%" fx="32%" fy="26%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="22%" stopColor="#fcf8f2" />
          <stop offset="58%" stopColor="#e8dfd3" />
          <stop offset="86%" stopColor="#c7b9a8" />
          <stop offset="100%" stopColor="#dfd5c8" />
        </radialGradient>
        <filter id={shadowId} x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.2" floodColor="#544434" floodOpacity="0.24" />
        </filter>
      </defs>

      {/* Subtle silk cord behind pearls */}
      <path
        d="M -12,26 Q 300,128 612,14"
        fill="none"
        stroke="#d8cec0"
        strokeWidth="2.5"
        opacity="0.7"
      />

      <g filter={`url(#${shadowId})`}>
        {pearls.map((p, idx) => {
          const hx = (p.x - p.r * 0.28).toFixed(2);
          const hy = (p.y - p.r * 0.3).toFixed(2);
          const hrx = (p.r * 0.24).toFixed(2);
          const hry = (p.r * 0.16).toFixed(2);
          return (
            <g key={idx}>
              <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#${gradId})`} />
              {/* Soft specular luster highlight */}
              <ellipse
                cx={hx}
                cy={hy}
                rx={hrx}
                ry={hry}
                transform={`rotate(-24 ${hx} ${hy})`}
                fill="#ffffff"
                opacity="0.88"
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Realistic metallic wire paperclip clipped over the top-right edge of the note card.
 */
function Paperclip({ idPrefix }: { idPrefix: string }) {
  const metalId = `${idPrefix}-clip-metal`;
  const clipShadowId = `${idPrefix}-clip-shadow`;

  return (
    <svg
      viewBox="0 0 48 92"
      className="w-8 h-16 sm:w-9 sm:h-[72px] pointer-events-none select-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9c948b" />
          <stop offset="28%" stopColor="#dcd6ce" />
          <stop offset="52%" stopColor="#7a7269" />
          <stop offset="78%" stopColor="#cbc4bb" />
          <stop offset="100%" stopColor="#6c645b" />
        </linearGradient>
        <filter id={clipShadowId} x="-35%" y="-20%" width="180%" height="145%">
          <feDropShadow dx="1.5" dy="3" stdDeviation="1.8" floodColor="#2f2419" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* Paperclip outer & inner wire loop resting on top of the paper */}
      <g filter={`url(#${clipShadowId})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Main metallic wire */}
        <path
          d="M 16,24 L 16,68 C 16,78 30,78 30,68 L 30,17 C 30,7 12,7 12,17 L 12,56"
          stroke={`url(#${metalId})`}
          strokeWidth="3.1"
        />
        {/* Crisp specular edge highlight */}
        <path
          d="M 15.4,24 L 15.4,68 C 15.4,76.8 29.4,76.8 29.4,68 L 29.4,17 C 29.4,8.2 12.6,8.2 12.6,17 L 12.6,55"
          stroke="#f8f5f0"
          strokeWidth="0.7"
          opacity="0.65"
        />
      </g>
    </svg>
  );
}

/**
 * Delicate calligraphic ribbon/swash flourish matching the editorial note card ornament.
 */
function CalligraphicFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 28"
      className={`w-28 sm:w-32 h-auto mx-auto text-[#5e5246] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M 12,15 C 32,7 54,7 78,15 C 96,21 114,22 134,15 C 148,10 160,11 168,14"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M 24,18 C 44,23 64,20 88,13 C 106,8 124,7 148,13 C 156,15 162,15 166,14"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.6"
      />
      <circle cx="90" cy="14" r="1.4" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

export default function ThankAndApologySection({
  locale = 'km',
  groomNameEn,
  brideNameEn,
}: ThankAndApologySectionProps) {
  const idPrefix = useId().replace(/:/g, '');
  const isKm = locale === 'km';
  const t = getDictionary(locale);

  const groomInitial = extractInitial(groomNameEn, 'D');
  const brideInitial = extractInitial(brideNameEn, 'L');

  const paperGrainId = `${idPrefix}-paper-grain`;

  return (
    <section
      id="thank-and-apology"
      className="relative w-full overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #f6f1e9 0%, #f2ece2 52%, #efe8dc 100%)',
      }}
      aria-labelledby={`${idPrefix}-heading`}
    >
      {/* Subtle fine paper grain texture overlay */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16] mix-blend-multiply"
        aria-hidden="true"
      >
        <filter id={paperGrainId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${paperGrainId})`} />
      </svg>

      {/* Centered Editorial Stationery Content */}
      <div className="relative z-10">
        {/* Top Editorial Heading */}
        <div className="relative z-10 max-w-2xl mx-auto pt-12 sm:pt-14 px-6 sm:px-10 text-center">
          <h2
            id={`${idPrefix}-heading`}
            className={
              isKm
                ? 'font-khmer-moul text-xl sm:text-2xl text-[#2f2821] leading-relaxed'
                : 'font-serif-luxury text-3xl sm:text-[40px] font-normal uppercase tracking-[0.14em] text-[#2f2821] leading-tight'
            }
          >
            {isKm ? 'ថ្លែងអំណរគុណ និងសូមអភ័យទោស' : 'THANK YOU & APOLOGY'}
          </h2>
          <p
            className={
              isKm
                ? 'font-khmer text-sm sm:text-base text-[#66594c] mt-1.5'
                : 'font-cursive text-2xl sm:text-[32px] text-[#5c5044] -mt-0.5 leading-snug'
            }
          >
            {isKm ? 'ដោយក្តីគោរព និងដឹងគុណដ៏ជ្រាលជ្រៅ' : 'With heartfelt gratitude'}
          </p>
        </div>

        {/* Draped Pearl Necklace spanning edge-to-edge without side padding */}
        <div className="relative z-10 w-full -mt-1 sm:-mt-2">
          <PearlNecklace idPrefix={idPrefix} />
        </div>

        {/* Envelope + Paperclipped Note Card Composition */}
        <div className="relative z-20 max-w-2xl mx-auto px-8 sm:px-16 -mt-10 sm:-mt-14 pb-14 sm:pb-16">
          <div className="relative mx-auto max-w-[460px] pt-2 pb-16 sm:pb-20">
            {/* Tilted Kraft / Taupe Paper Envelope behind the note card */}
            <div
              className="absolute inset-x-0 top-5 bottom-2 -rotate-[5.5deg] rounded-[3px] shadow-[0_18px_36px_-10px_rgba(52,39,26,0.32),0_5px_12px_-3px_rgba(52,39,26,0.16)] overflow-hidden pointer-events-none"
              style={{
                background: 'linear-gradient(155deg, #d8ccba 0%, #cfc1ae 55%, #c5b59f 100%)',
              }}
              aria-hidden="true"
            >
              {/* Subtle kraft paper grain */}
              <svg className="absolute inset-0 h-full w-full opacity-[0.22] mix-blend-multiply">
                <rect width="100%" height="100%" filter={`url(#${paperGrainId})`} />
              </svg>

              {/* Envelope geometric fold lines & realistic flap shading */}
              <svg
                viewBox="0 0 400 320"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                {/* Top-left & top-right upper flap creases */}
                <path
                  d="M 0,0 L 200,132 L 400,0"
                  fill="rgba(255,250,242,0.14)"
                  stroke="rgba(104,86,67,0.24)"
                  strokeWidth="1.2"
                />
                {/* Bottom envelope flap triangle */}
                <path
                  d="M 0,320 L 200,165 L 400,320 Z"
                  fill="rgba(247,240,230,0.12)"
                  stroke="rgba(104,86,67,0.2)"
                  strokeWidth="1.1"
                />
                {/* Subtle inner edge highlight along top fold */}
                <path
                  d="M 1,1 L 200,133 L 399,1"
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="0.9"
                />
                {/* Soft inner border */}
                <rect
                  x="0.5"
                  y="0.5"
                  width="399"
                  height="319"
                  fill="none"
                  stroke="rgba(110,92,72,0.18)"
                  strokeWidth="1"
                />
              </svg>

              {/* Blind-debossed Couple Monogram on lower envelope flap */}
              <div className="absolute inset-x-0 bottom-3 sm:bottom-4 flex justify-center">
                <div
                  className="font-cursive text-3xl sm:text-[38px] leading-none tracking-tight select-none flex items-baseline"
                  style={{
                    color: 'rgba(115, 97, 78, 0.44)',
                    textShadow:
                      '0 1px 0 rgba(255, 250, 242, 0.52), 0 -0.5px 0 rgba(70, 54, 38, 0.2)',
                  }}
                >
                  <span>{groomInitial}</span>
                  <span className="-ml-1 translate-y-1.5">{brideInitial}</span>
                </div>
              </div>
            </div>

            {/* Tilted Ivory Note Card resting over the envelope */}
            <div
              className="relative z-10 mx-2 sm:mx-4 rotate-[1.2deg] rounded-[2px] px-6 py-8 sm:px-9 sm:py-10 text-center shadow-[0_12px_28px_-6px_rgba(48,36,24,0.22),0_3px_8px_rgba(48,36,24,0.1)]"
              style={{
                background: 'linear-gradient(165deg, #fbf8f2 0%, #f6f1e7 100%)',
              }}
            >
              {/* Subtle ivory cotton paper texture */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12] mix-blend-multiply"
                aria-hidden="true"
              >
                <rect width="100%" height="100%" filter={`url(#${paperGrainId})`} />
              </svg>

              {/* Metallic Paperclip fastened at top-right corner */}
              <div className="absolute -top-3.5 right-4 sm:right-6 z-20 rotate-[7deg]">
                <Paperclip idPrefix={idPrefix} />
              </div>

              {/* Card Body Content */}
              <div className="relative z-10 space-y-5">
                {/* Part 1: Appreciation / Thank You */}
                <div className="space-y-2.5">
                  <h3
                    className={
                      isKm
                        ? 'font-khmer-moul text-sm sm:text-base text-[#3b3228]'
                        : 'font-serif-luxury text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-[#3b3228]'
                    }
                  >
                    {t.gratitudeTitle}
                  </h3>
                  <p
                    className={`text-[13px] sm:text-[14.5px] text-[#3f372f] max-w-md mx-auto [text-wrap:balance] ${
                      isKm ? 'font-khmer leading-[1.95]' : 'font-serif-luxury leading-[1.75]'
                    }`}
                  >
                    {t.gratitudeBody}
                  </p>
                </div>

                {/* Calligraphic Flourish Divider */}
                <CalligraphicFlourish className="my-1" />

                {/* Part 2: Sincere Apology */}
                <div className="space-y-2.5">
                  <h3
                    className={
                      isKm
                        ? 'font-khmer-moul text-sm sm:text-base text-[#3b3228]'
                        : 'font-serif-luxury text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-[#3b3228]'
                    }
                  >
                    {t.apologyTitle}
                  </h3>
                  <p
                    className={`text-[13px] sm:text-[14.5px] text-[#3f372f] max-w-md mx-auto [text-wrap:balance] ${
                      isKm ? 'font-khmer leading-[1.95]' : 'font-serif-luxury leading-[1.75]'
                    }`}
                  >
                    {t.apologyBody}
                  </p>
                  <p
                    className={`text-[12.5px] sm:text-[14px] text-[#574c41] max-w-md mx-auto [text-wrap:balance] ${
                      isKm ? 'font-khmer leading-[1.9]' : 'font-serif-luxury leading-[1.7]'
                    }`}
                  >
                    {t.apologyDignitaries}
                  </p>
                </div>

                {/* Closing Flourish & Warm Thank You Signature */}
                <div className="pt-2 space-y-2">
                  <CalligraphicFlourish className="w-20 sm:w-24 opacity-80" />
                  <p
                    className={
                      isKm
                        ? 'font-khmer-moul text-xs sm:text-sm text-[#6b5740]'
                        : 'font-cursive text-2xl sm:text-[26px] text-[#5c4c3b]'
                    }
                  >
                    {t.thankYou}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

