'use client';

import React, { useId, useState } from 'react';
import { MailOpen, Languages } from 'lucide-react';
import confetti from 'canvas-confetti';
import { resolveMediaUrl } from '@/lib/media';

interface OpeningScreenProps {
  onOpen: () => void;
  brideName: string;
  groomName: string;
  weddingDateFormatted: string;
  venueText?: string;
  coverImage?: string;
  guestName?: string;
  locale?: string;
  onToggleLanguage?: () => void;
}

/**
 * Delicate hand-drawn botanical olive sprig line-art centered above the couple names.
 */
function TopBotanicalSprig() {
  return (
    <svg
      viewBox="0 0 110 52"
      className="w-20 sm:w-24 h-auto mx-auto text-[#666b57] pointer-events-none select-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Slender curved stem */}
      <path
        d="M 16,44 C 36,33 58,23 92,16"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Upper leaves */}
      <path
        d="M 32,35 C 28,26 30,19 36,15 C 39,22 37,29 32,35 Z"
        stroke="currentColor"
        strokeWidth="1.05"
        fill="rgba(130, 138, 108, 0.12)"
      />
      <path
        d="M 52,26 C 50,17 55,10 62,7 C 63,15 59,22 52,26 Z"
        stroke="currentColor"
        strokeWidth="1.05"
        fill="rgba(130, 138, 108, 0.12)"
      />
      <path
        d="M 73,20 C 74,12 80,7 87,6 C 86,13 80,18 73,20 Z"
        stroke="currentColor"
        strokeWidth="1.05"
        fill="rgba(130, 138, 108, 0.12)"
      />
      {/* Lower leaves */}
      <path
        d="M 42,31 C 49,33 56,33 63,29 C 56,26 48,27 42,31 Z"
        stroke="currentColor"
        strokeWidth="1.05"
        fill="rgba(130, 138, 108, 0.12)"
      />
      <path
        d="M 64,23 C 71,26 78,26 85,23 C 78,20 71,20 64,23 Z"
        stroke="currentColor"
        strokeWidth="1.05"
        fill="rgba(130, 138, 108, 0.12)"
      />
      {/* Tip leaf */}
      <path
        d="M 88,16 C 94,13 100,13 105,15 C 100,18 94,19 88,16 Z"
        stroke="currentColor"
        strokeWidth="1.05"
        fill="rgba(130, 138, 108, 0.12)"
      />
    </svg>
  );
}

/**
 * Blind-embossed botanical leafy branch rendered with dual highlight/shadow strokes
 * for realistic pressed-paper relief on the sage-green envelope.
 */
function EmbossedBranch({
  transform,
  opacity = 0.85,
}: {
  transform: string;
  opacity?: number;
}) {
  const paths = (
    <>
      <path d="M 0,0 C 26,-16 58,-28 96,-34" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M 18,-10 C 12,-24 14,-36 22,-44 C 28,-34 26,-20 18,-10 Z" strokeWidth="1.2" />
      <path d="M 42,-20 C 38,-35 43,-47 53,-54 C 57,-42 52,-29 42,-20 Z" strokeWidth="1.2" />
      <path d="M 68,-28 C 67,-41 74,-51 84,-56 C 85,-45 78,-35 68,-28 Z" strokeWidth="1.2" />
      <path d="M 30,-15 C 42,-10 54,-10 66,-15 C 55,-21 42,-20 30,-15 Z" strokeWidth="1.2" />
      <path d="M 56,-25 C 67,-20 79,-20 90,-24 C 79,-30 67,-30 56,-25 Z" strokeWidth="1.2" />
      <path d="M 86,-32 C 95,-38 104,-40 112,-38 C 105,-31 96,-29 86,-32 Z" strokeWidth="1.2" />
    </>
  );

  return (
    <g transform={transform} opacity={opacity} fill="none">
      {/* Recessed shadow edge */}
      <g transform="translate(0.9, 1.1)" stroke="rgba(64, 69, 49, 0.42)">
        {paths}
      </g>
      {/* Raised highlight edge */}
      <g transform="translate(-0.7, -0.7)" stroke="rgba(222, 226, 204, 0.42)">
        {paths}
      </g>
    </g>
  );
}

/**
 * Delicate white jasmine blossoms & sage leaves tucked beside the champagne-gold wax seal.
 */
function EnvelopeBlossomSprig({ idPrefix }: { idPrefix: string }) {
  const petalGradId = `${idPrefix}-petal-grad`;
  const leafGradId = `${idPrefix}-leaf-grad`;
  const flowerShadowId = `${idPrefix}-flower-shadow`;

  const renderBlossom = (cx: number, cy: number, scale: number, rot: number) => (
    <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-12.5"
          rx="7.6"
          ry="11.5"
          transform={`rotate(${deg})`}
          fill={`url(#${petalGradId})`}
          stroke="rgba(182, 174, 156, 0.35)"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="0" cy="0" r="4.8" fill="#e8c86e" />
      <circle cx="0" cy="0" r="2.6" fill="#c99b3b" opacity="0.7" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <circle
          key={deg}
          cx={(Math.cos((deg * Math.PI) / 180) * 5.2).toFixed(2)}
          cy={(Math.sin((deg * Math.PI) / 180) * 5.2).toFixed(2)}
          r="1"
          fill="#f4dc8a"
        />
      ))}
    </g>
  );

  return (
    <svg
      viewBox="0 0 150 130"
      className="w-28 sm:w-32 h-auto pointer-events-none select-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={petalGradId} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f8f4ea" />
          <stop offset="100%" stopColor="#e5decb" />
        </radialGradient>
        <linearGradient id={leafGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9aa774" />
          <stop offset="55%" stopColor="#6c7b4a" />
          <stop offset="100%" stopColor="#4c5a32" />
        </linearGradient>
        <filter id={flowerShadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="1" dy="4" stdDeviation="3" floodColor="#2f3522" floodOpacity="0.34" />
        </filter>
      </defs>

      <g filter={`url(#${flowerShadowId})`}>
        {/* Sage-green leaves fanning behind blossoms */}
        <path
          d="M 55,88 C 62,56 76,30 92,14 C 90,40 80,66 64,90 Z"
          fill={`url(#${leafGradId})`}
        />
        <path
          d="M 64,84 C 82,60 105,45 130,38 C 112,58 92,74 70,88 Z"
          fill={`url(#${leafGradId})`}
          opacity="0.92"
        />
        <path
          d="M 70,92 C 92,80 116,74 140,76 C 118,88 94,96 72,98 Z"
          fill={`url(#${leafGradId})`}
          opacity="0.86"
        />
        <path
          d="M 48,82 C 44,58 50,36 62,20 C 66,42 62,64 54,84 Z"
          fill={`url(#${leafGradId})`}
          opacity="0.82"
        />
        <path
          d="M 62,96 C 72,108 82,118 90,124 C 72,120 58,110 52,98 Z"
          fill={`url(#${leafGradId})`}
          opacity="0.88"
        />

        {/* Delicate white buds */}
        <ellipse cx="96" cy="52" rx="4.5" ry="7.5" transform="rotate(28 96 52)" fill="#fbf8f1" />
        <ellipse cx="109" cy="44" rx="3.5" ry="6" transform="rotate(42 109 44)" fill="#f6f1e6" />

        {/* Two overlapping white jasmine flowers */}
        {renderBlossom(56, 78, 1.02, -14)}
        {renderBlossom(84, 92, 0.72, 22)}
      </g>
    </svg>
  );
}

/**
 * Interactive organic champagne-gold wax seal stamped with a botanical olive sprig.
 */
function WaxSeal({ idPrefix }: { idPrefix: string }) {
  const waxOuterId = `${idPrefix}-wax-outer`;
  const waxInnerId = `${idPrefix}-wax-inner`;
  const waxShadowId = `${idPrefix}-wax-shadow`;

  return (
    <svg
      viewBox="0 0 110 110"
      className="w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] select-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={waxOuterId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ecd8b0" />
          <stop offset="32%" stopColor="#d4b581" />
          <stop offset="72%" stopColor="#b3915a" />
          <stop offset="100%" stopColor="#8d6d3b" />
        </radialGradient>
        <radialGradient id={waxInnerId} cx="62%" cy="66%" r="70%">
          <stop offset="0%" stopColor="#dfC494" />
          <stop offset="55%" stopColor="#c2a069" />
          <stop offset="100%" stopColor="#9c7b47" />
        </radialGradient>
        <filter id={waxShadowId} x="-25%" y="-20%" width="150%" height="155%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#2c2a1b" floodOpacity="0.42" />
        </filter>
      </defs>

      <g filter={`url(#${waxShadowId})`}>
        {/* Organic hand-poured wax outer silhouette */}
        <path
          d="M 55,8 C 72,7 89,14 97,29 C 105,43 104,64 95,79 C 86,94 69,103 52,102 C 34,101 17,93 11,77 C 5,62 7,41 16,27 C 25,13 39,9 55,8 Z"
          fill={`url(#${waxOuterId})`}
        />
        {/* Raised rim specular highlight */}
        <path
          d="M 22,30 C 31,17 48,12 66,14 C 81,16 92,25 96,39"
          fill="none"
          stroke="rgba(255, 248, 228, 0.52)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Recessed inner stamped ring */}
        <circle
          cx="55"
          cy="55"
          r="33"
          fill={`url(#${waxInnerId})`}
          stroke="rgba(122, 92, 46, 0.45)"
          strokeWidth="2.2"
        />
        <circle
          cx="55"
          cy="55"
          r="30.5"
          fill="none"
          stroke="rgba(255, 244, 218, 0.36)"
          strokeWidth="1"
        />

        {/* Embossed olive sprig inside wax seal */}
        <g transform="translate(55 57) rotate(-18)" fill="none" strokeLinecap="round">
          {/* Dark embossed shadow */}
          <g transform="translate(0.9, 1)" stroke="rgba(104, 77, 36, 0.65)" strokeWidth="1.6">
            <path d="M -14,14 C -4,4 6,-6 15,-16" />
            <path d="M -7,7 C -12,-1 -11,-9 -5,-13 C -2,-5 -3,2 -7,7 Z" />
            <path d="M 3,-3 C -1,-11 1,-18 7,-21 C 9,-14 7,-7 3,-3 Z" />
            <path d="M -3,3 C 5,5 12,4 17,-1 C 10,-4 3,-2 -3,3 Z" />
            <path d="M 6,-6 C 13,-5 18,-6 22,-10 C 16,-12 11,-10 6,-6 Z" />
          </g>
          {/* Warm gold raised highlight */}
          <g transform="translate(-0.5, -0.5)" stroke="rgba(255, 244, 214, 0.65)" strokeWidth="1.2">
            <path d="M -14,14 C -4,4 6,-6 15,-16" />
            <path d="M -7,7 C -12,-1 -11,-9 -5,-13 C -2,-5 -3,2 -7,7 Z" />
            <path d="M 3,-3 C -1,-11 1,-18 7,-21 C 9,-14 7,-7 3,-3 Z" />
            <path d="M -3,3 C 5,5 12,4 17,-1 C 10,-4 3,-2 -3,3 Z" />
            <path d="M 6,-6 C 13,-5 18,-6 22,-10 C 16,-12 11,-10 6,-6 Z" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function FiligreeSide({
  goldGradId,
  mirror = false,
}: {
  goldGradId: string;
  mirror?: boolean;
}) {
  return (
    <g
      transform={mirror ? 'translate(440 0) scale(-1 1)' : undefined}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Inner curved filigree framing arc */}
      <path
        d="M 56,9 C 43,19 36,30 34,43 C 36,56 43,67 56,77"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.8"
      />
      {/* Upper scrollwork volute */}
      <path
        d="M 16,43 C 25,31 35,23 48,18 C 53,16 56,21 52,25 C 47,29 40,26 42,21"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.6"
      />
      <path
        d="M 24,35 C 30,27 38,24 44,29 C 48,33 44,39 38,38 C 34,37 33,33 36,31"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.3"
      />
      {/* Lower scrollwork volute (mirrored vertically) */}
      <path
        d="M 16,43 C 25,55 35,63 48,68 C 53,70 56,65 52,61 C 47,57 40,60 42,65"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.6"
      />
      <path
        d="M 24,51 C 30,59 38,62 44,57 C 48,53 44,47 38,48 C 34,49 33,53 36,55"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.3"
      />
      {/* Center pointed petal / jewel accent */}
      <path
        d="M 11,43 C 20,38 28,38 35,43 C 28,48 20,48 11,43 Z"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.4"
        fill="rgba(246, 224, 128, 0.22)"
      />
      {/* Delicate outer edge bead accents */}
      <circle cx="48" cy="34" r="2" fill={`url(#${goldGradId})`} />
      <circle cx="48" cy="52" r="2" fill={`url(#${goldGradId})`} />
      <circle cx="29" cy="43" r="1.8" fill={`url(#${goldGradId})`} />
    </g>
  );
}

/**
 * Ornate Khmer-inspired gold-glitter pointed filigree nameplate banner
 * framing the guest's name cleanly inside a white cartouche.
 */
function GuestNameBanner({
  idPrefix,
  guestName,
  isKm,
}: {
  idPrefix: string;
  guestName: string;
  isKm: boolean;
}) {
  const goldGradId = `${idPrefix}-banner-gold`;
  const glitterId = `${idPrefix}-banner-glitter`;
  const shadowId = `${idPrefix}-banner-shadow`;

  return (
    <div className="relative w-full max-w-[390px] mx-auto select-none">
      <svg
        viewBox="0 0 440 86"
        className="w-full h-auto block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Rich shimmering metallic gold gradient */}
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c89214" />
            <stop offset="18%" stopColor="#fae380" />
            <stop offset="36%" stopColor="#cf9818" />
            <stop offset="52%" stopColor="#fff0a6" />
            <stop offset="70%" stopColor="#c48a10" />
            <stop offset="86%" stopColor="#f7dc72" />
            <stop offset="100%" stopColor="#b97f0d" />
          </linearGradient>

          {/* Subtle golden glitter texture filter */}
          <filter id={glitterId} x="-4%" y="-10%" width="108%" height="125%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.65"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="
                0 0 0 0 1
                0 0 0 0 0.92
                0 0 0 0 0.45
                0 0 0 0.45 -0.12"
              result="sparkles"
            />
            <feComposite in="sparkles" in2="SourceAlpha" operator="in" result="clippedSparkles" />
            <feBlend in="SourceGraphic" in2="clippedSparkles" mode="screen" />
          </filter>

          {/* Soft elevation shadow */}
          <filter id={shadowId} x="-6%" y="-14%" width="112%" height="140%">
            <feDropShadow dx="0" dy="3.5" stdDeviation="3.2" floodColor="#5c4618" floodOpacity="0.24" />
          </filter>
        </defs>

        <g filter={`url(#${shadowId})`}>
          {/* Crisp white cartouche interior */}
          <path
            d="M 54,8 L 386,8 C 403,8 418,24 432,43 C 418,62 403,78 386,78 L 54,78 C 37,78 22,62 8,43 C 22,24 37,8 54,8 Z"
            fill="#ffffff"
          />

          {/* Shimmering gold glitter outer border & ornate left/right filigree */}
          <g filter={`url(#${glitterId})`}>
            {/* Outer gold pointed frame */}
            <path
              d="M 54,8 L 386,8 C 403,8 418,24 432,43 C 418,62 403,78 386,78 L 54,78 C 37,78 22,62 8,43 C 22,24 37,8 54,8 Z"
              fill="none"
              stroke={`url(#${goldGradId})`}
              strokeWidth="5.4"
              strokeLinejoin="round"
            />
            {/* Crisp hairline inner gold accent */}
            <path
              d="M 56,12.5 L 384,12.5 M 56,73.5 L 384,73.5"
              stroke="rgba(218, 172, 46, 0.35)"
              strokeWidth="0.9"
            />
            {/* Left & Right ornate pointed filigree crests */}
            <FiligreeSide goldGradId={goldGradId} />
            <FiligreeSide goldGradId={goldGradId} mirror />
          </g>
        </g>
      </svg>

      {/* Centered Guest Name inside the white cartouche (scales down smoothly for long names) */}
      <div className="absolute inset-0 flex items-center justify-center px-10 sm:px-12">
        <p
          className={(() => {
            const len = guestName.trim().length;
            if (isKm) {
              const sizeClass =
                len > 32
                  ? 'text-[11px] sm:text-xs leading-tight'
                  : len > 22
                    ? 'text-xs sm:text-sm leading-snug'
                    : len > 14
                      ? 'text-sm sm:text-lg leading-snug'
                      : 'text-lg sm:text-[22px] leading-snug';
              return `font-khmer-moul ${sizeClass} text-[#831838] text-center break-words max-w-full`;
            }
            const sizeClass =
              len > 32
                ? 'text-[11px] sm:text-xs leading-tight'
                : len > 22
                  ? 'text-sm sm:text-base leading-tight'
                  : len > 14
                    ? 'text-base sm:text-[21px] leading-tight'
                    : 'text-xl sm:text-[26px] leading-tight';
            return `font-serif-luxury ${sizeClass} font-bold text-[#831838] tracking-wide text-center break-words max-w-full`;
          })()}
        >
          {guestName}
        </p>
      </div>
    </div>
  );
}

/**
 * Synthesizes a gentle, luxury envelope-opening soundscape using the Web Audio API:
 * - Soft paper flap unfold & wax-seal release (0.0s)
 * - Dreamy champagne harp/chime sparkle arpeggio (0.18s)
 * - Delicate linen card-glide rustle & warm bell bloom as the card rises (1.15s)
 * Zero external assets so it plays instantaneously even on slow mobile networks.
 */
function playCardOpenSoundEffect() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.42, now);
    masterGain.connect(ctx.destination);

    // Helper: create soft filtered paper-rustle noise burst
    const schedulePaperRustle = (startOffset: number, duration: number, peakGain: number, startFreq: number, endFreq: number) => {
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < sampleCount; i++) {
        const white = Math.random() * 2 - 1;
        // Softly smoothed pink-ish noise for natural paper texture
        lastOut = (lastOut + 0.08 * white) / 1.08;
        data[i] = lastOut * 3.2;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.1, now + startOffset);
      filter.frequency.setValueAtTime(startFreq, now + startOffset);
      filter.frequency.exponentialRampToValueAtTime(endFreq, now + startOffset + duration);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + startOffset);
      env.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + duration * 0.28);
      env.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

      noise.connect(filter);
      filter.connect(env);
      env.connect(masterGain);

      noise.start(now + startOffset);
      noise.stop(now + startOffset + duration + 0.02);
    };

    // Helper: warm harp/celesta note with soft harmonic shimmer
    const scheduleChimeNote = (freq: number, startOffset: number, duration: number, volume: number) => {
      const t0 = now + startOffset;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t0);

      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, t0);
      noteGain.gain.exponentialRampToValueAtTime(volume, t0 + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.0001, t0);
      overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.18, t0 + 0.02);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 0.55);

      osc.connect(noteGain);
      overtone.connect(overtoneGain);
      noteGain.connect(masterGain);
      overtoneGain.connect(masterGain);

      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + duration + 0.05);
      overtone.stop(t0 + duration + 0.05);
    };

    // 1. Wax seal gentle release + envelope flap paper unfold (0.0s)
    schedulePaperRustle(0.02, 0.52, 0.32, 900, 2200);

    // 2. Romantic ascending Cmaj9 harp shimmer as confetti blooms (0.14s -> 1.1s)
    const arpeggio = [
      { f: 523.25, t: 0.14, d: 1.15, v: 0.16 }, // C5
      { f: 659.25, t: 0.26, d: 1.2, v: 0.15 },  // E5
      { f: 783.99, t: 0.38, d: 1.25, v: 0.15 }, // G5
      { f: 987.77, t: 0.52, d: 1.35, v: 0.13 }, // B5
      { f: 1174.66, t: 0.66, d: 1.5, v: 0.12 }, // D6
    ];
    for (const n of arpeggio) {
      scheduleChimeNote(n.f, n.t, n.d, n.v);
    }

    // 3. Soft linen card sliding out of the envelope + warm bell bloom (1.15s)
    schedulePaperRustle(1.15, 0.65, 0.24, 750, 1650);
    scheduleChimeNote(783.99, 1.25, 1.6, 0.11);  // G5
    scheduleChimeNote(1174.66, 1.38, 1.7, 0.1);  // D6
    scheduleChimeNote(1567.98, 1.52, 1.8, 0.08); // G6

    // Cleanly close AudioContext before background music handoff
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 3600);
  } catch {
    // Gracefully ignore if Web Audio is unavailable or blocked
  }
}

export default function OpeningScreen({
  onOpen,
  brideName,
  groomName,
  weddingDateFormatted,
  guestName,
  locale = 'km',
  onToggleLanguage,
}: OpeningScreenProps) {
  const idPrefix = useId().replace(/:/g, '');
  const [openStage, setOpenStage] = useState<'idle' | 'flap' | 'card' | 'expand'>('idle');
  const isOpening = openStage !== 'idle';

  const handleOpenClick = () => {
    if (isOpening) return;
    setOpenStage('flap');
    playCardOpenSoundEffect();

    // Subtle botanical champagne-gold confetti burst as wax seal opens
    try {
      confetti({
        particleCount: 40,
        spread: 58,
        origin: { y: 0.56 },
        colors: ['#D4B581', '#F3E5AB', '#8E9476', '#FFFFFF'],
      });
    } catch {
      // safe fallback
    }

    // 1. Wax seal lifts & 3D flap slowly opens (0ms -> 1150ms)
    // 2. Ivory invitation card glides slowly up out of the envelope (1150ms -> 2650ms)
    window.setTimeout(() => {
      setOpenStage('card');
    }, 1150);

    // 3. Ivory card smoothly expands to fill the screen, matching OpeningIntroSequence (#f6f0e4)
    window.setTimeout(() => {
      setOpenStage('expand');
    }, 2650);

    // 4. Seamlessly hand off to OpeningIntroSequence on the exact same #f6f0e4 ivory canvas
    window.setTimeout(() => {
      onOpen();
    }, 4050);
  };

  const isKm = locale === 'km';
  const paperGrainId = `${idPrefix}-env-grain`;
  const flapShadowId = `${idPrefix}-flap-shadow`;

  const flapOpen = openStage === 'flap' || openStage === 'card' || openStage === 'expand';
  const cardRising = openStage === 'card' || openStage === 'expand';
  const cardExpanding = openStage === 'expand';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center sm:p-4 overflow-hidden transition-colors duration-[1200ms] ease-out ${
        cardExpanding ? 'bg-[#f6f0e4]' : 'bg-[#f3ece0]'
      }`}
    >
      {/* Botanical Cotton-Paper Portrait Landing Stage */}
      <div
        className="relative w-full max-w-[460px] min-h-dvh sm:min-h-[760px] sm:max-h-[94dvh] flex flex-col items-center justify-center px-7 sm:px-9 pt-14 pb-24 sm:py-20 sm:rounded-[28px] sm:shadow-[0_26px_64px_-20px_rgba(62,56,42,0.28)] overflow-hidden"
        style={{ backgroundColor: '#f8f4ea' }}
      >
        {/* Real Botanical Photo Bouquet — Top-Left (blooms & sways gently in breeze) */}
        <div
          className="pointer-events-none absolute -inset-3 bg-cover bg-center will-change-transform animate-opening-flower-tl"
          style={{
            backgroundImage: `url("${resolveMediaUrl('/images/landing-botanical-bg.jpg')}")`,
            maskImage: 'linear-gradient(155deg, black 0%, black 42%, transparent 56%)',
            WebkitMaskImage: 'linear-gradient(155deg, black 0%, black 42%, transparent 56%)',
          }}
        />

        {/* Real Botanical Photo Bouquet — Bottom-Right (blooms & sways gently in breeze) */}
        <div
          className="pointer-events-none absolute -inset-3 bg-cover bg-center will-change-transform animate-opening-flower-br"
          style={{
            backgroundImage: `url("${resolveMediaUrl('/images/landing-botanical-bg.jpg')}")`,
            maskImage: 'linear-gradient(335deg, black 0%, black 42%, transparent 56%)',
            WebkitMaskImage: 'linear-gradient(335deg, black 0%, black 42%, transparent 56%)',
          }}
        />
        {/* Subtle readability veil in center so text stays crisp at every screen ratio */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 82% 58% at 50% 50%, rgba(246, 240, 228, 0.58) 0%, rgba(246, 240, 228, 0) 100%)',
          }}
        />

        {/* Center Editorial Stack */}
        <div className="relative z-10 w-full flex flex-col items-center text-center">
          {/* Top Hand-Drawn Botanical Sprig & Couple Names (fade softly as card rises) */}
          <div
            className={`transition-all duration-[1100ms] ease-out ${
              cardRising
                ? 'opacity-0 -translate-y-4 pointer-events-none'
                : 'opacity-100 translate-y-0'
            }`}
          >
            <div className="mb-3">
              <TopBotanicalSprig />
            </div>

            <h1
              className={
                isKm
                  ? 'font-khmer-moul text-lg sm:text-[22px] text-[#454a3a] leading-relaxed mb-7 px-2'
                  : 'font-serif-luxury text-[26px] sm:text-[32px] font-normal uppercase tracking-[0.14em] text-[#454a3a] leading-snug mb-7'
              }
            >
              <span>{groomName}</span>
              <span
                className={
                  isKm
                    ? ' mx-2 text-[#7a8066] font-serif-luxury italic font-normal'
                    : ' mx-2.5 text-[#757a62] italic font-normal lowercase text-[0.95em]'
                }
              >
                &amp;
              </span>
              <span>{brideName}</span>
            </h1>
          </div>

          {/* Interactive 3D Sage-Green Embossed Envelope with Gold Wax Seal */}
          <div
            className={`relative w-full max-w-[336px] sm:max-w-[360px] aspect-[1.46/1] transition-transform duration-[1300ms] ease-out ${
              cardRising ? 'translate-y-8' : 'translate-y-0'
            }`}
            style={{ perspective: '1200px' }}
          >
            <button
              type="button"
              onClick={handleOpenClick}
              disabled={isOpening}
              aria-label={isKm ? 'បើកសំបុត្រអញ្ជើញ' : 'Open Wedding Invitation'}
              className="group relative w-full h-full rounded-[3px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e9476] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f6f0e4] transition-transform duration-500 hover:-translate-y-0.5 active:scale-[0.99] text-left"
              style={{
                background: 'linear-gradient(155deg, #747a5e 0%, #646a4f 100%)',
                boxShadow:
                  '0 22px 38px -12px rgba(48, 52, 36, 0.36), 0 6px 14px -4px rgba(48, 52, 36, 0.2)',
              }}
            >
              {/* 1. Rising Ivory Botanical Invitation Card tucked inside envelope */}
              <div
                className="pointer-events-none absolute inset-x-3 top-2.5 bottom-3 rounded-lg bg-[#f6f0e4] border border-[#e6e0d1] shadow-[0_14px_34px_-10px_rgba(45,42,32,0.35)] flex flex-col items-center justify-center px-5 text-center will-change-transform"
                style={{
                  zIndex: cardRising ? 25 : 10,
                  transform: cardExpanding
                    ? 'translate3d(0, -18%, 0) scale(3.8)'
                    : cardRising
                      ? 'translate3d(0, -56%, 0) scale(1.04)'
                      : 'translate3d(0, 0%, 0) scale(0.98)',
                  transition: cardExpanding
                    ? 'transform 1450ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'transform 1550ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <div
                  className={`w-full h-full border border-[#d9d2c0]/70 rounded-md flex flex-col items-center justify-center p-4 transition-opacity duration-500 ${
                    cardExpanding ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <div className="w-12 opacity-70 mb-1.5">
                    <TopBotanicalSprig />
                  </div>
                  <p
                    className={
                      isKm
                        ? 'font-khmer-moul text-xs sm:text-sm text-[#565852] leading-snug'
                        : 'font-cursive text-xl sm:text-2xl text-[#565852] leading-none'
                    }
                  >
                    {groomName} &amp; {brideName}
                  </p>
                  {weddingDateFormatted && (
                    <p className="mt-1.5 text-[10px] font-khmer text-[#8e8d85] truncate max-w-full">
                      {weddingDateFormatted}
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Envelope Front Pocket (sits in front of the card so card slides out from inside) */}
              <div
                className="pointer-events-none absolute inset-0 rounded-[3px] overflow-hidden"
                style={{ zIndex: 20 }}
              >
                <svg
                  viewBox="0 0 360 246"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${idPrefix}-pocket-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#9ca184" />
                      <stop offset="55%" stopColor="#8b9173" />
                      <stop offset="100%" stopColor="#7b8164" />
                    </linearGradient>
                  </defs>

                  {/* Left, Right & Bottom front pocket folds forming V-opening */}
                  <path
                    d="M 0,12 L 160,142 C 172,152 188,152 200,142 L 360,12 L 360,246 L 0,246 Z"
                    fill={`url(#${idPrefix}-pocket-grad)`}
                  />
                  {/* Lower envelope body subtle seams */}
                  <path
                    d="M 0,246 L 146,136 M 360,246 L 214,136"
                    stroke="rgba(68, 74, 52, 0.2)"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M 0,246 L 360,246"
                    stroke="rgba(60, 65, 45, 0.28)"
                    strokeWidth="2"
                  />
                  {/* Blind-embossed botanical branch on lower-left body */}
                  <EmbossedBranch transform="translate(26, 222) rotate(-26) scale(0.85)" opacity={0.85} />
                </svg>

                {/* Subtle sage linen paper grain over front pocket */}
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22] mix-blend-multiply"
                  aria-hidden="true"
                >
                  <filter id={paperGrainId}>
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.9"
                      numOctaves="3"
                      stitchTiles="stitch"
                    />
                    <feColorMatrix type="saturate" values="0" />
                  </filter>
                  <rect width="100%" height="100%" filter={`url(#${paperGrainId})`} />
                </svg>
              </div>

              {/* 3. 3D Hinged Top Triangular Envelope Flap */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[68%] will-change-transform"
                style={{
                  transformOrigin: 'top center',
                  transform: flapOpen ? 'rotateX(174deg)' : 'rotateX(0deg)',
                  transition: 'transform 1450ms cubic-bezier(0.22, 1, 0.36, 1) 180ms',
                  zIndex: cardRising ? 5 : 30,
                }}
              >
                <svg
                  viewBox="0 0 360 168"
                  preserveAspectRatio="none"
                  className="h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${idPrefix}-flap-grad`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#b0b498" />
                      <stop offset="55%" stopColor="#9aa082" />
                      <stop offset="100%" stopColor="#898f71" />
                    </linearGradient>
                    <filter id={flapShadowId} x="-10%" y="-10%" width="120%" height="135%">
                      <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#333824" floodOpacity="0.34" />
                    </filter>
                  </defs>

                  <g filter={`url(#${flapShadowId})`}>
                    <path
                      d="M 0,0 L 360,0 L 360,12 C 360,18 356,22 350,27 L 196,154 C 186,162 174,162 164,154 L 10,27 C 4,22 0,18 0,12 Z"
                      fill={`url(#${idPrefix}-flap-grad)`}
                    />
                    <path
                      d="M 1,1 L 359,1"
                      stroke="rgba(236, 238, 222, 0.48)"
                      strokeWidth="1.2"
                    />
                  </g>

                  {/* Blind-embossed botanical branch on upper-left flap */}
                  <EmbossedBranch transform="translate(52, 22) rotate(56) scale(1.02)" opacity={0.9} />
                </svg>
              </div>

              {/* 4. White Jasmine Blossoms & Sage Leaves (sway gently in breeze, drift away as flap opens) */}
              <div
                className={`pointer-events-none absolute left-[48%] top-[16%] sm:top-[15%] z-30 transition-all duration-[850ms] ease-out ${
                  flapOpen
                    ? 'opacity-0 translate-x-4 -translate-y-4 scale-90'
                    : 'opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                }`}
              >
                <div className={flapOpen ? '' : 'animate-blossom-breeze will-change-transform'}>
                  <EnvelopeBlossomSprig idPrefix={idPrefix} />
                </div>
              </div>

              {/* 5. Interactive Champagne-Gold Botanical Wax Seal (breaks & lifts slowly on tap) */}
              <div
                className={`absolute left-1/2 top-[63%] -translate-x-1/2 -translate-y-1/2 z-40 transition-all duration-700 ease-out ${
                  flapOpen ? 'opacity-0 scale-120 -translate-y-3' : 'opacity-100 scale-100'
                }`}
              >
                <div className="relative transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
                  <span className="pointer-events-none absolute inset-1.5 rounded-full bg-[#e6cf9d]/40 animate-ping [animation-duration:2.8s]" />
                  <WaxSeal idPrefix={idPrefix} />
                </div>
              </div>
            </button>
          </div>

          {/* Lower Editorial Stack (fades smoothly downward as envelope opens) */}
          <div
            className={`w-full flex flex-col items-center transition-all duration-[1100ms] ease-out ${
              isOpening
                ? 'opacity-0 translate-y-5 pointer-events-none'
                : 'opacity-100 translate-y-0'
            }`}
          >
            {/* Personalized Guest Name Callout (below envelope, above invitation line) */}
            <div className="mt-6 w-full max-w-[390px]">
              <p
                className={
                  isKm
                    ? 'font-khmer text-xs sm:text-sm text-[#6f745e] mb-2'
                    : 'font-serif-luxury text-xs uppercase tracking-[0.22em] text-[#6f745e] mb-2'
                }
              >
                {isKm ? 'សូមគោរពអញ្ជើញ' : 'Dear Honored Guest'}
              </p>
              <GuestNameBanner
                idPrefix={idPrefix}
                guestName={guestName || (isKm ? 'ភ្ញៀវកិត្តិយស' : 'Our Cherished Guest')}
                isKm={isKm}
              />
            </div>

            {/* Editorial "— YOU'RE INVITED / TO OUR WEDDING —" Divider */}
            <div className="mt-4 flex items-center justify-center gap-3.5 w-full max-w-[320px]">
              <span className="h-px flex-1 max-w-[44px] bg-[#9ea48c]" />
              <div
                className={
                  isKm
                    ? 'font-khmer text-xs sm:text-[13px] text-[#555a47] leading-relaxed'
                    : 'font-serif-luxury text-[12px] sm:text-[13px] uppercase tracking-[0.22em] text-[#555a47] leading-[1.65]'
                }
              >
                {isKm ? (
                  <>
                    <div>ចូលរួមពិធីសិរីមង្គល</div>
                    <div>អាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ</div>
                  </>
                ) : (
                  <>
                    <div>YOU&apos;RE INVITED</div>
                    <div>TO OUR WEDDING</div>
                  </>
                )}
              </div>
              <span className="h-px flex-1 max-w-[44px] bg-[#9ea48c]" />
            </div>

            {/* Subtle Wedding Date */}
            {weddingDateFormatted && (
              <p className="mt-2.5 text-[11px] sm:text-xs font-khmer text-[#767b65]">
                {weddingDateFormatted}
              </p>
            )}

            {/* Open Invitation Frosted Glass CTA Button */}
            <button
              type="button"
              onClick={handleOpenClick}
              disabled={isOpening}
              className="group relative mt-5 inline-flex items-center justify-center gap-2.5 overflow-hidden px-7 py-3 rounded-full bg-[#6f7759]/60 hover:bg-[#61694d]/72 border border-white/60 ring-1 ring-[#5e654b]/25 backdrop-blur-xl text-[#fcf9f2] text-xs sm:text-sm font-khmer font-semibold tracking-wide shadow-[0_14px_32px_-8px_rgba(52,58,38,0.38),inset_0_1px_1px_rgba(255,255,255,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              {/* Specular top glass highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/30 to-transparent"
              />
              <MailOpen className="relative w-4 h-4 drop-shadow-xs" />
              <span className="relative drop-shadow-xs">
                {isKm ? 'បើកសំបុត្រអញ្ជើញ' : 'Open Invitation'}
              </span>
            </button>
          </div>
        </div>

        {/* Full-screen Ivory Veil at the end of card expansion for a 100% seamless handoff to OpeningIntroSequence */}
        <div
          className={`pointer-events-none fixed inset-0 z-50 bg-[#f6f0e4] transition-opacity duration-[1250ms] ease-in-out ${
            cardExpanding ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Bottom-Center Frosted Glass Language Switcher Button */}
        {onToggleLanguage && (
          <button
            type="button"
            onClick={onToggleLanguage}
            className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white/40 hover:bg-white/55 border border-white/75 ring-1 ring-[#8e9476]/25 text-sm sm:text-[15px] font-khmer font-semibold text-[#3f4434] shadow-[0_10px_28px_-6px_rgba(62,68,46,0.24),inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-500 hover:scale-[1.03] active:scale-95 cursor-pointer ${
              isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <Languages className="w-4 h-4 text-[#6d7558]" />
            <span>{isKm ? 'English' : 'ភាសាខ្មែរ'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
