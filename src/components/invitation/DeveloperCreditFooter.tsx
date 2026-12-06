'use client';

import React from 'react';
import { Code2, Heart, Send, ExternalLink } from 'lucide-react';

interface DeveloperCreditFooterProps {
  year: number;
  weddingTitle: string;
  groomNameEn: string;
  brideNameEn: string;
  venueNameEn: string;
  locale?: string;
}

export default function DeveloperCreditFooter({
  year,
  weddingTitle,
  groomNameEn,
  brideNameEn,
  venueNameEn,
  locale = 'km',
}: DeveloperCreditFooterProps) {
  const isKm = locale === 'km';

  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-b from-[#231816] via-[#181110] to-[#110c0b] text-stone-300 border-t-2 border-[#d4af37]/40">
      {/* Subtle Khmer gold dot pattern & ambient radial glow */}
      <div className="absolute inset-0 khmer-pattern opacity-40 pointer-events-none" />
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[36rem] h-48 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #d4af37 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 sm:py-14 text-center">
        {/* Couple & Wedding Copyright */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center justify-center gap-2 text-[#d4af37]">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d4af37]/70" />
            <Heart className="w-3.5 h-3.5 fill-[#d4af37]" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d4af37]/70" />
          </div>
          <p className="text-sm sm:text-base font-khmer text-amber-100/90 font-medium">
            © {year} {weddingTitle}
          </p>
          <p className="text-xs text-stone-400 tracking-wide">
            {groomNameEn} &amp; {brideNameEn} • {venueNameEn}
          </p>
        </div>

        {/* Ornamental Divider */}
        <div className="my-8 flex items-center justify-center gap-3">
          <span className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent via-[#d4af37]/40 to-[#d4af37]/60" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]/80" />
          <span className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent via-[#d4af37]/40 to-[#d4af37]/60" />
        </div>

        {/* Developer Credit Section */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-[#d4af37]/25 text-[11px] sm:text-xs text-amber-200/85 font-khmer">
            <Code2 className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>{isKm ? 'រចនា និងអភិវឌ្ឍប្រព័ន្ធដោយ' : 'Designed & Developed by'}</span>
          </div>

          <div className="space-y-1">
            <h4 className="text-xl sm:text-2xl font-serif-luxury font-bold tracking-wider gold-gradient-text">
              VB Tech Solution
            </h4>
            <p className="text-[11px] sm:text-xs text-stone-400 font-khmer">
              {isKm
                ? 'សេវាកម្មបង្កើតសំបុត្រអញ្ជើញឌីជីថល និងដំណោះស្រាយបច្ចេកវិទ្យា'
                : 'Digital Wedding E-Invitations & Custom Software Solutions'}
            </p>
          </div>

          {/* Telegram Contact Button */}
          <a
            href="https://t.me/viboltep"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#229ED9]/15 hover:bg-[#229ED9]/25 border border-[#229ED9]/40 hover:border-[#229ED9]/70 text-sky-200 hover:text-white text-xs sm:text-sm font-medium transition-all duration-300 shadow-lg shadow-[#229ED9]/10"
          >
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#229ED9] text-white shadow-xs group-hover:scale-110 transition-transform">
              <Send className="w-3.5 h-3.5 -ml-0.5" />
            </span>
            <span className="tracking-wide">t.me/viboltep</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
          </a>
        </div>
      </div>
    </footer>
  );
}

