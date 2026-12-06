'use client';

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, Gift, Smartphone, ExternalLink, Download } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/media';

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
  const [copiedKhr, setCopiedKhr] = useState(false);
  const [copiedUsd, setCopiedUsd] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>(() => resolveMediaUrl('/images/qr/generated_aba_qr.svg'));
  const [downloading, setDownloading] = useState(false);

  const isKm = locale === 'km';

  // Dynamically generate high-resolution vector QR code from deeplink
  useEffect(() => {
    if (!deeplink) return;

    QRCode.toDataURL(deeplink, {
      width: 600,
      margin: 2,
      color: {
        dark: '#004f71', // ABA signature ocean blue
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H', // 30% error correction allows center branding badge
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Error generating QR code:', err);
      });
  }, [deeplink]);

  const copyToClipboard = (text: string, type: 'khr' | 'usd') => {
    navigator.clipboard.writeText(text.replace(/\s+/g, ''));
    if (type === 'khr') {
      setCopiedKhr(true);
      setTimeout(() => setCopiedKhr(false), 2000);
    } else {
      setCopiedUsd(true);
      setTimeout(() => setCopiedUsd(false), 2000);
    }
  };

  const handleDownloadQr = () => {
    setDownloading(true);
    const link = document.createElement('a');
    link.href = qrDataUrl || resolveMediaUrl('/images/qr/generated_aba_qr.png');
    link.download = `ABA_KHQR_${accountName.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloading(false), 1500);
  };

  return (
    <section className="py-12 px-4 max-w-xl mx-auto" id="wedding-gift">
      <div className="bg-white/95 rounded-3xl p-6 sm:p-8 gold-border text-center shadow-lg relative backdrop-blur-sm">
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-[#d4af37]/15 text-[#b89726] mb-3">
          <Gift className="w-6 h-6" />
        </div>

        <span className="block text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'ចំណងដៃអាពាហ៍ពិពាហ៍' : 'WEDDING GIFT'}
        </span>
        <h2 className={`text-2xl sm:text-3xl text-stone-800 mt-1 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
          {isKm ? 'ចងដៃតាមរយៈ ABA KHQR' : 'Blessings & Digital Gift'}
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 font-khmer mt-2 max-w-md mx-auto leading-relaxed">
          {isKm
            ? 'ដើម្បីភាពងាយស្រួល លោកអ្នកអាចស្កេន KHQR ដែលបានបង្កើតផ្ទាល់ ឬចុចបើកកម្មវិធី ABA Mobile ផ្ទេរប្រាក់ចំណងដៃ'
            : 'For your ease and convenience, scan our official generated KHQR or open ABA Mobile app directly.'}
        </p>

        {/* Pure Generated KHQR Payment Card (Zero Photo Dependency) */}
        <div className="my-6 max-w-[280px] sm:max-w-[300px] mx-auto rounded-3xl bg-white shadow-xl border-2 border-stone-200/90 overflow-hidden text-center transition-all hover:shadow-2xl">
          {/* Authentic KHQR Top Header Bar */}
          <div className="bg-[#e51937] py-2.5 px-4 flex items-center justify-between text-white shadow-xs">
            <span className="font-bold tracking-wider text-base font-sans select-none">KHQR</span>
            <span className="text-[10px] uppercase tracking-widest font-semibold bg-white/20 px-2 py-0.5 rounded-full font-sans select-none">
              ABA PAY
            </span>
          </div>

          {/* Beneficiary Header */}
          <div className="pt-3.5 pb-1 px-4">
            <p className="text-[11px] text-stone-400 font-khmer font-medium">
              {isKm ? 'ឈ្មោះគណនីទទួល' : 'Beneficiary'}
            </p>
            <h3 className="text-base sm:text-lg font-bold text-stone-900 tracking-wide font-sans mt-0.5">
              {accountName}
            </h3>
          </div>

          {/* Generated Vector QR Code Canvas / Image */}
          <div className="relative p-3 flex items-center justify-center">
            <div className="relative w-56 h-56 sm:w-60 sm:h-60 bg-white rounded-2xl flex items-center justify-center p-2.5 border border-stone-100 shadow-inner">
              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`Generated ABA KHQR Code for ${accountName}`}
                  className="w-full h-full object-contain"
                />
              )}
              {/* Central Branded ABA Emblem */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white p-1 shadow-md border border-stone-200 flex items-center justify-center pointer-events-none">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#004f71] to-[#00749e] flex items-center justify-center text-white text-[11px] font-bold font-sans tracking-tight">
                  ABA
                </div>
              </div>
            </div>
          </div>

          {/* Scannable by all Cambodian banking apps notice */}
          <div className="pb-3.5 pt-0.5 px-4 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 text-[11px] text-[#004f71] font-semibold font-khmer bg-[#004f71]/5 px-3 py-1 rounded-full">
              <span>{isKm ? 'ស្កេនបានជាមួយគ្រប់ធនាគារ (Bakong / KHQR)' : 'Scan with Bakong & All Banking Apps'}</span>
            </div>
          </div>
        </div>

        {/* 1-Tap ABA Mobile Deeplink Button */}
        {deeplink && (
          <div className="mb-6 max-w-sm mx-auto space-y-2">
            <a
              href={deeplink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#004f71] via-[#006085] to-[#00749e] hover:from-[#003d57] hover:to-[#005f82] text-white font-khmer font-bold text-sm shadow-md hover:shadow-xl transition-all duration-300 group cursor-pointer border border-[#00bcd4]/30"
            >
              <Smartphone className="w-5 h-5 text-[#00bcd4] group-hover:scale-110 transition-transform" />
              <span>{isKm ? 'ទូទាត់តាមរយៈ ABA Mobile App' : 'Pay with ABA Mobile App'}</span>
              <ExternalLink className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
            </a>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-khmer font-semibold text-stone-600 hover:text-[#004f71] hover:bg-stone-100 transition-colors cursor-pointer"
                title="Download QR"
              >
                <Download className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{downloading ? (isKm ? 'កំពុងទាញយក...' : 'Downloading...') : (isKm ? 'ទាញយក QR Code ទុក' : 'Save QR Code')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Account Details with 1-Click Copy */}
        <div className="space-y-3 max-w-sm mx-auto text-left">
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-stone-500 font-medium">KHR Account (ប្រាក់រៀល)</p>
              <p className="text-sm font-bold font-mono text-stone-800">{khrAccount}</p>
              <p className="text-[10px] text-stone-400">{accountName}</p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(khrAccount, 'khr')}
              className="p-2 rounded-lg bg-white border border-stone-200 hover:border-[#d4af37] text-stone-700 transition-colors cursor-pointer"
              title="Copy KHR Account"
            >
              {copiedKhr ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-stone-500 font-medium">USD Account (ប្រាក់ដុល្លារ)</p>
              <p className="text-sm font-bold font-mono text-stone-800">{usdAccount}</p>
              <p className="text-[10px] text-stone-400">{accountName}</p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(usdAccount, 'usd')}
              className="p-2 rounded-lg bg-white border border-stone-200 hover:border-[#d4af37] text-stone-700 transition-colors cursor-pointer"
              title="Copy USD Account"
            >
              {copiedUsd ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <p className="text-xs text-stone-400 font-khmer mt-5 italic">
          {isKm
            ? 'វត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោកអ្នក គឺជាកាដូដ៏មានតម្លៃបំផុតសម្រាប់យើងខ្ញុំ!'
            : 'Your cherished presence is the greatest gift of all!'}
        </p>
      </div>
    </section>
  );
}
