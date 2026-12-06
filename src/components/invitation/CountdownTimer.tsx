'use client';

import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: string | Date;
  locale?: string;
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
    if (!isKm) return String(num).padStart(2, '0');
    return String(num)
      .split('')
      .map((d) => khmerDigits[parseInt(d, 10)] ?? d)
      .join('');
  };

  if (timeLeft.isPast) {
    return (
      <div className="p-6 rounded-2xl glass-panel gold-border text-center max-w-lg mx-auto">
        <h3 className="text-xl sm:text-2xl font-bold font-khmer text-[#8c1d40] mb-2">
          {isKm ? '🎉 ថ្ងៃសិរីមង្គលអាពាហ៍ពិពាហ៍បានមកដល់ហើយ!' : '🎉 The Wedding Day Has Arrived!'}
        </h3>
        <p className="text-sm text-stone-600 font-khmer">
          {isKm
            ? 'សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅចំពោះវត្តមាន និងពរជ័យរបស់ភ្ញៀវកិត្តិយសទាំងអស់!'
            : 'Thank you wholeheartedly for your warmest blessings and cherished presence!'}
        </p>
      </div>
    );
  }

  const units = [
    { label: isKm ? 'ថ្ងៃ' : 'Days', value: timeLeft.days },
    { label: isKm ? 'ម៉ោង' : 'Hours', value: timeLeft.hours },
    { label: isKm ? 'នាទី' : 'Minutes', value: timeLeft.minutes },
    { label: isKm ? 'វិនាទី' : 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <div className="w-full max-w-xl mx-auto my-8">
      <div className="text-center mb-4">
        <span className="text-xs uppercase tracking-widest text-[#b89726] font-semibold">
          {isKm ? 'រាប់ថយក្រោយ' : 'COUNTDOWN'}
        </span>
        <h3 className={`text-xl sm:text-2xl text-stone-800 mt-1 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
          {isKm ? 'ដល់ថ្ងៃសិរីសួស្តីមង្គលការ' : 'Countdown to Holy Matrimony'}
        </h3>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
        {units.map((unit, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center justify-center p-3 sm:p-5 rounded-2xl bg-white/80 gold-border shadow-sm hover:shadow-md transition-shadow"
          >
            <span className={`text-2xl sm:text-4xl font-extrabold text-[#8c1d40] ${isKm ? 'font-khmer font-bold' : 'font-serif-luxury'}`}>
              {toKhmerNumber(unit.value)}
            </span>
            <span className="text-xs sm:text-sm font-medium text-stone-600 font-khmer mt-1">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
