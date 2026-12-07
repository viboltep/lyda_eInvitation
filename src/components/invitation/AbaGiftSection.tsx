'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Download, ExternalLink } from 'lucide-react';

interface AbaGiftSectionProps {
  locale?: string;
  accountName?: string;
  khrAccount?: string;
  usdAccount?: string;
  image?: string;
  deeplink?: string;
}

export default function AbaGiftSection({
  locale = 'km',
  accountName = 'LYDA SAM',
  khrAccount = '019 809 376',
  usdAccount = '019 809 380',
  deeplink = 'https://pay.ababank.com/oRF8/bvwe4bmz',
}: AbaGiftSectionProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<'usd' | 'khr'>('usd');
  const [downloading, setDownloading] = useState(false);

  const isKm = locale === 'km';
  const activeAccount = selectedCurrency === 'usd' ? usdAccount : khrAccount;

  const handleDownloadQr = () => {
    setDownloading(true);
    const link = document.createElement('a');
    link.href = '/qr/aba-khqr.jpeg';
    link.download = `ABA_KHQR_${accountName.replace(/\s+/g, '_')}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloading(false), 1500);
  };

  return (
    <section className="py-12 px-4 max-w-4xl mx-auto" id="wedding-gift">
      {/* Section Header — matching PhotoGallery title style */}
      <div className="text-center mb-8">
        <span className="text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'ចំណងដៃអាពាហ៍ពិពាហ៍' : 'WEDDING GIFT'}
        </span>
        <h2
          className={`text-2xl sm:text-3xl text-stone-800 mt-1 ${
            isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'
          }`}
        >
          {isKm ? 'ចំណងដៃ' : 'Blessings & Digital Gift'}
        </h2>
        <div className="w-16 h-0.5 bg-[#d4af37] mx-auto mt-3" />
        <p className="text-xs sm:text-sm text-stone-500 font-khmer mt-2 max-w-md mx-auto">
          {isKm
            ? 'វត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោកអ្នក គឺជាកាដូដ៏មានតម្លៃបំផុតសម្រាប់យើងខ្ញុំ'
            : 'Your cherished presence is the greatest gift of all'}
        </p>
      </div>

      {/* Ticket-Style Minimalist KHQR Card (matching reference) */}
      <div className="max-w-md mx-auto rounded-3xl bg-white/95 border border-stone-200/80 shadow-[0_14px_40px_rgba(77,52,47,0.08)] overflow-hidden">
        {/* Top Official ABA KHQR Display Area */}
        <div className="px-6 pt-7 pb-6 sm:px-8 sm:pt-8 sm:pb-7 flex justify-center">
          <a
            href={deeplink || '#wedding-gift'}
            target={deeplink ? '_blank' : undefined}
            rel={deeplink ? 'noopener noreferrer' : undefined}
            aria-label={isKm ? 'បើក ABA Mobile ដើម្បីផ្ទេរចំណងដៃ' : 'Open ABA Mobile'}
            className="block w-full max-w-[256px] sm:max-w-[276px] aspect-square rounded-2xl bg-white p-3 sm:p-4 border border-stone-100 shadow-[0_6px_24px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] transition-shadow relative overflow-hidden"
          >
            <Image
              src="/qr/aba-khqr-square.png"
              alt={`Official ABA KHQR Code for ${accountName}`}
              fill
              sizes="(max-width: 640px) 256px, 276px"
              className="object-contain p-2.5 sm:p-3"
              unoptimized
            />
          </a>
        </div>

        {/* Perforated Ticket Divider with Side Notches */}
        <div className="relative flex items-center" aria-hidden="true">
          <span className="w-4 h-7 rounded-r-full bg-[#fcf9f2] border-y border-r border-stone-200/80 -ml-px shrink-0" />
          <div className="flex-1 border-t border-dashed border-stone-200 mx-2" />
          <span className="w-4 h-7 rounded-l-full bg-[#fcf9f2] border-y border-l border-stone-200/80 -mr-px shrink-0" />
        </div>

        {/* Bottom Recipient Details & 2 Action Buttons */}
        <div className="px-6 pt-4 pb-6 sm:px-8 sm:pb-7 text-left">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-khmer text-stone-400">
                {isKm ? 'អ្នកទទួល' : 'Recipient'}
              </p>
              <h3 className="text-base sm:text-lg font-bold text-stone-900 font-sans tracking-tight mt-0.5">
                {accountName}
              </h3>
            </div>

            {/* Compact Currency Switcher (USD / KHR) */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-stone-100 border border-stone-200/80 text-[11px] font-semibold"
              role="group"
              aria-label="Account currency"
            >
              <button
                type="button"
                onClick={() => setSelectedCurrency('usd')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  selectedCurrency === 'usd'
                    ? 'bg-white text-stone-900 shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => setSelectedCurrency('khr')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  selectedCurrency === 'khr'
                    ? 'bg-white text-stone-900 shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                KHR
              </button>
            </div>
          </div>

          {/* ABA Bank Signature Badge + Account Number */}
          <div className="mt-2.5 flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#1f2f3f] text-white select-none">
              <span className="font-sans font-extrabold tracking-wider text-xs leading-none">
                ABA
                <span className="text-[#e1251b] font-black">&apos;</span>
              </span>
              <span className="w-px h-3.5 bg-white/30" aria-hidden="true" />
              <span className="text-[7px] leading-[1.15] uppercase tracking-wider text-white/85 font-sans">
                National Bank
                <br />
                of Canada Group
              </span>
            </div>

            <div className="text-xs text-stone-500 font-sans">
              <span className="font-medium text-stone-400">ABA • </span>
              <span className="font-mono font-semibold text-stone-700">{activeAccount}</span>
            </div>
          </div>

          {/* Two Clean Side-by-Side Outlined Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <button
              type="button"
              onClick={handleDownloadQr}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-stone-300/90 hover:border-stone-500 hover:bg-stone-50 text-xs sm:text-sm font-khmer font-medium text-stone-800 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Download className="w-4 h-4 text-stone-600 shrink-0" />
              <span>
                {downloading
                  ? isKm
                    ? 'កំពុងរក្សាទុក...'
                    : 'Saving...'
                  : isKm
                    ? 'រក្សាទុក QR'
                    : 'Save QR'}
              </span>
            </button>

            <a
              href={deeplink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#1f2f3f] hover:bg-[#162330] border border-[#1f2f3f] text-xs sm:text-sm font-khmer font-medium text-white transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>{isKm ? 'បើក ABA App' : 'Open ABA App'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-white/85 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
