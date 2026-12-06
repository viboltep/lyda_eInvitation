'use client';

import React, { useEffect, useState } from 'react';
import { X, Download, Copy, Check, Loader2 } from 'lucide-react';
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
  const [cardDataUrl, setCardDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setRendering(true);

    renderInvitationCardDataUrl({
      guestNameKm: guestName,
      guestNameEn,
      invitationUrl: url,
      wedding,
    })
      .then((dataUrl) => {
        if (active) {
          setCardDataUrl(dataUrl);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (active) {
          setRendering(false);
        }
      });

    return () => {
      active = false;
    };
  }, [guestName, guestNameEn, url, wedding]);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!cardDataUrl) return;
    const safeName = (guestNameEn?.trim() || guestName)
      .replace(/[^\p{L}\p{N}_-]+/gu, '-')
      .replace(/^-+|-+$/g, '');
    const a = document.createElement('a');
    a.href = cardDataUrl;
    a.download = `invitation-card-${safeName || 'guest'}.png`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Invitation Card for ${guestName}`}
    >
      <div className="bg-white rounded-3xl p-4 sm:p-6 max-w-md w-full shadow-2xl border border-stone-200 text-center relative my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <span className="text-[11px] font-semibold tracking-widest text-[#b89726] uppercase">
          INVITATION CARD &amp; QR
        </span>
        <h3 className="text-base sm:text-lg font-bold font-khmer text-stone-900 mt-0.5 truncate px-8">
          {guestName}
        </h3>

        {/* Invitation Card Preview */}
        <div className="my-4 rounded-2xl bg-[#fcf9f2] border border-amber-200/80 p-2 shadow-inner flex items-center justify-center">
          {rendering || !cardDataUrl ? (
            <div className="w-full aspect-[1080/1520] max-h-[60vh] flex flex-col items-center justify-center gap-2 text-stone-400 text-xs font-khmer">
              <Loader2 className="w-6 h-6 animate-spin text-[#b89726]" />
              <span>កំពុងរៀបចំសំបុត្រអញ្ជើញ...</span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cardDataUrl}
              alt={`Wedding invitation card for ${guestName}`}
              className="w-full max-h-[62vh] object-contain rounded-xl shadow-sm"
            />
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={rendering || !cardDataUrl}
            className="flex-1 py-2.5 px-3 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>ទាញយកសំបុត្រ (PNG)</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="py-2.5 px-3.5 rounded-xl text-xs font-khmer font-medium border border-stone-200 hover:border-[#d4af37] text-stone-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>ចម្លង Link</span>
          </button>
        </div>
      </div>
    </div>
  );
}
