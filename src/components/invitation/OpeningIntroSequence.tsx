'use client';

import React, { useEffect, useRef, useState } from 'react';
import { resolveMediaUrl } from '@/lib/media';

interface OpeningIntroSequenceProps {
  groomName: string;
  brideName: string;
  groomNameKm?: string;
  brideNameKm?: string;
  weddingDate: string;
  heroImage?: string;
  locale?: string;
  targetPhotoRef?: React.RefObject<HTMLDivElement | null>;
  onComplete: () => void;
}

type IntroPhase = 'text' | 'reveal' | 'done';

const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
];

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

function toKhmerDigits(num: number): string {
  return String(num)
    .split('')
    .map((ch) => {
      const idx = parseInt(ch, 10);
      return Number.isNaN(idx) ? ch : KHMER_DIGITS[idx];
    })
    .join('');
}

export default function OpeningIntroSequence({
  groomName,
  brideName,
  groomNameKm,
  brideNameKm,
  weddingDate,
  locale = 'km',
  onComplete,
}: OpeningIntroSequenceProps) {
  const [phase, setPhase] = useState<IntroPhase>('text');
  const completedRef = useRef(false);

  const isKm = locale === 'km';
  const dateObj = new Date(weddingDate);
  const year = dateObj.getFullYear();
  const monthIdx = dateObj.getMonth();

  const prevDate = new Date(dateObj);
  prevDate.setDate(dateObj.getDate() - 1);
  const nextDate = new Date(dateObj);
  nextDate.setDate(dateObj.getDate() + 1);

  const monthYearLabel = isKm
    ? `${KHMER_MONTHS[monthIdx]} ${toKhmerDigits(year)}`
    : dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const prevDay = isKm ? toKhmerDigits(prevDate.getDate()) : String(prevDate.getDate());
  const mainDay = isKm ? toKhmerDigits(dateObj.getDate()) : String(dateObj.getDate());
  const nextDay = isKm ? toKhmerDigits(nextDate.getDate()) : String(nextDate.getDate());

  const finishImmediately = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setPhase('done');
    onComplete();
  };

  // Phase timeline (seamless, borderless handoff directly into EditorialHeroSection):
  // 0ms -> 4500ms    : Botanical calligraphy screen with staggered Khmer handwriting & date reveal
  // 4500ms -> 6000ms : Calligraphy lifts & ivory floral veil smoothly dissolves into the full-bleed Hero
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const quickTimer = window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      }, 1200);
      return () => window.clearTimeout(quickTimer);
    }

    const toRevealTimer = window.setTimeout(() => {
      setPhase('reveal');
    }, 4500);

    const completeTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        setPhase('done');
        onComplete();
      }
    }, 6000);

    return () => {
      window.clearTimeout(toRevealTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  if (phase === 'done') return null;

  const isRevealing = phase === 'reveal';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-[1450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isRevealing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label={isKm ? 'ការបើកសំបុត្រអញ្ជើញ' : 'Opening Invitation'}
    >
      {/* Seamless Ivory Cotton-Paper Backdrop */}
      <div className="absolute inset-0 bg-[#f6f0e4]" />

      {/* Skip button */}
      {!isRevealing && (
        <button
          type="button"
          onClick={finishImmediately}
          className="absolute top-4 right-4 z-30 px-3.5 py-1.5 rounded-full bg-white/75 hover:bg-white border border-stone-200/80 text-[11px] font-khmer font-medium text-stone-500 hover:text-stone-800 backdrop-blur-sm transition-colors cursor-pointer"
        >
          {isKm ? 'រំលង' : 'Skip'}
        </button>
      )}

      {/* Botanical Calligraphy Stage */}
      <div
        className={`relative z-10 w-full max-w-[460px] h-dvh sm:h-[780px] sm:max-h-[94dvh] flex flex-col items-center justify-center overflow-hidden sm:rounded-[28px] sm:shadow-[0_26px_64px_-20px_rgba(62,56,42,0.22)] transition-transform duration-[1450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isRevealing ? 'scale-[1.04]' : 'scale-100'
        }`}
        style={{ backgroundColor: '#f8f4ea' }}
      >
        {/* Mirrored Real Botanical Photo Bouquets (Top-Right & Bottom-Left independently swaying in breeze) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ transform: 'scaleX(-1)' }}
        >
          <div
            className="pointer-events-none absolute -inset-3 bg-cover bg-center will-change-transform animate-opening-flower-tl"
            style={{
              backgroundImage: `url("${resolveMediaUrl('/images/landing-botanical-bg.jpg')}")`,
              maskImage: 'linear-gradient(155deg, black 0%, black 42%, transparent 56%)',
              WebkitMaskImage: 'linear-gradient(155deg, black 0%, black 42%, transparent 56%)',
            }}
          />
          <div
            className="pointer-events-none absolute -inset-3 bg-cover bg-center will-change-transform animate-opening-flower-br"
            style={{
              backgroundImage: `url("${resolveMediaUrl('/images/landing-botanical-bg.jpg')}")`,
              maskImage: 'linear-gradient(335deg, black 0%, black 42%, transparent 56%)',
              WebkitMaskImage: 'linear-gradient(335deg, black 0%, black 42%, transparent 56%)',
            }}
          />
        </div>

        {/* Soft center veil for crisp calligraphy readability */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 78% 54% at 50% 50%, rgba(246, 240, 228, 0.52) 0%, rgba(246, 240, 228, 0) 100%)',
          }}
        />

        {/* Calligraphy Text & Mini Calendar */}
        <div
          className={`relative z-20 w-full h-full flex flex-col justify-between px-8 py-14 transition-all duration-[950ms] ease-out ${
            isRevealing ? 'opacity-0 -translate-y-4 scale-95' : 'opacity-100 translate-y-0 scale-100'
          }`}
        >
          <div />

          {/* Centered Staggered Khmer Handwriting Vector Couple Names with SVG Stroke-Draw Animation */}
          <div className="w-full max-w-[380px] mx-auto select-none">
            {/* Groom Khmer Handwriting Vector */}
            <div className="text-left">
              <svg
                viewBox="0 0 380 86"
                className="w-full max-w-[340px] h-auto overflow-visible"
                role="img"
                aria-label={groomNameKm || groomName}
              >
                <text
                  x="6"
                  y="54"
                  textAnchor="start"
                  lang="km"
                  fill="#4c5142"
                  stroke="#5b614d"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="font-khmer-handwriting animate-khmer-vector-groom"
                  style={{ fontSize: '42px' }}
                >
                  {groomNameKm || groomName}
                </text>
                <path
                  d="M8 74 C76 66, 178 78, 290 69"
                  stroke="#c5a147"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                  className="animate-khmer-flourish-groom"
                />
              </svg>
              {!isKm && groomNameKm && groomName !== groomNameKm && (
                <p className="font-serif-luxury italic text-xs sm:text-sm text-[#7f8470] tracking-wide pl-1.5 -mt-1 animate-khmer-write-groom">
                  {groomName}
                </p>
              )}
            </div>

            {/* Ornate Ampersand */}
            <div className="text-center my-0.5 sm:my-1.5 animate-intro-ampersand">
              <span className="font-cursive text-5xl sm:text-6xl text-[#c8b27c] leading-none inline-block">
                &amp;
              </span>
            </div>

            {/* Bride Khmer Handwriting Vector */}
            <div className="text-right">
              <svg
                viewBox="0 0 380 86"
                className="w-full max-w-[340px] h-auto ml-auto overflow-visible"
                role="img"
                aria-label={brideNameKm || brideName}
              >
                <text
                  x="374"
                  y="54"
                  textAnchor="end"
                  lang="km"
                  fill="#4c5142"
                  stroke="#5b614d"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="font-khmer-handwriting animate-khmer-vector-bride"
                  style={{ fontSize: '46px' }}
                >
                  {brideNameKm || brideName}
                </text>
                <path
                  d="M150 70 C222 78, 304 66, 372 74"
                  stroke="#c5a147"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                  className="animate-khmer-flourish-bride"
                />
              </svg>
              {!isKm && brideNameKm && brideName !== brideNameKm && (
                <p className="font-serif-luxury italic text-xs sm:text-sm text-[#7f8470] tracking-wide pr-1.5 -mt-1 animate-khmer-write-bride">
                  {brideName}
                </p>
              )}
            </div>
          </div>

          {/* Bottom-Right Minimalist Date Strip */}
          <div className="self-end text-center pr-1 sm:pr-2 pb-2 animate-intro-date select-none">
            <p
              className={
                isKm
                  ? 'font-khmer text-base sm:text-lg text-[#c7c4ba] mb-1.5'
                  : 'font-cursive text-2xl sm:text-3xl text-[#c7c4ba] leading-none mb-2'
              }
            >
              {monthYearLabel}
            </p>
            <div className="inline-flex items-center gap-3.5 text-sm sm:text-base font-khmer text-[#8e8d85]">
              <span>{prevDay}</span>
              <span className="w-10 h-10 rounded-full bg-[#e4e2d9] text-[#5e5d56] font-semibold inline-flex items-center justify-center shadow-2xs">
                {mainDay}
              </span>
              <span>{nextDay}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
