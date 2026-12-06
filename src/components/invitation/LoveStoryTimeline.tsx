'use client';

import React from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/lib/media';
import { Heart } from 'lucide-react';

interface LoveStoryTimelineProps {
  locale?: string;
}

interface StoryMilestone {
  id: string;
  dateEn: string;
  dateKm: string;
  titleEn: string;
  titleKm: string;
  captionEn: string;
  captionKm: string;
  photoUrl: string;
  rotation: string;
}

const STORY_MILESTONES: StoryMilestone[] = [
  {
    id: 'first-date',
    dateEn: '01-March-2025',
    dateKm: '០១ មីនា ២០២៥',
    titleEn: 'FIRST DATE',
    titleKm: 'ថ្ងៃជួបគ្នាដំបូង',
    captionEn: 'First date : 01-March-2025 (ស្គាល់តាមonline)',
    captionKm: 'First date : 01-March-2025 (ស្គាល់តាមonline)',
    photoUrl: '/images/lovestory/lovestory1.jpeg',
    rotation: '-rotate-2',
  },
  {
    id: 'promise-ring',
    dateEn: '07-Feb-2026',
    dateKm: '០៧ កុម្ភៈ ២០២៦',
    titleEn: 'PROMISE RING',
    titleKm: 'ចិញ្ចៀនសន្យា',
    captionEn: '07-Feb-2026 got promise ring',
    captionKm: '07-Feb-2026 got promise ring',
    photoUrl: '/images/lovestory/lovestory2.jpeg',
    rotation: 'rotate-2',
  },
  {
    id: 'engagement',
    dateEn: '15-Feb-2026',
    dateKm: '១៥ កុម្ភៈ ២០២៦',
    titleEn: 'ENGAGEMENT',
    titleKm: 'ពិធីភ្ជាប់ពាក្យ',
    captionEn: '15-Feb-2026 engagement',
    captionKm: '15-Feb-2026 engagement',
    photoUrl: '/images/lovestory/lovestory3.jpeg',
    rotation: '-rotate-1',
  },
  {
    id: 'wedding-day',
    dateEn: '26-12-2026',
    dateKm: '២៦ ធ្នូ ២០២៦',
    titleEn: 'WEDDING DAY',
    titleKm: 'ថ្ងៃមង្គលការ',
    captionEn: '26-12-2026 wedding day',
    captionKm: '26-12-2026 wedding day',
    photoUrl: '/images/lovestory/lovestory4.JPG',
    rotation: 'rotate-1.5',
  },
];

// Botanical Leaf Branch SVG matching reference image
function BotanicalBranch({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M150 10 C120 40 85 80 40 145"
        stroke="#8b9a76"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* Leaves */}
      <path
        d="M140 18 C145 10 155 12 152 22 C148 26 138 24 140 18 Z"
        fill="#93a27e"
        opacity="0.85"
      />
      <path
        d="M125 32 C135 25 142 30 137 40 C132 44 122 38 125 32 Z"
        fill="#83926f"
        opacity="0.85"
      />
      <path
        d="M110 50 C120 42 128 48 122 58 C117 62 108 56 110 50 Z"
        fill="#93a27e"
        opacity="0.85"
      />
      <path
        d="M95 70 C105 60 115 66 108 77 C102 82 92 76 95 70 Z"
        fill="#83926f"
        opacity="0.85"
      />
      <path
        d="M80 92 C90 82 100 88 94 99 C88 104 78 98 80 92 Z"
        fill="#93a27e"
        opacity="0.85"
      />
      <path
        d="M60 115 C70 106 80 112 74 123 C68 128 58 121 60 115 Z"
        fill="#83926f"
        opacity="0.85"
      />
      <path
        d="M40 142 C48 132 58 138 52 149 C46 154 38 147 40 142 Z"
        fill="#93a27e"
        opacity="0.85"
      />
      {/* Secondary twigs */}
      <path
        d="M125 32 C115 25 110 15 115 10 C122 8 130 18 125 32 Z"
        fill="#758462"
        opacity="0.8"
      />
      <path
        d="M95 70 C85 62 82 50 88 45 C95 43 102 55 95 70 Z"
        fill="#758462"
        opacity="0.8"
      />
      <path
        d="M65 110 C55 102 52 90 58 85 C65 83 72 95 65 110 Z"
        fill="#758462"
        opacity="0.8"
      />
    </svg>
  );
}

export default function LoveStoryTimeline({ locale = 'km' }: LoveStoryTimelineProps) {
  const isKm = locale === 'km';

  return (
    <section className="py-12 px-4 max-w-4xl mx-auto" id="our-love-story">
      {/* Main Parchment Card styled after reference */}
      <div className="relative rounded-[32px] bg-[#f7f2eb] border border-[#e5dacf] shadow-xl p-6 sm:p-10 max-w-xl mx-auto overflow-hidden">
        {/* Botanical Leaf Branch in Top-Right Corner */}
        <BotanicalBranch className="absolute -top-3 -right-3 w-32 h-32 sm:w-40 sm:h-40 pointer-events-none" />

        {/* Header */}
        <div className="text-left pt-2 pb-8 sm:pb-10 pl-2">
          <h2 className="font-cursive text-5xl sm:text-6xl text-[#3A2F29] leading-tight tracking-normal">
            Our Story
          </h2>
          {isKm && (
            <p className="text-xs sm:text-sm text-[#8B6F57] font-khmer font-semibold tracking-wide mt-1">
              រឿងរ៉ាវនៃសេចក្តីស្រឡាញ់ និងការចាប់ផ្តើមដំណើរជីវិត
            </p>
          )}
        </div>

        {/* Timeline Container */}
        <div className="relative">
          {/* Vertical Timeline Line */}
          <div className="absolute left-[44%] sm:left-[46%] top-6 bottom-8 w-0.5 bg-[#d4af37]/45 -translate-x-1/2 pointer-events-none" />

          {/* Timeline Milestones */}
          <div className="space-y-8 sm:space-y-10">
            {STORYMILESTONES_RENDER(isKm)}
          </div>
        </div>

        {/* Bottom Romantic Divider: — ♡ — */}
        <div className="flex items-center justify-center gap-3 pt-10 pb-2 text-[#8B6F57]/80">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#8B6F57]/40"></span>
          <Heart className="w-4 h-4 text-[#8B6F57] fill-[#8B6F57]/15" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#8B6F57]/40"></span>
        </div>
      </div>
    </section>
  );
}

function STORYMILESTONES_RENDER(isKm: boolean) {
  return STORY_MILESTONES.map((item) => {
    return (
      <div
        key={item.id}
        className="relative flex items-center gap-4 sm:gap-6 group"
      >
        {/* Left Column: Polaroid Photo Card */}
        <div className="w-[44%] sm:w-[46%] shrink-0 flex justify-end pr-3 sm:pr-4">
          <div
            className={`relative bg-white p-2 sm:p-2.5 pb-4 sm:pb-5 rounded-xl shadow-md border border-stone-200/80 transition-all duration-300 group-hover:scale-105 group-hover:shadow-xl ${item.rotation}`}
            style={{ width: '130px', maxWidth: '100%' }}
          >
            <div className="relative aspect-square w-full rounded-md overflow-hidden bg-stone-100">
              <Image
                src={resolveMediaUrl(item.photoUrl)}
                alt={isKm ? item.titleKm : item.titleEn}
                fill
                sizes="(max-width: 640px) 130px, 160px"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Center: Heart Node on the Line */}
        <div className="absolute left-[44%] sm:left-[46%] -translate-x-1/2 z-10">
          <div className="w-5 h-5 rounded-full bg-[#f7f2eb] flex items-center justify-center">
            <Heart className="w-3.5 h-3.5 fill-[#8B6F57] text-[#8B6F57] transition-transform duration-300 group-hover:scale-125" />
          </div>
        </div>

        {/* Right Column: Date, Title, Caption */}
        <div className="w-[56%] sm:w-[54%] pl-4 sm:pl-6 text-left">
          {/* Date */}
          <div className="text-base sm:text-lg font-serif-luxury font-bold text-[#3A2F29] tracking-tight font-khmer">
            {isKm ? item.dateKm : item.dateEn}
          </div>

          {/* Title */}
          <h3 className="text-xs sm:text-[13px] font-bold text-[#8c1d40] tracking-wider uppercase font-khmer mt-0.5">
            {isKm ? item.titleKm : item.titleEn}
          </h3>

          {/* Caption */}
          <p className="text-xs sm:text-sm text-stone-600 font-khmer leading-relaxed mt-1">
            {isKm ? item.captionKm : item.captionEn}
          </p>
        </div>
      </div>
    );
  });
}
