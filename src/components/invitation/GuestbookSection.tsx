'use client';

import React, { useRef, useState } from 'react';
import { MessageSquareHeart, Send, Heart } from 'lucide-react';

interface WishItem {
  id: string;
  guestName: string;
  message: string;
  relationship?: string | null;
  createdAt: string | Date;
}

interface GuestbookSectionProps {
  weddingSlug: string;
  initialWishes: WishItem[];
  locale?: string;
}

export default function GuestbookSection({
  weddingSlug,
  initialWishes = [],
  locale = 'km',
}: GuestbookSectionProps) {
  const [wishes, setWishes] = useState<WishItem[]>(initialWishes);
  const [guestName, setGuestName] = useState('');
  const [relationship, setRelationship] = useState('Friend');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const isKm = locale === 'km';

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const isNearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 12;
    setAtBottom(isNearBottom);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !message.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/public/weddings/${weddingSlug}/guestbook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          relationship,
          message,
        }),
      });

      const data = await res.json();
      if (res.ok && data.wish) {
        setWishes([data.wish, ...wishes]);
        setMessage('');
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 px-4 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'សៀវភៅកត់ត្រា' : 'GUESTBOOK'}
        </span>
        <h2 className={`text-2xl sm:text-3xl text-stone-800 mt-1 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
          {isKm ? 'សៀវភៅពាក្យជូនពរ' : 'Wedding Wishes Board'}
        </h2>
        <div className="w-16 h-0.5 bg-[#d4af37] mx-auto mt-3"></div>
      </div>

      {/* Form */}
      <div className="bg-white/90 rounded-2xl p-5 sm:p-6 gold-border shadow-md mb-8">
        <h3 className="text-base font-bold font-khmer text-stone-800 mb-3 flex items-center gap-2">
          <MessageSquareHeart className="w-5 h-5 text-[#8c1d40]" />
          <span>{isKm ? 'សរសេរពាក្យជូនពរ' : 'Leave a Blessing'}</span>
        </h3>

        {success && (
          <p className="text-xs text-emerald-600 font-khmer mb-3 font-semibold">
            {isKm ? 'ពាក្យជូនពររបស់អ្នកត្រូវបានបង្ហោះដោយជោគជ័យ!' : 'Your blessing has been posted!'}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder={isKm ? 'ឈ្មោះរបស់អ្នក...' : 'Your Name...'}
              className="px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer focus:border-[#d4af37] outline-none"
            />
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer focus:border-[#d4af37] outline-none bg-white"
            >
              <option value="Family">{isKm ? 'គ្រួសារ / សាច់ញាតិ' : 'Family / Relative'}</option>
              <option value="Friend">{isKm ? 'មិត្តភក្តិ' : 'Friend'}</option>
              <option value="Colleague">{isKm ? 'សហការី' : 'Colleague'}</option>
              <option value="VIP">{isKm ? 'ភ្ញៀវកិត្តិយស' : 'VIP Guest'}</option>
            </select>
          </div>

          <textarea
            required
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={isKm ? 'សរសេរពាក្យជូនពរនៅទីនេះ...' : 'Write your congratulations and love...'}
            className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer focus:border-[#d4af37] outline-none resize-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2 rounded-xl text-xs sm:text-sm font-khmer font-bold text-stone-900 bg-gradient-to-r from-[#ffd700] to-[#d4af37] hover:from-[#ffe043] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? (isKm ? 'កំពុងផ្ញើ...' : 'Sending...') : (isKm ? 'បង្ហោះពាក្យជូនពរ' : 'Post Wish')}</span>
          </button>
        </form>
      </div>

      {/* Scrollable Wishes List (~3 messages visible height) with Soft Bottom Blur Fade */}
      {wishes.length > 0 && (
        <div className="relative">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="no-scrollbar space-y-3.5 max-h-[348px] overflow-y-auto overscroll-contain pb-10 scroll-smooth"
          >
            {wishes.map((w) => (
              <div
                key={w.id}
                className="p-4 rounded-xl bg-white/85 gold-border shadow-xs hover:shadow-sm transition-all text-left"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-bold font-khmer text-stone-800 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                    {w.guestName}
                  </span>
                  {w.relationship && (
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-medium">
                      {w.relationship}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-khmer text-stone-600 leading-relaxed">
                  {w.message}
                </p>
              </div>
            ))}
          </div>

          {/* Feathered Bottom Blur & Champagne Fade Overlay */}
          {wishes.length > 3 && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 transition-opacity duration-300 ${
                atBottom ? 'opacity-0' : 'opacity-100'
              }`}
              style={{
                background:
                  'linear-gradient(to top, #fcf9f2 12%, rgba(252, 249, 242, 0.84) 52%, rgba(252, 249, 242, 0) 100%)',
                backdropFilter: 'blur(2.5px)',
                WebkitBackdropFilter: 'blur(2.5px)',
                maskImage: 'linear-gradient(to top, black 35%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to top, black 35%, transparent 100%)',
              }}
            />
          )}
        </div>
      )}
    </section>
  );
}
