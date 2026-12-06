'use client';

import React, { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/media';

interface LoveStoryVideoSectionProps {
  locale?: string;
  videoSrc?: string;
  fallbackSrc?: string;
  posterSrc?: string;
}

export default function LoveStoryVideoSection({
  locale = 'km',
  videoSrc = '/video/love-story.mp4',
  fallbackSrc = '/video/IMG_4036.MOV',
  posterSrc = '/images/wedding/IMG_3382.JPG',
}: LoveStoryVideoSectionProps) {
  const resolvedVideoSrc = resolveMediaUrl(videoSrc);
  const resolvedFallbackSrc = resolveMediaUrl(fallbackSrc);
  const resolvedPosterSrc = resolveMediaUrl(posterSrc);
  const isKm = locale === 'km';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const handlePlayClick = () => {
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    video.play().catch((err) => {
      console.error('Video playback error:', err);
    });
  };

  const handleVideoPlay = () => {
    setHasStarted(true);
    // Pause background wedding music while the love story film plays
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wedding-video-play'));
    }
  };

  return (
    <section className="py-12 px-4 max-w-4xl mx-auto" id="love-story-video">
      {/* Section Header matching PhotoGallery */}
      <div className="text-center mb-8">
        <span className="text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'រឿងរ៉ាវស្នេហា' : 'LOVE STORY'}
        </span>
        <h2 className="text-2xl sm:text-3xl text-stone-800 mt-1 font-serif-luxury font-bold">
          Stranger to Forever
        </h2>
        <div className="w-16 h-0.5 bg-[#d4af37] mx-auto mt-3"></div>
        <p className="text-xs sm:text-sm text-stone-500 font-serif-luxury italic mt-2 max-w-md mx-auto">
          Two Strangers, One Love, One Lifetime
        </p>
      </div>

      {/* Borderless Clean Video Player */}
      <div className="max-w-3xl mx-auto">
        <div className="relative aspect-video rounded-2xl sm:rounded-3xl overflow-hidden bg-stone-950 shadow-lg">
          <video
            ref={videoRef}
            controls={hasStarted}
            playsInline
            preload="metadata"
            poster={resolvedPosterSrc}
            onPlay={handleVideoPlay}
            className="w-full h-full object-cover bg-black block"
          >
            <source src={resolvedVideoSrc} type="video/mp4" />
            <source src={resolvedFallbackSrc} type="video/quicktime" />
            {isKm
              ? 'កម្មវិធីរុករករបស់អ្នកមិនគាំទ្រការចាក់វីដេអូនេះទេ។'
              : 'Your browser does not support HTML5 video playback.'}
          </video>

          {/* Clean Play Overlay before first play */}
          {!hasStarted && (
            <button
              type="button"
              onClick={handlePlayClick}
              aria-label="Play Love Story Video"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent flex flex-col items-center justify-center gap-3 group cursor-pointer transition-all"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#ffd700] via-[#d4af37] to-[#b89726] flex items-center justify-center shadow-[0_0_28px_rgba(212,175,55,0.5)] group-hover:scale-110 transition-transform duration-300">
                <Play className="w-7 h-7 sm:w-8 sm:h-8 text-stone-900 fill-stone-900 ml-1" />
              </div>
              <span className="text-xs sm:text-sm font-khmer font-semibold text-white/95 drop-shadow">
                {isKm ? 'ចុចដើម្បីទស្សនាវីដេអូ' : 'Watch Our Love Story'}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
