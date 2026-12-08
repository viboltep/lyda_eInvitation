'use client';

import React, { useEffect, useState } from 'react';
import { X, Download, Copy, Check, Loader2, ExternalLink } from 'lucide-react';
import {
  renderInvitationCardDataUrl,
  type InvitationCardWeddingInfo,
} from '@/lib/invitationCardCanvas';

interface QRCodeModalProps {
  guestName: string;
  guestNameEn?: string | null;
  url: string;
  wedding?: InvitationCardWeddingInfo | null;
  onClose: () => void;
}

export default function QRCodeModal({
  guestName,
  guestNameEn,
  url,
  wedding,
  onClose,
}: QRCodeModalProps) {
  const renderKey = `${guestName}|${guestNameEn || ''}|${url}`;
  const [renderedCard, setRenderedCard] = useState<{ key: string; dataUrl: string }>({
    key: '',
    dataUrl: '',
  });
  const [copied, setCopied] = useState(false);

  const rendering = renderedCard.key !== renderKey;
  const cardDataUrl = renderedCard.key === renderKey ? renderedCard.dataUrl : '';

  const trimmedKm = guestName.trim();
  const trimmedEn = guestNameEn?.trim() || '';
  const hasDistinctEn =
    Boolean(trimmedEn) && trimmedEn.toLowerCase() !== trimmedKm.toLowerCase();
  const primaryHasKhmer = /[\u1780-\u17FF]/.test(trimmedKm);

  useEffect(() => {
    let active = true;

    renderInvitationCardDataUrl({
      guestNameKm: guestName,
      guestNameEn,
      invitationUrl: url,
      wedding,
    })
      .then((dataUrl) => {
        if (active) {
          setRenderedCard({ key: renderKey, dataUrl });
        }
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setRenderedCard({ key: renderKey, dataUrl: '' });
        }
      });

    return () => {
      active = false;
    };
  }, [guestName, guestNameEn, url, wedding, renderKey]);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!cardDataUrl) return;
    const safeName = (trimmedEn || trimmedKm)
      .replace(/[^\p{L}\p{N}_-]+/gu, '-')
      .replace(/^-+|-+$/g, '');
    const a = document.createElement('a');
    a.href = cardDataUrl;
    a.download = `invitation-card-${safeName || 'guest'}.png`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Invitation Card for ${trimmedKm}`}
    >
      {/* Ticket-Style Minimalist Card matching AbaGiftSection reference */}
      <div className="max-w-md w-full rounded-3xl bg-white border border-stone-200/80 shadow-[0_14px_40px_rgba(77,52,47,0.18)] overflow-hidden relative my-auto animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 z-10 p-2 rounded-full bg-white/90 hover:bg-stone-100 text-stone-400 hover:text-stone-700 border border-stone-200/70 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Invitation Card Preview Area */}
        <div className="px-5 pt-6 pb-5 sm:px-7 sm:pt-7 sm:pb-6 bg-[#fcf9f2]/70 flex flex-col items-center">
          <span className="text-[11px] font-semibold tracking-widest text-[#b89726] uppercase mb-3">
            INVITATION CARD &amp; QR
          </span>

          <div className="w-full max-w-[300px] sm:max-w-[320px] rounded-2xl bg-white p-2 border border-stone-200/70 shadow-[0_6px_24px_rgba(0,0,0,0.06)] flex items-center justify-center">
            {rendering || !cardDataUrl ? (
              <div className="w-full aspect-[1080/1400] max-h-[54vh] flex flex-col items-center justify-center gap-2 text-stone-400 text-xs font-khmer">
                <Loader2 className="w-6 h-6 animate-spin text-[#b89726]" />
                <span>កំពុងរៀបចំសំបុត្រអញ្ជើញ...</span>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cardDataUrl}
                alt={`Wedding invitation card for ${trimmedKm}`}
                className="w-full max-h-[54vh] object-contain rounded-xl"
              />
            )}
          </div>
        </div>

        {/* Perforated Ticket Divider with Side Notches */}
        <div className="relative flex items-center bg-white" aria-hidden="true">
          <span className="w-4 h-7 rounded-r-full bg-black/55 border-y border-r border-stone-200/80 -ml-px shrink-0" />
          <div className="flex-1 border-t border-dashed border-stone-200 mx-2" />
          <span className="w-4 h-7 rounded-l-full bg-black/55 border-y border-l border-stone-200/80 -mr-px shrink-0" />
        </div>

        {/* Bottom Guest Details & Action Buttons (matching AbaGiftSection) */}
        <div className="px-6 pt-3.5 pb-6 sm:px-7 sm:pb-7 text-left bg-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-khmer text-stone-400">ភ្ញៀវកិត្តិយស • Honored Guest</p>
              <h3
                className={`text-base sm:text-lg font-bold text-stone-900 mt-0.5 truncate ${
                  primaryHasKhmer ? 'font-khmer' : 'font-serif-luxury'
                }`}
              >
                {trimmedKm}
              </h3>
              {hasDistinctEn && (
                <p className="text-xs text-stone-500 font-sans truncate">{trimmedEn}</p>
              )}
            </div>

            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200/80 border border-stone-200/80 text-[11px] font-khmer font-semibold text-stone-700 transition-colors"
              title="Open Invitation"
            >
              <span>បើក</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Two Clean Side-by-Side Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-stone-300/90 hover:border-stone-500 hover:bg-stone-50 text-xs sm:text-sm font-khmer font-medium text-stone-800 transition-all cursor-pointer active:scale-[0.98]"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-stone-600 shrink-0" />
              )}
              <span>{copied ? 'បានចម្លង!' : 'ចម្លង Link'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={rendering || !cardDataUrl}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#8c1d40] hover:bg-[#731734] border border-[#8c1d40] text-xs sm:text-sm font-khmer font-medium text-white transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-white/90 shrink-0" />
              <span>រក្សាទុក QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
