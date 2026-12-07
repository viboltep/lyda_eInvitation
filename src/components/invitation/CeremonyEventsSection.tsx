'use client';

import React from 'react';
import Image from 'next/image';

interface EventItem {
  id?: string;
  titleKm: string;
  titleEn: string;
  descriptionKm?: string | null;
  descriptionEn?: string | null;
  startAt: string | Date;
  endAt?: string | Date | null;
}

interface CeremonyEventsSectionProps {
  events?: EventItem[];
  locale?: string;
  weddingDateFormatted?: string;
}

const khmerDigits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

/**
 * Formats date string into authentic Cambodian ceremony time format
 * e.g., 'ម៉ោង ០៧:៣០ ព្រឹក' or '07:30 AM'
 */
function formatEventTime(dateInput: string | Date, isKm: boolean): string {
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    // Format consistently in Cambodia time (Asia/Phnom_Penh, UTC+7)
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Phnom_Penh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(d);

    const hours = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
    const minutes = parts.find((p) => p.type === 'minute')?.value || '00';

    if (isKm) {
      let period = 'ព្រឹក';
      if (hours === 12) period = 'ថ្ងៃត្រង់';
      else if (hours >= 13 && hours < 16) period = 'រសៀល';
      else if (hours >= 16 && hours < 19) period = 'ល្ងាច';
      else if (hours >= 19) period = 'យប់';

      const displayHours = (hours % 12 || 12).toString().padStart(2, '0');
      const timeStr = `${displayHours}:${minutes}`.replace(/\d/g, (digit) => khmerDigits[parseInt(digit, 10)] ?? digit);
      return `ម៉ោង ${timeStr} ${period}`;
    }

    // English 12-hour format
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = (hours % 12 || 12).toString().padStart(2, '0');
    return `${displayHours}:${minutes} ${ampm}`;
  } catch {
    return String(dateInput);
  }
}

/**
 * Maps Cambodian traditional ceremony titles to the authentic golden icons in public/icons/
 */
function getEventIcon(title: string, index: number): string {
  const t = title.toLowerCase();

  // 1. Sompeah Phtim / Knot tying (check before 'សែន' so សែនចងដៃ gets knot-tying icon)
  if (t.includes('ផ្ទឹម') || t.includes('ចងដៃ') || t.includes('knot')) {
    return '/icons/icon7.png'; // Knot tying ceremony
  }

  // 2. Monk blessing / Buddha shrine ceremony
  if (t.includes('សូត្រមន្ត') || t.includes('ព្រះ') || t.includes('monk') || t.includes('blessing')) {
    return '/icons/icon5.png'; // Meditating Buddha
  }

  // 3. Groom procession (Hae Chomnuon)
  if (t.includes('ហែ') || t.includes('ជំនួន') || t.includes('procession') || t.includes('groom')) {
    return '/icons/icon2.png'; // Ceremonial procession pavilion
  }

  // 4. Fruit counting / Baysey offerings
  if (t.includes('ផ្លែឈើ') || t.includes('fruit') || t.includes('offering')) {
    return '/icons/icon3.png'; // Sacred fruit trays / Baysey
  }

  // 5. Ring exchange / Vows
  if (t.includes('ចិញ្ចៀន') || t.includes('ring') || t.includes('vow')) {
    return '/icons/icon4.png'; // Wedding rings & floral bowl
  }

  // 6. Hair cutting ceremony
  if (t.includes('កាត់សក់') || t.includes('hair') || t.includes('cleansing')) {
    return '/icons/icon6.png'; // Scissors & golden comb
  }

  // 7. Luncheon / Banquet / Toast celebration
  if (t.includes('ថ្ងៃត្រង់') || t.includes('luncheon') || t.includes('រាំ') || t.includes('កម្សាន្ត') || t.includes('toast') || t.includes('party')) {
    return '/icons/icon9.png'; // Celebratory banquet / toast
  }

  // 8. Breakfast / Dining
  if (t.includes('ពិសា') || t.includes('ភោជនាហារ') || t.includes('អាហារ') || t.includes('breakfast') || t.includes('banquet') || t.includes('dinner')) {
    return '/icons/icon8.png'; // Dining plate & cutlery
  }

  // Fallback cycle through curated icons
  const fallbacks = [
    '/icons/icon2.png',
    '/icons/icon3.png',
    '/icons/icon8.png',
    '/icons/icon6.png',
    '/icons/icon5.png',
    '/icons/icon7.png',
    '/icons/icon9.png',
  ];
  return fallbacks[index % fallbacks.length];
}

export default function CeremonyEventsSection({
  events = [],
  locale = 'km',
  weddingDateFormatted,
}: CeremonyEventsSectionProps) {
  const isKm = locale === 'km';

  // Default authentic wedding events if none passed
  const displayEvents: EventItem[] =
    events && events.length > 0
      ? events
      : [
          {
            titleKm: 'ពិធីហែជំនួន',
            titleEn: 'Groom Procession (Hae Chomnuon)',
            startAt: '2026-12-26T06:30:00+07:00',
          },
          {
            titleKm: 'ពិធីរាប់ផ្លែឈើ',
            titleEn: 'Fruit Offering & Presentation Ceremony',
            startAt: '2026-12-26T07:00:00+07:00',
          },
          {
            titleKm: 'ពិសាអាហារពេលព្រឹក',
            titleEn: 'Morning Breakfast Refreshments',
            startAt: '2026-12-26T07:30:00+07:00',
          },
          {
            titleKm: 'ពិធីកាត់សក់បង្កក់សិរី',
            titleEn: 'Hair Cutting Cleansing Ceremony',
            startAt: '2026-12-26T08:30:00+07:00',
          },
          {
            titleKm: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត',
            titleEn: 'Monk Blessing Ceremony',
            startAt: '2026-12-26T10:00:00+07:00',
          },
          {
            titleKm: 'ពិធីសំពះផ្ទឹម និងសែនចងដៃ',
            titleEn: 'Knot-Tying & Blessing Ceremony',
            startAt: '2026-12-26T11:00:00+07:00',
          },
          {
            titleKm: 'ពិធីពិសាភោជនាហារថ្ងៃត្រង់',
            titleEn: 'Wedding Luncheon Banquet',
            startAt: '2026-12-26T12:30:00+07:00',
          },
          {
            titleKm: 'ពិធីពិសាភោជនាហារ និងរាំលេងកម្សាន្ត',
            titleEn: 'Wedding Reception & Evening Banquet',
            startAt: '2026-12-26T17:00:00+07:00',
          },
        ];

  return (
    <section className="py-12 px-4 max-w-xl mx-auto" id="events">
      {/* Clean borderless section container without outer card rectangle or enclosing lines */}
      <div className="relative">
        {/* Soft Ambient Floating Petal Accents */}
        <div className="absolute top-12 -right-4 w-16 h-8 rounded-full bg-[#f6d896]/25 blur-[2px] rotate-45 pointer-events-none" />
        <div className="absolute top-1/3 -left-3 w-12 h-6 rounded-full bg-[#f6d896]/20 blur-[2px] -rotate-12 pointer-events-none" />
        <div className="absolute top-2/3 right-4 w-14 h-7 rounded-full bg-[#f6d896]/20 blur-[2px] rotate-12 pointer-events-none" />
        <div className="absolute bottom-16 left-6 w-16 h-8 rounded-full bg-[#f6d896]/25 blur-[2px] -rotate-45 pointer-events-none" />

        {/* Traditional Arch Crown Header */}
        <div className="relative text-center mb-8 sm:mb-12 pt-2 z-20">
          <div className="inline-flex items-center justify-center gap-3 mb-2">
            <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-r from-transparent via-[#d4af37] to-[#d4af37]" />
            <span className="text-xs sm:text-sm font-semibold tracking-widest text-[#b89726] font-khmer uppercase">
              {isKm ? 'កម្មវិធីបែបប្រពៃណីខ្មែរ' : 'TRADITIONAL KHMER CEREMONY'}
            </span>
            <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-l from-transparent via-[#d4af37] to-[#d4af37]" />
          </div>

          <h2 className={`text-2xl sm:text-3xl text-stone-900 leading-snug tracking-tight ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
            {isKm ? 'កម្មវិធីអាពាហ៍ពិពាហ៍' : 'Wedding Itinerary'}
          </h2>

          <p className="text-sm sm:text-base font-bold text-[#b89726] font-khmer mt-1.5 tracking-wide">
            {weddingDateFormatted || (isKm ? 'ថ្ងៃសៅរ៍ ទី២៦ ខែធ្នូ ឆ្នាំ២០២៦' : 'Saturday, December 26, 2026')}
          </p>
        </div>

        {/* Clean Spacious Zigzag Timeline matching pithi-invitation reference */}
        <div className="relative z-20 max-w-[480px] mx-auto py-2">
          {displayEvents.map((ev, idx) => {
            const isEven = idx % 2 === 0; // Even: Icon Left, Text Right | Odd: Text Left, Icon Right
            const timeFormatted = formatEventTime(ev.startAt, isKm);
            const title = isKm ? ev.titleKm : ev.titleEn;
            const iconPath = getEventIcon(title, idx);
            const isLast = idx === displayEvents.length - 1;

            // Icon Card Element (Bigger authentic icon in rounded golden card)
            const iconBox = (
              <div className="relative group shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-white border-2 border-[#d4af37] shadow-[0_4px_16px_rgba(212,175,55,0.18)] group-hover:shadow-xl group-hover:scale-105 group-hover:border-[#8c1d40] transition-all duration-300 flex items-center justify-center p-2.5 sm:p-3">
                  <Image
                    src={iconPath}
                    alt={title}
                    width={64}
                    height={64}
                    className="w-13 h-13 sm:w-16 sm:h-16 object-contain filter drop-shadow-xs group-hover:brightness-105 transition-all"
                  />
                </div>
              </div>
            );

            // Clean Text Element (Only Time + Title with Khmer Moul font)
            const textBox = (alignRight: boolean) => (
              <div className={`flex flex-col justify-center min-w-0 max-w-[210px] sm:max-w-[250px] ${alignRight ? 'text-right items-end' : 'text-left items-start'}`}>
                <span className="text-xs sm:text-sm font-bold text-[#b89726] font-khmer tracking-wide">
                  {timeFormatted}
                </span>
                <h3 className={`text-sm sm:text-base text-stone-900 mt-1 hover:text-[#8c1d40] transition-colors ${isKm ? 'font-khmer-moul font-normal' : 'font-serif-luxury font-bold'}`}>
                  {title}
                </h3>
              </div>
            );

            return (
              <React.Fragment key={ev.id || idx}>
                {/* Single Event Row */}
                <div className="relative z-10">
                  {isEven ? (
                    /* Left Icon Row */
                    <div className="flex items-center gap-3.5 sm:gap-5 pl-2 sm:pl-4">
                      {iconBox}
                      {textBox(false)}
                    </div>
                  ) : (
                    /* Right Icon Row */
                    <div className="flex items-center justify-end gap-3.5 sm:gap-5 pr-2 sm:pr-4">
                      {textBox(true)}
                      {iconBox}
                    </div>
                  )}
                </div>

                {/* Dotted S-Curve Path connecting Row i to Row i+1 through Open Whitespace */}
                {!isLast && (
                  <div className="h-14 sm:h-20 relative w-full pointer-events-none my-1">
                    <svg
                      className="w-full h-full overflow-visible"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d={
                          isEven
                            ? 'M 14 0 C 14 55, 86 45, 86 100' // Curves from left icon bottom to right icon top
                            : 'M 86 0 C 86 55, 14 45, 14 100' // Curves from right icon bottom to left icon top
                        }
                        fill="none"
                        stroke="#c59a3f"
                        strokeWidth="2.5"
                        strokeDasharray="4 6"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        className="opacity-75"
                      />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Bottom Flourish Motif */}
        <div className="relative text-center mt-8 sm:mt-10 pt-2 z-20">
          <span className="text-xs font-serif italic text-stone-400">
            — ♡ —
          </span>
        </div>
      </div>
    </section>
  );
}
