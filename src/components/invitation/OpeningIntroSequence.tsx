'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/lib/media';

interface OpeningIntroSequenceProps {
  groomName: string;
  brideName: string;
  groomNameKm?: string;
  brideNameKm?: string;
  weddingDate: string;
  heroImage: string;
  locale?: string;
  targetPhotoRef: React.RefObject<HTMLDivElement | null>;
  onComplete: () => void;
}

type IntroPhase = 'text' | 'photo' | 'zoom' | 'settle' | 'done';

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
  heroImage,
  locale = 'km',
  targetPhotoRef,
  onComplete,
}: OpeningIntroSequenceProps) {
  const [phase, setPhase] = useState<IntroPhase>('text');
  const [photoTransform, setPhotoTransform] = useState<string>('translate3d(0, 0, 0) scale(1)');
  const [photoVisible, setPhotoVisible] = useState(false);
  const stagePhotoRef = useRef<HTMLDivElement | null>(null);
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

  // Phase timeline (slow, smooth & graceful):
  // 0ms -> 4600ms    : Reference botanical calligraphy screen with slow staggered text animation
  // 4600ms -> 7100ms : Gently fade text out & bloom couple hero photo centered on screen
  // 7100ms -> 8750ms : Slowly fade ivory backdrop & glide/zoom photo onto the home screen hero avatar
  // 8750ms -> 9200ms : Cross-fade cleanly into the real hero avatar photo on the home screen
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

    const toPhotoTimer = window.setTimeout(() => {
      setPhase('photo');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPhotoVisible(true));
      });
    }, 4600);

    const toZoomTimer = window.setTimeout(() => {
      // Measure target hero photo rect in the home screen underneath
      const targetEl = targetPhotoRef.current;
      const stageEl = stagePhotoRef.current;

      if (targetEl && stageEl) {
        const targetRect = targetEl.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();

        if (targetRect.width > 0 && stageRect.width > 0) {
          const stageCenterX = stageRect.left + stageRect.width / 2;
          const stageCenterY = stageRect.top + stageRect.height / 2;
          const targetCenterX = targetRect.left + targetRect.width / 2;
          const targetCenterY = targetRect.top + targetRect.height / 2;

          const dx = targetCenterX - stageCenterX;
          const dy = targetCenterY - stageCenterY;
          const scaleX = targetRect.width / stageRect.width;
          const scaleY = targetRect.height / stageRect.height;
          const scale = Math.min(scaleX, scaleY);

          setPhotoTransform(
            `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
          );
        }
      }

      setPhase('zoom');
    }, 7100);

    const toSettleTimer = window.setTimeout(() => {
      setPhase('settle');
    }, 8750);

    const completeTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        setPhase('done');
        onComplete();
      }
    }, 9250);

    return () => {
      window.clearTimeout(toPhotoTimer);
      window.clearTimeout(toZoomTimer);
      window.clearTimeout(toSettleTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete, targetPhotoRef]);

  if (phase === 'done') return null;

  const isTextPhase = phase === 'text';
  const isZoomOrSettle = phase === 'zoom' || phase === 'settle';
  const isSettlePhase = phase === 'settle';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      aria-label={isKm ? 'ការបើកសំបុត្រអញ្ជើញ' : 'Opening Invitation'}
    >
      {/* Ivory Cotton-Paper Backdrop (slowly dissolves during zoom to reveal Home Screen) */}
      <div
        className={`absolute inset-0 bg-[#f6f0e4] transition-opacity duration-[1400ms] ease-out ${
          isZoomOrSettle ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Skip button */}
      {!isZoomOrSettle && (
        <button
          type="button"
          onClick={finishImmediately}
          className="absolute top-4 right-4 z-30 px-3.5 py-1.5 rounded-full bg-white/75 hover:bg-white border border-stone-200/80 text-[11px] font-khmer font-medium text-stone-500 hover:text-stone-800 backdrop-blur-sm transition-colors cursor-pointer"
        >
          {isKm ? 'រំលង' : 'Skip'}
        </button>
      )}

      {/* Botanical Reference Frame Container with real flowers matching Opening Screen */}
      <div
        className={`relative z-10 w-full max-w-[460px] h-dvh sm:h-[780px] sm:max-h-[94dvh] flex flex-col items-center justify-center overflow-hidden sm:rounded-[28px] sm:shadow-[0_26px_64px_-20px_rgba(62,56,42,0.22)] transition-opacity duration-[1200ms] ease-out ${
          isZoomOrSettle ? 'opacity-0 pointer-events-none' : 'opacity-100'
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

        {/* Phase 1: Reference Calligraphy Text & Mini Calendar */}
        <div
          className={`relative z-20 w-full h-full flex flex-col justify-between px-8 py-14 transition-all duration-[1100ms] ease-out ${
            isTextPhase
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-95 pointer-events-none'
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

          {/* Bottom-Right Minimalist Date Strip matching Reference */}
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

      {/* Phase 2 & 3: Couple Photo Reveal -> Slow Zoom & Seamless Cross-Fade into Home Screen Hero Avatar */}
      {(phase === 'photo' || phase === 'zoom' || phase === 'settle') && (
        <div
          ref={stagePhotoRef}
          className="fixed z-30 w-64 sm:w-72 aspect-[3/4] rounded-3xl overflow-hidden gold-border-double shadow-2xl will-change-transform pointer-events-none"
          style={{
            transform: isZoomOrSettle
              ? photoTransform
              : photoVisible
                ? 'translate3d(0, 0, 0) scale(1)'
                : 'translate3d(0, 20px, 0) scale(0.9)',
            opacity: isSettlePhase ? 0 : photoVisible ? 1 : 0,
            transition: isSettlePhase
              ? 'opacity 480ms ease-out'
              : isZoomOrSettle
                ? 'transform 1650ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 1650ms ease'
                : 'transform 1350ms cubic-bezier(0.16, 1, 0.3, 1), opacity 1200ms ease-out',
            borderRadius: isZoomOrSettle ? '1rem' : '1.5rem',
          }}
        >
          <Image
            src={heroImage}
            alt={`${groomName} & ${brideName}`}
            fill
            priority
            className="object-cover"
          />
          <div
            className={`absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent transition-opacity duration-1000 ${
              isZoomOrSettle ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </div>
      )}
    </div>
  );
}

