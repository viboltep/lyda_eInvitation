'use client';

import React, { useState } from 'react';
import { Calendar, Copy, Check, Send } from 'lucide-react';

interface ShareSectionProps {
  weddingTitle: string;
  weddingDate: Date | string;
  venueName: string;
  venueAddress: string;
  invitationUrl?: string;
  locale?: string;
}

export default function ShareSection({
  weddingTitle,
  weddingDate,
  venueName,
  venueAddress,
  invitationUrl,
  locale = 'km',
}: ShareSectionProps) {
  const [copied, setCopied] = useState(false);

  const isKm = locale === 'km';
  const urlToShare = invitationUrl || (typeof window !== 'undefined' ? window.location.href : '');

  const handleCopy = () => {
    navigator.clipboard.writeText(urlToShare);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const openGoogleCalendar = () => {
    const start = new Date(weddingDate);
    const end = new Date(start.getTime() + 5 * 60 * 60 * 1000); // +5 hours

    const fmt = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      weddingTitle
    )}&dates=${fmt(start)}/${fmt(end)}&details=${encodeURIComponent(
      'Khmer Wedding Celebration of Dara Duong & Sam Lyda'
    )}&location=${encodeURIComponent(`${venueName}, ${venueAddress}`)}`;

    window.open(gcalUrl, '_blank');
  };

  const downloadIcs = () => {
    const start = new Date(weddingDate);
    const end = new Date(start.getTime() + 5 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `URL:${urlToShare}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${weddingTitle}`,
      `DESCRIPTION:Wedding celebration of Dara & Lyda`,
      `LOCATION:${venueName}, ${venueAddress}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'wedding-dara-lyda.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(
      urlToShare
    )}&text=${encodeURIComponent(weddingTitle)}`;
    window.open(telegramUrl, '_blank');
  };

  return (
    <section className="py-10 px-4 max-w-xl mx-auto text-center">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {/* Copy Link Button */}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white gold-border shadow-xs hover:border-[#d4af37] text-xs sm:text-sm font-khmer text-stone-700 transition-all cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#b89726]" />}
          <span>{copied ? (isKm ? 'បានចម្លងតំណភ្ជាប់!' : 'Copied!') : (isKm ? 'ចម្លងតំណភ្ជាប់' : 'Copy Link')}</span>
        </button>

        {/* Google Calendar */}
        <button
          type="button"
          onClick={openGoogleCalendar}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white gold-border shadow-xs hover:border-[#d4af37] text-xs sm:text-sm font-khmer text-stone-700 transition-all cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#8c1d40]" />
          <span>Google Calendar</span>
        </button>

        {/* Apple Calendar (.ics) */}
        <button
          type="button"
          onClick={downloadIcs}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white gold-border shadow-xs hover:border-[#d4af37] text-xs sm:text-sm font-khmer text-stone-700 transition-all cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#d4af37]" />
          <span>Apple / iCal</span>
        </button>

        {/* Telegram Share */}
        <button
          type="button"
          onClick={shareTelegram}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#229ED9]/10 border border-[#229ED9]/30 text-[#229ED9] hover:bg-[#229ED9]/20 text-xs sm:text-sm font-khmer transition-all cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Telegram</span>
        </button>
      </div>
    </section>
  );
}
