'use client';

import React, { useId } from 'react';
import Image from 'next/image';

interface EditorialHeroSectionProps {
  heroPhotoRef: React.RefObject<HTMLDivElement | null>;
  heroImage: string;
  groomName: string;
  brideName: string;
  groomNameEn: string;
  brideNameEn: string;
  weddingCelebration: string;
  guestName?: string;
  dateFormatted: string;
  khmerLunarDate?: string;
  timeOfDay: string;
  venueText: string;
  themeBg: string;
  locale: string;
}

/**
 * Editorial Champagne Silk Ribbon Bow + Interlocking "DL" Monogram
 * Inspired by the luxury wedding hero reference.
 */
function RibbonMonogram({ groomInitial, brideInitial }: { groomInitial: string; brideInitial: string }) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="relative w-28 h-32 sm:w-36 sm:h-40 mx-auto flex flex-col items-center justify-center shrink-0 select-none">
      {/* Delicate Champagne Silk Ribbon Bow */}
      <svg
        viewBox="0 0 140 76"
        className="w-20 sm:w-24 h-auto -mb-3 sm:-mb-4 relative z-20 drop-shadow-[0_2px_4px_rgba(92,72,58,0.16)]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-ribbon`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#efe5d8" />
            <stop offset="45%" stopColor="#d9c6b2" />
            <stop offset="100%" stopColor="#b59d86" />
          </linearGradient>
          <linearGradient id={`${uid}-ribbon-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#cbb6a0" />
            <stop offset="100%" stopColor="#9c8570" />
          </linearGradient>
        </defs>

        {/* Left flowing tail */}
        <path
          d="M68 28 C58 40 46 56 36 72 C42 70 46 66 50 69 C56 54 64 42 71 31 Z"
          fill={`url(#${uid}-ribbon)`}
          stroke="#9c8570"
          strokeWidth="0.7"
          strokeOpacity="0.65"
        />
        {/* Right flowing tail */}
        <path
          d="M72 28 C82 40 94 56 104 72 C98 70 94 66 90 69 C84 54 76 42 69 31 Z"
          fill={`url(#${uid}-ribbon)`}
          stroke="#9c8570"
          strokeWidth="0.7"
          strokeOpacity="0.65"
        />
        {/* Left loop */}
        <path
          d="M66 25 C54 10 34 8 28 19 C23 28 34 38 50 34 C58 32 63 29 66 25 Z"
          fill={`url(#${uid}-ribbon)`}
          stroke="#9c8570"
          strokeWidth="0.8"
          strokeOpacity="0.75"
        />
        <path
          d="M63 25 C52 17 38 17 35 23 C33 27 42 31 53 29"
          fill={`url(#${uid}-ribbon-shade)`}
          opacity="0.38"
        />
        {/* Right loop */}
        <path
          d="M74 25 C86 10 106 8 112 19 C117 28 106 38 90 34 C82 32 77 29 74 25 Z"
          fill={`url(#${uid}-ribbon)`}
          stroke="#9c8570"
          strokeWidth="0.8"
          strokeOpacity="0.75"
        />
        <path
          d="M77 25 C88 17 102 17 105 23 C107 27 98 31 87 29"
          fill={`url(#${uid}-ribbon-shade)`}
          opacity="0.38"
        />
        {/* Center knot */}
        <rect
          x="64"
          y="20"
          width="12"
          height="11"
          rx="4.5"
          fill={`url(#${uid}-ribbon)`}
          stroke="#9c8570"
          strokeWidth="0.85"
        />
      </svg>

      {/* Interlocking Serif Initials */}
      <div className="relative flex items-center justify-center font-serif-luxury leading-none">
        <span
          className="text-[4.25rem] sm:text-[5.25rem] font-normal tracking-tight bg-gradient-to-b from-[#a8927c] via-[#8b745e] to-[#6e5844] bg-clip-text text-transparent -mr-4 sm:-mr-5 -mt-3 drop-shadow-[0_2px_6px_rgba(252,249,242,0.85)]"
          aria-hidden="true"
        >
          {groomInitial}
        </span>
        <span
          className="text-[4.25rem] sm:text-[5.25rem] font-normal tracking-tight bg-gradient-to-b from-[#b49f8a] via-[#927b66] to-[#745e4a] bg-clip-text text-transparent mt-4 drop-shadow-[0_2px_6px_rgba(252,249,242,0.85)]"
          aria-hidden="true"
        >
          {brideInitial}
        </span>
      </div>
    </div>
  );
}

export default function EditorialHeroSection({
  heroPhotoRef,
  heroImage,
  groomName,
  brideName,
  groomNameEn,
  brideNameEn,
  weddingCelebration,
  guestName,
  dateFormatted,
  khmerLunarDate,
  timeOfDay,
  venueText,
  themeBg,
  locale,
}: EditorialHeroSectionProps) {
  const isKm = locale === 'km';

  // Extract clean monogram initials (D for Dara Duong, L for Lyda)
  const groomInitial =
    groomNameEn
      .trim()
      .split(/\s+/)
      .pop()
      ?.charAt(0)
      .toUpperCase() || 'D';
  const brideInitial =
    brideNameEn
      .trim()
      .split(/\s+/)
      .pop()
      ?.charAt(0)
      .toUpperCase() || 'L';

  return (
    <section className="relative w-full overflow-hidden">
      {/* Full-Bleed Editorial Hero Stage (edge-to-edge on mobile, gently feathered on wide screens) */}
      <div className="relative w-full max-w-2xl mx-auto">
        {/* Hero Portrait Container (also serves as target for OpeningIntroSequence zoom) */}
        <div
          ref={heroPhotoRef}
          className="relative w-full h-[76dvh] min-h-[520px] max-h-[820px] overflow-hidden"
        >
          <Image
            src={heroImage}
            alt={`${groomNameEn} & ${brideNameEn}`}
            fill
            priority
            sizes="(max-width: 672px) 100vw, 672px"
            className="object-cover object-top"
          />

          {/* Soft Top Vignette so White Khmer Moul Heading Pops Cleanly */}
          <div
            className="absolute inset-x-0 top-0 h-44 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(38, 28, 22, 0.42) 0%, rgba(38, 28, 22, 0.16) 55%, transparent 100%)',
            }}
            aria-hidden="true"
          />

          {/* Wide-screen Left/Right Feathering into Page Background */}
          <div
            className="hidden sm:block absolute inset-y-0 left-0 w-16 pointer-events-none"
            style={{ background: `linear-gradient(90deg, ${themeBg} 0%, transparent 100%)` }}
            aria-hidden="true"
          />
          <div
            className="hidden sm:block absolute inset-y-0 right-0 w-16 pointer-events-none"
            style={{ background: `linear-gradient(270deg, ${themeBg} 0%, transparent 100%)` }}
            aria-hidden="true"
          />

          {/* Lush Bottom Soft Fade into Page Background (matching reference dissolve) */}
          <div
            className="absolute inset-x-0 bottom-0 h-[44%] pointer-events-none"
            style={{
              background: `linear-gradient(180deg, transparent 0%, rgba(252,249,242,0.52) 42%, rgba(252,249,242,0.92) 76%, ${themeBg} 100%)`,
            }}
            aria-hidden="true"
          />

          {/* Top Centered Ceremonial Title & Optional VIP Guest Pill */}
          <div className="relative z-10 pt-16 sm:pt-20 px-4 text-center flex flex-col items-center">
            <h1
              className={`text-white leading-normal drop-shadow-[0_2px_12px_rgba(32,20,14,0.55)] ${
                isKm ? 'font-khmer-moul' : 'font-serif-luxury font-semibold tracking-wider'
              }`}
              style={{ fontSize: 'clamp(1.4rem, 5.2vw, 2.25rem)' }}
            >
              {weddingCelebration}
            </h1>

            {guestName && (
              <div
                className={`mt-2.5 inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 px-4 py-1.5 rounded-full bg-[#fcf9f2]/85 backdrop-blur-md border border-[#d4b998]/60 text-[#4D342F] font-khmer shadow-sm max-w-[92%] text-center ${
                  guestName.trim().length > 24 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
                }`}
              >
                <span className="text-[#8B6F57]">
                  {isKm ? 'សូមស្វាគមន៍' : 'Welcome'}
                </span>
                <span className="font-bold text-[#4D342F] break-words">{guestName}</span>
              </div>
            )}
          </div>
        </div>

        {/* Overlapping Editorial Couple Names + Ribbon Monogram Row */}
        <div className="relative z-20 -mt-28 sm:-mt-32 px-4 sm:px-6 text-center">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-4 max-w-xl mx-auto">
            {/* Groom Name */}
            <div className="text-center">
              <p
                className={`text-[#6E4E37] leading-snug ${
                  isKm
                    ? 'font-khmer-moul'
                    : 'font-serif-luxury uppercase tracking-[0.14em] font-medium'
                }`}
                style={{ fontSize: 'clamp(0.88rem, 3.3vw, 1.35rem)' }}
              >
                {groomName}
              </p>
            </div>

            {/* Center Bow + Interlocking Monogram */}
            <RibbonMonogram groomInitial={groomInitial} brideInitial={brideInitial} />

            {/* Bride Name */}
            <div className="text-center">
              <p
                className={`text-[#6E4E37] leading-snug ${
                  isKm
                    ? 'font-khmer-moul'
                    : 'font-serif-luxury uppercase tracking-[0.14em] font-medium'
                }`}
                style={{ fontSize: 'clamp(0.88rem, 3.3vw, 1.35rem)' }}
              >
                {brideName}
              </p>
            </div>
          </div>

          {/* Ceremonial Greeting + Wedding Date & Venue below Monogram */}
          <div className="mt-3 sm:mt-4 max-w-md mx-auto space-y-1.5 pb-4">
            <p
              className={`${
                isKm
                  ? 'font-khmer-moul text-[#6E4E37]'
                  : 'font-cursive text-[#6E4E37]'
              }`}
              style={{ fontSize: isKm ? 'clamp(1.1rem, 3.8vw, 1.45rem)' : 'clamp(1.7rem, 4.8vw, 2.2rem)' }}
            >
              {isKm ? 'សូមគោរពអញ្ជើញ' : 'Save the Date'}
            </p>

            <p className="text-xs sm:text-sm font-khmer font-semibold text-[#4D342F] pt-0.5">
              {dateFormatted} &bull; {timeOfDay}
            </p>

            {isKm && khmerLunarDate && (
              <p className="text-[11px] sm:text-xs font-khmer text-[#8B6F57]">
                {khmerLunarDate}
              </p>
            )}

            <p className="text-[11px] sm:text-xs font-khmer text-[#8B6F57]/90 leading-relaxed max-w-sm mx-auto">
              {venueText}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
