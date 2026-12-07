'use client';

import React, { useState, useEffect } from 'react';
import { CalendarPlus } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: string | Date;
  locale?: string;
  weddingTitle?: string;
  venueName?: string;
  venueAddress?: string;
}

interface TimeLeftState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeTimeLeft(targetMs: number): TimeLeftState {
  const difference = targetMs - Date.now();
  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((difference % (1000 * 60)) / 1000),
    isPast: false,
  };
}

export default function CountdownTimer({
  targetDate,
  locale = 'km',
  weddingTitle,
  venueName,
  venueAddress,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeftState | null>(null);

  useEffect(() => {
    const target = new Date(targetDate).getTime();
    const initialTimer = window.setTimeout(() => {
      setTimeLeft(computeTimeLeft(target));
    }, 0);
    const interval = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(target));
    }, 1000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [targetDate]);

  if (!timeLeft) return null;

  const isKm = locale === 'km';

  const khmerDigits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
  const toKhmerNumber = (num: number) => {
    const padded = String(num).padStart(2, '0');
    if (!isKm) return padded;
    return padded
      .split('')
      .map((d) => khmerDigits[parseInt(d, 10)] ?? d)
      .join('');
  };

  const handleAddToCalendar = () => {
    const start = new Date(targetDate);
    if (Number.isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + 5 * 60 * 60 * 1000); // +5 hours

    const eventTitle =
      weddingTitle ||
      (isKm
        ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — ភួងបុប្ផា តារ៉ាឌួង & សំ លីដា'
        : 'Wedding Celebration — Dara Duong & Sam Lyda');
    const location = [venueName, venueAddress].filter(Boolean).join(', ');
    const description = isKm
      ? 'សូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍'
      : 'Khmer Wedding Celebration of Dara Duong & Sam Lyda';
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isAndroid = /Android/i.test(ua);

    if (isAndroid) {
      // Android: opens default Google Calendar app via App Links with event pre-filled
      const fmtUtc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const gcalParams = new URLSearchParams({
        action: 'TEMPLATE',
        text: eventTitle,
        dates: `${fmtUtc(start)}/${fmtUtc(end)}`,
        details: description,
        location,
        ctz: 'Asia/Phnom_Penh',
      });
      const gcalUrl = `https://calendar.google.com/calendar/render?${gcalParams.toString()}`;
      const opened = window.open(gcalUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = gcalUrl;
      }
      return;
    }

    // iPhone / iPad (iOS), macOS & Desktop: serve real RFC 5545 text/calendar (.ics)
    // Direct navigation triggers Apple Calendar's native "Add Event" sheet on iOS Safari
    const icsParams = new URLSearchParams({
      title: eventTitle,
      start: start.toISOString(),
      end: end.toISOString(),
      location,
      description,
      url: currentUrl,
    });
    const link = document.createElement('a');
    link.href = `/api/public/calendar?${icsParams.toString()}`;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (timeLeft.isPast) {
    return (
      <section className="px-4 my-8">
        <div className="p-6 rounded-2xl bg-[#faf4e8]/80 border border-[#a77d55]/25 text-center max-w-md mx-auto">
          <h3 className="text-xl sm:text-2xl font-bold font-khmer text-[#4D342F] mb-2">
            {isKm ? '🎉 ថ្ងៃសិរីមង្គលអាពាហ៍ពិពាហ៍បានមកដល់ហើយ!' : '🎉 The Wedding Day Has Arrived!'}
          </h3>
          <p className="text-sm text-[#6E4E37] font-khmer">
            {isKm
              ? 'សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅចំពោះវត្តមាន និងពរជ័យរបស់ភ្ញៀវកិត្តិយសទាំងអស់!'
              : 'Thank you wholeheartedly for your warmest blessings and cherished presence!'}
          </p>
        </div>
      </section>
    );
  }

  const units = [
    { key: 'days', label: isKm ? 'ថ្ងៃ' : 'Days', value: timeLeft.days },
    { key: 'hours', label: isKm ? 'ម៉ោង' : 'Hours', value: timeLeft.hours },
    { key: 'minutes', label: isKm ? 'នាទី' : 'Minutes', value: timeLeft.minutes },
    { key: 'seconds', label: isKm ? 'វិនាទី' : 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <section className="w-full max-w-md mx-auto my-8 px-4">
      <div className="text-center mb-5">
        <span className="text-xs uppercase tracking-[0.2em] text-[#A77D55] font-semibold">
          {isKm ? 'រាប់ថយក្រោយ' : 'COUNTDOWN'}
        </span>
        <h3
          className={`text-[#4D342F] mt-1 ${
            isKm ? 'font-khmer-moul text-xl sm:text-2xl' : 'font-cursive text-3xl sm:text-4xl'
          }`}
        >
          {isKm ? 'ដល់ថ្ងៃសិរីសួស្តីមង្គលការ' : 'Until We Say I Do'}
        </h3>
      </div>

      {/* 2 Rows x 2 Columns Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 text-center">
        {units.map((unit) => (
          <div
            key={unit.key}
            className="flex flex-col items-center justify-center py-5 px-4 sm:py-6 sm:px-5 rounded-2xl bg-[#faf4e8]/80 border border-[#a77d55]/25 shadow-[0_4px_18px_rgba(77,52,47,0.06)] transition-shadow hover:shadow-[0_6px_22px_rgba(77,52,47,0.1)]"
          >
            <span
              className={`tabular-nums leading-none text-[#4D342F] ${
                isKm ? 'font-khmer font-bold' : 'font-serif-luxury font-bold'
              }`}
              style={{ fontSize: 'clamp(1.85rem, 6vw, 2.75rem)' }}
            >
              {toKhmerNumber(unit.value)}
            </span>
            <span className="w-8 h-px bg-[#a77d55]/35 my-2.5" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#8B6F57] font-khmer">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      {/* Single Khmer-Styled Add to Calendar Button */}
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={handleAddToCalendar}
          className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-[#4D342F] text-[#faf4e8] border border-[#A77D55]/70 shadow-[0_6px_20px_rgba(77,52,47,0.18)] hover:bg-[#3A2F29] hover:shadow-[0_8px_24px_rgba(77,52,47,0.24)] active:scale-[0.98] transition-all cursor-pointer"
        >
          {/* Subtle inner Khmer ornamental rim */}
          <span
            className="pointer-events-none absolute inset-[3px] rounded-full border border-[#d4b998]/35"
            aria-hidden="true"
          />
          <span className="text-[#d4b998] text-[10px] leading-none" aria-hidden="true">
            ❖
          </span>
          <CalendarPlus className="w-4 h-4 text-[#e5cfa9] shrink-0 transition-transform group-hover:scale-110" />
          <span className="text-xs sm:text-sm font-khmer font-semibold tracking-normal">
            {isKm ? 'កត់ត្រាទុកក្នុងប្រតិទិន' : 'Save to Calendar'}
          </span>
          <span className="text-[#d4b998] text-[10px] leading-none" aria-hidden="true">
            ❖
          </span>
        </button>
      </div>
    </section>
  );
}
