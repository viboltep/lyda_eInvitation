'use client';

import React, { useState } from 'react';
import { Copy, Check, Send } from 'lucide-react';

interface ShareSectionProps {
  weddingTitle: string;
  weddingDate?: Date | string;
  venueName?: string;
  venueAddress?: string;
  invitationUrl?: string;
  locale?: string;
}

export default function ShareSection({
  weddingTitle,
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

  const shareTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(
      urlToShare
    )}&text=${encodeURIComponent(weddingTitle)}`;
    window.open(telegramUrl, '_blank', 'noopener,noreferrer');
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
