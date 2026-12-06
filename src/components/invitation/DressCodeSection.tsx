'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/lib/media';
import { Copy, Check } from 'lucide-react';

export interface BrownPaletteColor {
  id: string;
  nameEn: string;
  nameKm: string;
  subtitleEn: string;
  subtitleKm: string;
  hex: string;
  rgb: string;
  styleAdviceEn: {
    men: string;
    women: string;
  };
  styleAdviceKm: {
    men: string;
    women: string;
  };
}

// Ordered darkest to lightest for a smooth harmonic circle flow
export const BROWN_PALETTE: BrownPaletteColor[] = [
  {
    id: 'espresso-brown',
    nameEn: 'Espresso Brown',
    nameKm: 'ត្នោតអេសប្រេសសូ',
    subtitleEn: 'Very dark, almost black-brown',
    subtitleKm: 'ពណ៌ត្នោតក្រម៉ៅជិតខ្មៅ ថ្លៃថ្នូរនិងទាក់ទាញបំផុត',
    hex: '#2E2017',
    rgb: 'rgb(46, 32, 23)',
    styleAdviceEn: {
      men: 'Midnight espresso tuxedo or dark formal suit.',
      women: 'Floor-length deep espresso evening gown or silk sampot.',
    },
    styleAdviceKm: {
      men: 'ឈុតអាវធំផ្លូវការពណ៌ត្នោតក្រម៉ៅប្រណិត។',
      women: 'រ៉ូបវែងអូសដី ឬឈុតប្រពៃណីពណ៌ត្នោតអេសប្រេសសូ។',
    },
  },
  {
    id: 'dark-brown',
    nameEn: 'Dark Brown',
    nameKm: 'ត្នោតចាស់',
    subtitleEn: 'Deep, elegant brown',
    subtitleKm: 'ពណ៌ត្នោតក្រម៉ៅដ៏ថ្លៃថ្នូរ',
    hex: '#3A2F29',
    rgb: 'rgb(58, 47, 41)',
    styleAdviceEn: {
      men: 'Classic dark brown tailored suit or blazer.',
      women: 'Structured formal gown, velvet dress, or royal silk sampot.',
    },
    styleAdviceKm: {
      men: 'ឈុតអាវធំ ឬអាវកាក់ពណ៌ត្នោតចាស់។',
      women: 'រ៉ូបរាត្រីសមោសរ ឬសំពត់ហូលផាមួងពណ៌ត្នោតចាស់។',
    },
  },
  {
    id: 'chocolate-brown',
    nameEn: 'Chocolate Brown',
    nameKm: 'ត្នោតសូកូឡា',
    subtitleEn: 'Rich and luxurious',
    subtitleKm: 'ពណ៌សម្បូរបែប និងប្រណិតទាន់សម័យ',
    hex: '#4D342F',
    rgb: 'rgb(77, 52, 47)',
    styleAdviceEn: {
      men: 'Rich chocolate blazer or suit on crisp white/champagne shirt.',
      women: 'Satin slip dress, chiffon gown, or silk ensemble.',
    },
    styleAdviceKm: {
      men: 'អាវធំពណ៌សូកូឡា លើអាវស ឬពណ៌ស្រាសំប៉ាញ។',
      women: 'រ៉ូបសាច់រលោង ឬឈុតប្រពៃណីពណ៌សូកូឡា។',
    },
  },
  {
    id: 'coffee-brown',
    nameEn: 'Coffee Brown',
    nameKm: 'ត្នោតកាហ្វេ',
    subtitleEn: 'Classic coffee shade',
    subtitleKm: 'ពណ៌គ្រាប់កាហ្វេបុរាណ ស្រទន់និងមានមន្តស្នេហ៍',
    hex: '#6E4E37',
    rgb: 'rgb(110, 78, 55)',
    styleAdviceEn: {
      men: 'Medium coffee suit, vest combination, or tailored trousers.',
      women: 'Classic A-line cocktail dress or embroidered evening wear.',
    },
    styleAdviceKm: {
      men: 'ឈុតអាវធំ ឬខោពណ៌គ្រាប់កាហ្វេ។',
      women: 'រ៉ូបកាត់ដេរផ្ចិតផ្ចង់ ឬសម្លៀកបំពាក់ប្រពៃណីខ្មែរ។',
    },
  },
  {
    id: 'mocha-brown',
    nameEn: 'Mocha Brown',
    nameKm: 'ត្នោតម៉ូកា',
    subtitleEn: 'Soft, warm brown',
    subtitleKm: 'ពណ៌ត្នោតស្រទន់ កក់ក្តៅ និងសុភាពរាបសារ',
    hex: '#8B6F57',
    rgb: 'rgb(139, 111, 87)',
    styleAdviceEn: {
      men: 'Mocha blazer, linen suit, or tailored trousers.',
      women: 'Romantic flowy dress, mocha lace, or draped silk.',
    },
    styleAdviceKm: {
      men: 'អាវធំពណ៌ម៉ូកាស្រាល ឬឈុតក្រណាត់សុភាពថ្លៃថ្នូរ។',
      women: 'រ៉ូបវែងសាច់ទន់ ឬឈុតផាមួងពណ៌ម៉ូកា។',
    },
  },
  {
    id: 'caramel-brown',
    nameEn: 'Caramel Brown',
    nameKm: 'ត្នោតការ៉ាមែល',
    subtitleEn: 'Lighter brown option',
    subtitleKm: 'ពណ៌ត្នោតស្រាលភ្លឺរលោង ស័ក្តិសមគ្រប់ទម្រង់',
    hex: '#A77D55',
    rgb: 'rgb(167, 125, 85)',
    styleAdviceEn: {
      men: 'Light caramel linen suit or tailored warm-tone jacket.',
      women: 'Golden-caramel cocktail dress, silk wrap gown, or sampot.',
    },
    styleAdviceKm: {
      men: 'ឈុតអាវធំពណ៌ការ៉ាមែលស្រាល ភ្លឺរលោង។',
      women: 'រ៉ូបពណ៌ការ៉ាមែលរលោង ឬសំពត់ហូលពណ៌មាសត្នោត។',
    },
  },
];

export interface DressCodeSettings {
  titleKm?: string;
  titleEn?: string;
  descriptionKm?: string;
  descriptionEn?: string;
}

interface DressCodeSectionProps {
  locale?: string;
  dressCode?: DressCodeSettings;
  bannerImage?: string;
}

/** Delicate botanical line-art floral accent matching the editorial reference */
function BotanicalFlowers({ color, className = '' }: { color: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 140 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Stems */}
      <path
        d="M12 175 C28 130, 42 95, 68 55"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M22 155 C45 135, 65 125, 86 112"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path
        d="M36 122 C24 114, 18 102, 26 96 C34 102, 38 112, 36 122 Z"
        stroke={color}
        strokeWidth="1.1"
        fill="none"
      />
      <path
        d="M52 128 C62 134, 72 132, 74 124 C64 120, 56 122, 52 128 Z"
        stroke={color}
        strokeWidth="1.1"
        fill="none"
      />
      {/* Top Daisy Blossom */}
      <g transform="translate(72, 48)">
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-18"
            rx="4.8"
            ry="13"
            transform={`rotate(${deg})`}
            stroke={color}
            strokeWidth="1.1"
            fill="#f7f1e5"
          />
        ))}
        <circle cx="0" cy="0" r="6.5" fill={color} opacity="0.85" />
      </g>
      {/* Lower Daisy Blossom */}
      <g transform="translate(92, 110) scale(0.78)">
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-17"
            rx="4.6"
            ry="12"
            transform={`rotate(${deg})`}
            stroke={color}
            strokeWidth="1.2"
            fill="#f7f1e5"
          />
        ))}
        <circle cx="0" cy="0" r="6" fill={color} opacity="0.85" />
      </g>
    </svg>
  );
}

/** Elegant floor-length formal evening gown silhouette */
function FormalGownSvg({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 110 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-24 sm:w-28 h-44 sm:h-52 drop-shadow-xs transition-all duration-300"
      aria-label="Formal Evening Gown"
    >
      {/* Spaghetti Straps */}
      <path d="M40 14 L42 36" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M64 14 L62 36" stroke={color} strokeWidth="1.6" strokeLinecap="round" />

      {/* Bodice & Flowing Skirt with Side Slit */}
      <path
        d="M39 34
           C43 41, 48 43, 52 43
           C56 43, 61 41, 65 34
           L66 50
           C65 58, 63 64, 65 72
           C73 95, 86 142, 98 188
           C99 192, 95 194, 92 191
           C82 174, 72 146, 65 122
           C66 148, 70 176, 72 195
           C58 201, 34 201, 20 193
           C21 154, 27 104, 38 72
           C40 64, 38 58, 37 50
           Z"
        fill={color}
        className="transition-colors duration-300"
      />

      {/* Subtle Draped Cowl Fold Highlight */}
      <path
        d="M42 44 C48 49, 56 49, 62 44"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M41 72 C48 75, 56 75, 63 72"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tailored formal tuxedo / suit silhouette */
function FormalSuitSvg({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 120 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-24 sm:w-28 h-44 sm:h-52 drop-shadow-xs transition-all duration-300"
      aria-label="Formal Suit"
    >
      {/* Suit Jacket & Sleeves */}
      <path
        d="M46 21
           L26 28
           C22 30, 20 35, 19 42
           L14 114
           L26 115
           L33 64
           L34 118
           L86 118
           L87 64
           L94 115
           L106 114
           L101 42
           C100 35, 98 30, 94 28
           L74 21
           L60 72
           Z"
        fill={color}
        className="transition-colors duration-300"
      />

      {/* Crisp White Shirt V-Neck Cutout */}
      <path d="M47 21 L60 71 L73 21 L66 19 L60 24 L54 19 Z" fill="#ffffff" />

      {/* Bowtie */}
      <path
        d="M52 25 L60 29 L68 25 L68 32 L60 29 L52 32 Z"
        fill={color}
        className="transition-colors duration-300"
      />
      <circle cx="60" cy="28.5" r="2.2" fill={color} className="transition-colors duration-300" />

      {/* Subtle Lapel Seam Lines */}
      <path
        d="M47 23 L41 44 L48 48 L60 72"
        stroke="#ffffff"
        strokeOpacity="0.25"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M73 23 L79 44 L72 48 L60 72"
        stroke="#ffffff"
        strokeOpacity="0.25"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Jacket Button */}
      <circle cx="60" cy="84" r="1.8" fill="#ffffff" fillOpacity="0.45" />

      {/* Tailored Trousers */}
      <path
        d="M36 121
           L84 121
           L82 199
           L65 199
           L61 144
           L59 144
           L55 199
           L38 199
           Z"
        fill={color}
        className="transition-colors duration-300"
      />
    </svg>
  );
}

export default function DressCodeSection({
  locale = 'km',
  dressCode,
  bannerImage = '/images/wedding/IMG_3385.JPG',
}: DressCodeSectionProps) {
  const [selectedColor, setSelectedColor] = useState<BrownPaletteColor>(BROWN_PALETTE[2]); // Default Chocolate Brown
  const [copiedHex, setCopiedHex] = useState(false);

  const isKm = locale === 'km';

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(true);
    setTimeout(() => setCopiedHex(false), 2000);
  };

  return (
    <section id="dress-code" className="relative w-full py-10 overflow-hidden">
      {/* Full-Width Editorial Photo Banner with Seamless Torn-Paper Edges */}
      <div className="relative w-full max-w-4xl mx-auto h-56 sm:h-72 overflow-hidden">
        <Image
          src={resolveMediaUrl(bannerImage)}
          alt={isKm ? 'ព័ត៌មានសម្លៀកបំពាក់កិត្តិយស' : 'Wedding Dress Code Details'}
          fill
          sizes="(max-width: 896px) 100vw, 896px"
          className="object-cover object-center"
        />

        {/* Soft Left & Right Side Feathering on Wide Screens */}
        <div className="hidden sm:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#fcf9f2] to-transparent pointer-events-none" />
        <div className="hidden sm:block absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#fcf9f2] to-transparent pointer-events-none" />

        {/* Top Torn-Paper Edge blending into page background */}
        <svg
          viewBox="0 0 600 36"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 w-full h-6 sm:h-8 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0,0 L600,0 L600,14 C575,20 555,10 525,17 C495,24 470,11 440,18 C405,25 385,12 355,19 C325,26 300,13 265,20 C230,27 205,12 175,18 C145,24 118,11 85,19 C55,26 28,14 0,21 Z"
            fill="#fcf9f2"
          />
        </svg>

        {/* Bottom Torn-Paper Edge blending seamlessly into the soft gradient canvas below */}
        <svg
          viewBox="0 0 600 40"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-7 sm:h-9 pointer-events-none z-10"
          aria-hidden="true"
        >
          <path
            d="M0,40 L600,40 L600,20 C572,12 545,25 512,16 C480,7 450,24 415,15 C382,6 355,23 320,14 C285,5 255,22 220,14 C185,6 155,24 120,16 C85,8 55,23 25,15 L0,21 Z"
            fill="#f5ede0"
          />
        </svg>
      </div>

      {/* Borderless Open Gradient Canvas (No Rectangular Card or Border) */}
      <div className="relative w-full bg-gradient-to-b from-[#f5ede0] via-[#faf4e8]/90 to-transparent px-4 pt-6 pb-12 text-center overflow-hidden">
        <div className="relative max-w-xl mx-auto">
          {/* Left Botanical Floral Accent */}
          <BotanicalFlowers
            color={selectedColor.hex}
            className="absolute -left-8 sm:-left-10 top-12 w-28 sm:w-36 opacity-40 pointer-events-none transition-all duration-300"
          />

          {/* Right Botanical Floral Accent */}
          <BotanicalFlowers
            color={selectedColor.hex}
            className="absolute -right-8 sm:-right-10 bottom-4 w-28 sm:w-36 opacity-40 pointer-events-none scale-x-[-1] transition-all duration-300"
          />

          <div className="relative z-10 max-w-md mx-auto">
            {/* Dress Code Label */}
            <div className="mb-5">
              <p
                className={`transition-colors duration-300 ${
                  isKm
                    ? 'font-khmer-moul text-xl sm:text-2xl leading-relaxed'
                    : 'font-cursive text-3xl sm:text-4xl leading-snug'
                }`}
                style={{ color: selectedColor.hex }}
              >
                {isKm ? 'សម្លៀកបំពាក់កិត្តិយស' : 'Dress code:'}
              </p>
              <p className="text-sm sm:text-base font-khmer font-medium text-stone-700 mt-1">
                {isKm
                  ? dressCode?.titleKm || 'សម្លៀកបំពាក់ផ្លូវការ ឬឈុតប្រពៃណីខ្មែរ'
                  : dressCode?.titleEn || 'Formal Attire'}
              </p>
            </div>

            {/* Gown & Suit Silhouettes Side by Side */}
            <div className="flex items-end justify-center gap-6 sm:gap-10 my-6">
              <div className="flex flex-col items-center">
                <FormalGownSvg color={selectedColor.hex} />
              </div>
              <div className="flex flex-col items-center">
                <FormalSuitSvg color={selectedColor.hex} />
              </div>
            </div>

            {/* Color Guide Label */}
            <div className="mt-8 mb-4">
              <p
                className={`transition-colors duration-300 ${
                  isKm
                    ? 'font-khmer-moul text-xl sm:text-2xl leading-relaxed'
                    : 'font-cursive text-3xl sm:text-4xl leading-snug'
                }`}
                style={{ color: selectedColor.hex }}
              >
                {isKm ? 'កម្រងពណ៌ណែនាំ' : 'Color guide:'}
              </p>
              <p className="text-sm sm:text-base font-khmer font-medium text-stone-700 mt-1">
                {isKm ? 'កម្រងពណ៌ត្នោតកក់ក្តៅ' : 'Warm Brown'}
              </p>
            </div>

            {/* Circular Color Swatches Row */}
            <div
              className="flex items-center justify-center gap-2.5 sm:gap-3.5 my-5"
              role="radiogroup"
              aria-label={isKm ? 'ជ្រើសរើសកម្រងពណ៌ត្នោត' : 'Select brown dress code shade'}
            >
              {BROWN_PALETTE.map((color) => {
                const isSelected = selectedColor.id === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={isKm ? color.nameKm : color.nameEn}
                    title={`${isKm ? color.nameKm : color.nameEn} (${color.hex})`}
                    onClick={() => setSelectedColor(color)}
                    className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full transition-all duration-300 cursor-pointer flex items-center justify-center shadow-sm ${
                      isSelected
                        ? 'scale-115 ring-2 ring-offset-2 ring-offset-[#f8f2e6] ring-[#a77d55] shadow-md'
                        : 'hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>

            {/* Interactive Selected Shade Detail & Copy Pill */}
            <div className="mt-5 pt-4 border-t border-[#d4af37]/25 space-y-2.5">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs sm:text-sm font-khmer font-semibold text-stone-800">
                  {isKm ? selectedColor.nameKm : selectedColor.nameEn}
                </span>
                <span className="text-stone-400">•</span>
                <button
                  type="button"
                  onClick={() => handleCopyHex(selectedColor.hex)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/75 backdrop-blur-xs border border-[#d4af37]/30 hover:border-[#a77d55] text-[11px] font-mono text-stone-600 transition-colors cursor-pointer"
                >
                  {copiedHex ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="font-khmer text-emerald-700">
                        {isKm ? 'បានចម្លង!' : 'Copied!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#a77d55]" />
                      <span>{selectedColor.hex}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-stone-600 font-khmer leading-relaxed max-w-sm mx-auto">
                {isKm
                  ? `${selectedColor.styleAdviceKm.women} ${selectedColor.styleAdviceKm.men}`
                  : `${selectedColor.styleAdviceEn.women} ${selectedColor.styleAdviceEn.men}`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
