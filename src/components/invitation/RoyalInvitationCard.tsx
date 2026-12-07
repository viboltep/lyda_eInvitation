'use client';

import React, { useId } from 'react';
import Image from 'next/image';
import { getDictionary } from '@/lib/i18n';

interface VenueSummary {
  nameKm?: string;
  nameEn?: string;
  addressKm?: string;
  addressEn?: string;
}

interface RoyalInvitationCardProps {
  groomName: string;
  brideName: string;
  groomNameEn?: string;
  brideNameEn?: string;
  groomParents?: string | null;
  brideParents?: string | null;
  groomParentsEn?: string | null;
  brideParentsEn?: string | null;
  guestName?: string;
  locale?: string;
  weddingDateFormatted?: string;
  weddingDateFormattedEn?: string;
  venue?: VenueSummary;
  groomPortraitUrl?: string;
  bridePortraitUrl?: string;
}

function splitParentLines(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (/\s+និង\s*/.test(cleaned)) {
    return cleaned
      .split(/\s+និង\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (/\s*&\s*/.test(cleaned)) {
    return cleaned
      .split(/\s*&\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [cleaned];
}

// Delicate Botanical Line-Art Floral Accent (matching DressCodeSection aesthetic)
function BotanicalAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 175 C28 130, 42 95, 68 55"
        stroke="#8B6F57"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M22 155 C45 135, 65 125, 86 112"
        stroke="#8B6F57"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M36 122 C24 114, 18 102, 26 96 C34 102, 38 112, 36 122 Z"
        stroke="#8B6F57"
        strokeWidth="1.05"
        fill="none"
      />
      <path
        d="M52 128 C62 134, 72 132, 74 124 C64 120, 56 122, 52 128 Z"
        stroke="#8B6F57"
        strokeWidth="1.05"
        fill="none"
      />
      <g transform="translate(72, 48)">
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-18"
            rx="4.6"
            ry="12.5"
            transform={`rotate(${deg})`}
            stroke="#8B6F57"
            strokeWidth="1.05"
            fill="#fcf9f2"
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#A77D55" opacity="0.75" />
      </g>
      <g transform="translate(92, 110) scale(0.76)">
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-17"
            rx="4.4"
            ry="11.5"
            transform={`rotate(${deg})`}
            stroke="#8B6F57"
            strokeWidth="1.1"
            fill="#fcf9f2"
          />
        ))}
        <circle cx="0" cy="0" r="5.5" fill="#A77D55" opacity="0.75" />
      </g>
    </svg>
  );
}

// Ornate Champagne & Warm-Brown Rococo Oval Portrait Frame (Photo 1 layout + Dress Code palette)
function OvalPortraitFrame({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className={`relative w-full max-w-[168px] sm:max-w-[224px] mx-auto ${className}`}>
      {/* Soft warm caramel ambient glow */}
      <div
        className="absolute inset-2 rounded-full blur-xl opacity-35 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(167,125,85,0.45) 0%, rgba(252,249,242,0) 75%)',
        }}
        aria-hidden="true"
      />

      {/* Aspect-locked 4:5 oval container */}
      <div className="relative aspect-[4/5] w-full">
        {/* True Elliptical Portrait clipped flush to SVG inner ellipse (rx=95/120, ry=125/150) */}
        <div
          className="absolute inset-x-[10.4%] inset-y-[8.3%] rounded-[50%] overflow-hidden shadow-[0_8px_24px_rgba(77,52,47,0.18)] bg-[#f5ede0]"
          style={{ clipPath: 'ellipse(50% 50% at 50% 50%)' }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover object-top"
            sizes="(max-width: 640px) 160px, 220px"
          />
        </div>

        {/* Sculpted Champagne-Caramel Rococo SVG Frame Overlay */}
        <svg
          viewBox="0 0 240 300"
          className="absolute inset-0 w-full h-full pointer-events-none select-none drop-shadow-[0_3px_6px_rgba(77,52,47,0.18)]"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-frame`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#faf4e8" />
              <stop offset="30%" stopColor="#e5d3bc" />
              <stop offset="55%" stopColor="#fcf9f2" />
              <stop offset="82%" stopColor="#d4b998" />
              <stop offset="100%" stopColor="#f0e4d2" />
            </linearGradient>
            <linearGradient id={`${uid}-trim`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a77d55" />
              <stop offset="50%" stopColor="#6e4e37" />
              <stop offset="100%" stopColor="#8b6f57" />
            </linearGradient>
          </defs>

          {/* Outer sculpted oval band */}
          <ellipse
            cx="120"
            cy="150"
            rx="104"
            ry="134"
            stroke={`url(#${uid}-frame)`}
            strokeWidth="12"
          />
          <ellipse
            cx="120"
            cy="150"
            rx="110"
            ry="140"
            stroke={`url(#${uid}-trim)`}
            strokeWidth="1.15"
            opacity="0.65"
          />
          <ellipse
            cx="120"
            cy="150"
            rx="97"
            ry="127"
            stroke="#fcf9f2"
            strokeWidth="1.8"
            opacity="0.9"
          />
          <ellipse
            cx="120"
            cy="150"
            rx="95"
            ry="125"
            stroke={`url(#${uid}-trim)`}
            strokeWidth="1"
            opacity="0.6"
          />
          {/* Fine beaded pearl ring */}
          <ellipse
            cx="120"
            cy="150"
            rx="103"
            ry="133"
            stroke="#fffcf5"
            strokeWidth="1.5"
            strokeDasharray="1.5 6.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Top Rococo Crown Medallion */}
          <g transform="translate(120, 14)">
            <path
              d="M0,-9 C7,-9 12,-4 15,2 C22,-2 30,0 34,6 C26,10 18,10 11,7 C7,12 -7,12 -11,7 C-18,10 -26,10 -34,6 C-30,0 -22,-2 -15,2 C-12,-4 -7,-9 0,-9 Z"
              fill={`url(#${uid}-frame)`}
              stroke={`url(#${uid}-trim)`}
              strokeWidth="1.1"
            />
            <circle cx="0" cy="1" r="3.4" fill="#fcf9f2" stroke={`url(#${uid}-trim)`} strokeWidth="0.9" />
            <circle cx="-17" cy="4" r="2" fill="#fcf9f2" opacity="0.85" />
            <circle cx="17" cy="4" r="2" fill="#fcf9f2" opacity="0.85" />
          </g>

          {/* Bottom Rococo Medallion */}
          <g transform="translate(120, 286) scale(1, -1)">
            <path
              d="M0,-9 C7,-9 12,-4 15,2 C22,-2 30,0 34,6 C26,10 18,10 11,7 C7,12 -7,12 -11,7 C-18,10 -26,10 -34,6 C-30,0 -22,-2 -15,2 C-12,-4 -7,-9 0,-9 Z"
              fill={`url(#${uid}-frame)`}
              stroke={`url(#${uid}-trim)`}
              strokeWidth="1.1"
            />
            <circle cx="0" cy="1" r="3.4" fill="#fcf9f2" stroke={`url(#${uid}-trim)`} strokeWidth="0.9" />
          </g>

          {/* Left Floral Scroll Accent */}
          <g transform="translate(14, 150)">
            <path
              d="M-6,0 C-6,-10 0,-18 6,-22 C4,-12 5,-6 9,0 C5,6 4,12 6,22 C0,18 -6,10 -6,0 Z"
              fill={`url(#${uid}-frame)`}
              stroke={`url(#${uid}-trim)`}
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="2.5" fill="#fcf9f2" stroke={`url(#${uid}-trim)`} strokeWidth="0.8" />
          </g>

          {/* Right Floral Scroll Accent */}
          <g transform="translate(226, 150) scale(-1, 1)">
            <path
              d="M-6,0 C-6,-10 0,-18 6,-22 C4,-12 5,-6 9,0 C5,6 4,12 6,22 C0,18 -6,10 -6,0 Z"
              fill={`url(#${uid}-frame)`}
              stroke={`url(#${uid}-trim)`}
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="2.5" fill="#fcf9f2" stroke={`url(#${uid}-trim)`} strokeWidth="0.8" />
          </g>
        </svg>
      </div>
    </div>
  );
}

// Ornate Circular Floral Crest / Monogram in Warm Caramel & Coffee Brown
function CoupleFloralCrest({ isKhmer }: { isKhmer: boolean }) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="relative w-20 h-20 sm:w-28 sm:h-28 mx-auto flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-brown`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a77d55" />
            <stop offset="45%" stopColor="#6e4e37" />
            <stop offset="75%" stopColor="#8b6f57" />
            <stop offset="100%" stopColor="#4d342f" />
          </linearGradient>
        </defs>

        {/* Outer ornamental wreath rings */}
        <circle cx="80" cy="80" r="58" stroke={`url(#${uid}-brown)`} strokeWidth="1.5" opacity="0.85" />
        <circle cx="80" cy="80" r="52" stroke={`url(#${uid}-brown)`} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.65" />

        {/* 8-point symmetrical baroque floral flourishes around the wreath */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 80 80)`}>
            {angle % 90 === 0 ? (
              <>
                <path
                  d="M80 8 C84 13 88 17 85 22 C90 20 95 22 97 26 C91 28 85 27 80 24 C75 27 69 28 63 26 C65 22 70 20 75 22 C72 17 76 13 80 8 Z"
                  fill={`url(#${uid}-brown)`}
                  opacity="0.9"
                />
                <circle cx="80" cy="18" r="2.2" fill="#fcf9f2" />
              </>
            ) : (
              <>
                <path
                  d="M80 14 C84 18 84 22 80 25 C76 22 76 18 80 14 Z"
                  fill={`url(#${uid}-brown)`}
                  opacity="0.72"
                />
                <path
                  d="M72 22 C75 19 85 19 88 22"
                  stroke={`url(#${uid}-brown)`}
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.65"
                />
              </>
            )}
          </g>
        ))}
      </svg>

      {/* Interlocking Monogram */}
      <div className="relative z-10 text-center leading-none select-none">
        {isKhmer ? (
          <span
            className="font-khmer-moul text-xl sm:text-2xl tracking-normal bg-gradient-to-b from-[#8b6f57] via-[#6e4e37] to-[#4d342f] bg-clip-text text-transparent"
            aria-label="ឌ និង ល"
          >
            ឌ•ល
          </span>
        ) : (
          <span
            className="font-serif-luxury italic font-bold text-xl sm:text-2xl bg-gradient-to-b from-[#8b6f57] via-[#6e4e37] to-[#4d342f] bg-clip-text text-transparent"
            aria-label="D and L"
          >
            D&amp;L
          </span>
        )}
      </div>
    </div>
  );
}

export default function RoyalInvitationCard({
  groomName,
  brideName,
  groomNameEn,
  brideNameEn,
  groomParents,
  brideParents,
  groomParentsEn,
  brideParentsEn,
  locale = 'km',
  weddingDateFormatted,
  weddingDateFormattedEn,
  venue,
  groomPortraitUrl = '/portraits/groom-portrait.jpg',
  bridePortraitUrl = '/portraits/bride-portrait.jpg',
}: RoyalInvitationCardProps) {
  const isKm = locale !== 'en';
  const t = getDictionary(locale);

  const displayGroomParentsKm = groomParents || 'អ្នកស្រី ឌៀប បុទុម';
  const displayGroomParentsEn = groomParentsEn || 'Mrs. DIEP BOTOMM';
  const displayBrideParentsKm = brideParents || 'លោក សំ មុនី និងអ្នកស្រី អ៊ុក សុធី';
  const displayBrideParentsEn = brideParentsEn || 'Mr. SAM MONY & Mrs. OUK SOTHY';
  const displayGroomEn = (groomNameEn || 'PHOUNGBOPHA DARADOUANG').toUpperCase();
  const displayBrideEn = (brideNameEn || 'SAM LYDA').toUpperCase();
  const displayVenueKm = venue?.nameKm || 'ភោជនីយដ្ឋាន មហាមង្គល';
  const displayAddressKm = venue?.addressKm || 'ភូមិថ្មី ឃុំគោកធ្លកក្រោម ស្រុកជីក្រែង ខេត្តសៀមរាប';
  const displayVenueEn = venue?.nameEn || 'Mohamongkol Restaurant';
  const displayAddressEn =
    venue?.addressEn || 'Thmey Village, Kokthlokkrom Commune, Chikreng District, Siem Reap Province';

  const groomParentLinesKm = splitParentLines(displayGroomParentsKm);
  const brideParentLinesKm = splitParentLines(displayBrideParentsKm);
  const groomParentLinesEn = splitParentLines(displayGroomParentsEn);
  const brideParentLinesEn = splitParentLines(displayBrideParentsEn);

  return (
    <section
      id="official-invitation-card"
      className="relative w-full py-10 sm:py-14 px-4 overflow-hidden"
    >
      {/* Borderless Open Editorial Canvas (matching DressCodeSection style) */}
      <article className="@container relative max-w-2xl mx-auto text-center">
        {/* Subtle Botanical Line-Art Accents on Sides */}
        <BotanicalAccent className="absolute -left-10 sm:-left-14 top-8 w-28 sm:w-36 opacity-30 pointer-events-none select-none" />
        <BotanicalAccent className="absolute -right-10 sm:-right-14 bottom-6 w-28 sm:w-36 opacity-30 pointer-events-none select-none scale-x-[-1]" />

        <div className="relative z-10 px-1 sm:px-6">
          {/* ===================== KHMER VERSION ===================== */}
          {isKm && (
            <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300">
              {/* Top Title */}
              <header>
                <h2
                  className="font-khmer-moul text-[#4D342F] leading-normal"
                  style={{ fontSize: 'clamp(1.5rem, 4.8vw, 2.4rem)' }}
                >
                  សិរីមង្គលអាពាហ៍ពិពាហ៍
                </h2>
              </header>

              {/* Two-Column Honored Parents */}
              <div className="grid grid-cols-2 gap-3 sm:gap-8 max-w-xl mx-auto pt-1 items-start">
                <div className="space-y-0.5 text-center">
                  <p className="text-[10px] sm:text-xs font-khmer text-[#A77D55] font-medium">
                    មាតាខាងកូនប្រុស
                  </p>
                  {groomParentLinesKm.map((line, i) => (
                    <p
                      key={i}
                      className="font-khmer font-semibold text-[#4D342F] leading-relaxed"
                      style={{ fontSize: 'clamp(0.76rem, 2.4vw, 1.02rem)' }}
                    >
                      {line}
                    </p>
                  ))}
                </div>

                <div className="space-y-0.5 text-center">
                  <p className="text-[10px] sm:text-xs font-khmer text-[#A77D55] font-medium">
                    មាតាបិតាខាងកូនស្រី
                  </p>
                  {brideParentLinesKm.map((line, i) => (
                    <p
                      key={i}
                      className="font-khmer font-semibold text-[#4D342F] leading-relaxed"
                      style={{ fontSize: 'clamp(0.76rem, 2.4vw, 1.02rem)' }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* "សូមគោរពអញ្ជើញ" & Invitation Text */}
              <div className="max-w-lg mx-auto space-y-2.5 pt-1">
                <h3
                  className="font-khmer-moul text-[#6E4E37]"
                  style={{ fontSize: 'clamp(1.1rem, 3.4vw, 1.5rem)' }}
                >
                  សូមគោរពអញ្ជើញ
                </h3>

                <p
                  className="font-khmer text-[#5c483a] leading-relaxed px-1"
                  style={{ fontSize: 'clamp(0.75rem, 2.1vw, 0.92rem)' }}
                >
                  {t.honorificGreeting}
                </p>

                <p
                  className="font-khmer text-[#5c483a] leading-relaxed px-1"
                  style={{ fontSize: 'clamp(0.75rem, 2.1vw, 0.92rem)' }}
                >
                  អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គល
                  ក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍
                  <br />
                  <span className="font-semibold text-[#4D342F]">កូនប្រុស កូនស្រី របស់យើងខ្ញុំ</span>
                </p>
              </div>

              {/* Staggered Dual Oval Portraits */}
              <div className="grid grid-cols-2 gap-2 sm:gap-6 max-w-md sm:max-w-lg mx-auto py-2 items-center">
                <div className="-mt-4 sm:-mt-6">
                  <OvalPortraitFrame
                    src={groomPortraitUrl}
                    alt={`កូនប្រុស ${groomName}`}
                  />
                </div>
                <div className="mt-6 sm:mt-10">
                  <OvalPortraitFrame
                    src={bridePortraitUrl}
                    alt={`កូនស្រី ${brideName}`}
                  />
                </div>
              </div>

              {/* Couple Names Flanking Central Crest */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-4 max-w-xl mx-auto pt-1">
                <div className="text-center">
                  <span className="block text-[11px] sm:text-xs font-khmer text-[#8B6F57] font-medium">
                    កូនប្រុសនាម
                  </span>
                  <h4
                    className="font-khmer-moul text-[#4D342F] mt-0.5 leading-snug"
                    style={{ fontSize: 'clamp(0.95rem, 3.2vw, 1.55rem)' }}
                  >
                    {groomName}
                  </h4>
                </div>

                <CoupleFloralCrest isKhmer={true} />

                <div className="text-center">
                  <span className="block text-[11px] sm:text-xs font-khmer text-[#8B6F57] font-medium">
                    កូនស្រីនាម
                  </span>
                  <h4
                    className="font-khmer-moul text-[#4D342F] mt-0.5 leading-snug"
                    style={{ fontSize: 'clamp(0.95rem, 3.2vw, 1.55rem)' }}
                  >
                    {brideName}
                  </h4>
                </div>
              </div>

              {/* Date, Khmer Lunar Calendar & Venue */}
              <div className="max-w-lg mx-auto space-y-1.5 pt-2 font-khmer text-[#5c483a]">
                <p className="text-xs sm:text-sm text-[#8B6F57]">ដែលនឹងប្រព្រឹត្តទៅនៅ</p>
                <p
                  className="text-[#6E4E37] font-medium"
                  style={{ fontSize: 'clamp(0.75rem, 2.2vw, 0.94rem)' }}
                >
                  ត្រូវនឹងថ្ងៃ ២រោច ខែមិគសិរ ឆ្នាំមមី អដ្ឋស័ក ពុទ្ធសករាជ ២៥៧០
                </p>
                <p
                  className="font-khmer-moul text-[#4D342F] pt-0.5 leading-relaxed"
                  style={{ fontSize: 'clamp(0.84rem, 2.7vw, 1.18rem)' }}
                >
                  {weddingDateFormatted || 'ថ្ងៃសៅរ៍ ទី២៦ ខែធ្នូ ឆ្នាំ២០២៦'} វេលាម៉ោង ០៥:០០ល្ងាច
                </p>
                <p
                  className="text-[#5c483a] font-medium pt-1 leading-relaxed"
                  style={{ fontSize: 'clamp(0.75rem, 2.2vw, 0.94rem)' }}
                >
                  នៅ <span className="font-bold text-[#4D342F]">{displayVenueKm}</span>
                  <br />
                  <span className="text-[#8B6F57]">({displayAddressKm})</span>
                </p>
                <p className="pt-2 text-[11px] sm:text-xs font-semibold text-[#A77D55]">
                  ដោយមេត្រីភាព ។ (សូមអរគុណ !)
                </p>
              </div>
            </div>
          )}

          {/* ===================== ENGLISH VERSION ===================== */}
          {!isKm && (
            <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 font-serif-luxury">
              {/* Top Title */}
              <header>
                <h2
                  className="font-cursive text-[#4D342F] leading-snug"
                  style={{ fontSize: 'clamp(2rem, 5.5vw, 3.1rem)' }}
                >
                  The Wedding Invitation
                </h2>
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#A77D55] mt-1">
                  Holy Matrimony &amp; Banquet Celebration
                </p>
              </header>

              {/* Two-Column Honored Parents */}
              <div className="grid grid-cols-2 gap-3 sm:gap-8 max-w-xl mx-auto pt-1 items-start">
                <div className="space-y-0.5 text-center">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-[#A77D55] font-semibold">
                    Groom&apos;s Mother
                  </p>
                  {groomParentLinesEn.map((line, i) => (
                    <p
                      key={i}
                      className="font-semibold text-[#4D342F] leading-snug"
                      style={{ fontSize: 'clamp(0.74rem, 2.1vw, 0.96rem)' }}
                    >
                      {line}
                    </p>
                  ))}
                </div>

                <div className="space-y-0.5 text-center">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-[#A77D55] font-semibold">
                    Bride&apos;s Parents
                  </p>
                  {brideParentLinesEn.map((line, i) => (
                    <p
                      key={i}
                      className="font-semibold text-[#4D342F] leading-snug"
                      style={{ fontSize: 'clamp(0.74rem, 2.1vw, 0.96rem)' }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* Invitation Text */}
              <div className="max-w-lg mx-auto space-y-2.5 pt-1">
                <h3
                  className="italic font-bold text-[#6E4E37]"
                  style={{ fontSize: 'clamp(1.05rem, 3vw, 1.38rem)' }}
                >
                  Cordially Invite You
                </h3>

                <p className="text-xs sm:text-sm text-[#5c483a] leading-relaxed">
                  Request the honor of your presence to celebrate and bless the wedding ceremony of
                  our beloved children
                </p>
              </div>

              {/* Staggered Dual Oval Portraits */}
              <div className="grid grid-cols-2 gap-2 sm:gap-6 max-w-md sm:max-w-lg mx-auto py-2 items-center">
                <div className="-mt-4 sm:-mt-6">
                  <OvalPortraitFrame
                    src={groomPortraitUrl}
                    alt={`Groom ${displayGroomEn}`}
                  />
                </div>
                <div className="mt-6 sm:mt-10">
                  <OvalPortraitFrame
                    src={bridePortraitUrl}
                    alt={`Bride ${displayBrideEn}`}
                  />
                </div>
              </div>

              {/* Couple Names Flanking Central Crest */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-4 max-w-xl mx-auto pt-1">
                <div className="text-center">
                  <span className="block text-[10px] sm:text-xs uppercase tracking-widest text-[#8B6F57] font-semibold">
                    Groom
                  </span>
                  <h4
                    className="font-bold text-[#4D342F] mt-0.5 leading-snug"
                    style={{ fontSize: 'clamp(0.8rem, 2.3vw, 1.2rem)' }}
                  >
                    {displayGroomEn}
                  </h4>
                </div>

                <CoupleFloralCrest isKhmer={false} />

                <div className="text-center">
                  <span className="block text-[10px] sm:text-xs uppercase tracking-widest text-[#8B6F57] font-semibold">
                    Bride
                  </span>
                  <h4
                    className="font-bold text-[#4D342F] mt-0.5 leading-snug"
                    style={{ fontSize: 'clamp(0.8rem, 2.3vw, 1.2rem)' }}
                  >
                    {displayBrideEn}
                  </h4>
                </div>
              </div>

              {/* Date & Venue */}
              <div className="max-w-lg mx-auto space-y-1.5 pt-2 text-[#5c483a]">
                <p className="text-xs sm:text-sm italic text-[#8B6F57]">Which will be held on</p>
                <p
                  className="font-bold text-[#4D342F] leading-snug"
                  style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1.15rem)' }}
                >
                  {weddingDateFormattedEn || 'Saturday, December 26th, 2026'} at 5:00 PM
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#6E4E37] pt-0.5">
                  At {displayVenueEn}
                </p>
                <p className="text-xs text-[#8B6F57]">{displayAddressEn}</p>
                <p className="pt-2 text-xs font-semibold text-[#A77D55] tracking-wide">
                  With Sincere Gratitude &bull; Thank You!
                </p>
              </div>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
