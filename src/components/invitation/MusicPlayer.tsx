'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/media';

interface MusicPlayerProps {
  src?: string;
  title?: string;
  autoPlayTrigger?: boolean;
}

export default function MusicPlayer({
  src = '/music/In Your Arms Again - Miles Laroque.mp3',
  title = 'In Your Arms Again — Miles Laroque',
  autoPlayTrigger = false,
}: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (autoPlayTrigger && !hasInteracted) {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasInteracted(true);
        })
        .catch((err) => {
          console.log('Audio autoplay prevented by browser policy:', err);
        });
    }
  }, [autoPlayTrigger, hasInteracted]);

  useEffect(() => {
    const handleVideoPlay = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        audio.pause();
        setIsPlaying(false);
      }
    };
    window.addEventListener('wedding-video-play', handleVideoPlay);
    return () => window.removeEventListener('wedding-video-play', handleVideoPlay);
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
        setHasInteracted(true);
      }).catch(console.error);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={resolveMediaUrl(src)}
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <div
          onClick={togglePlay}
          className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full cursor-pointer transition-all duration-300 shadow-xl border ${
            isPlaying
              ? 'bg-[#d4af37] text-white border-[#b89726] shadow-[#d4af37]/30 scale-105'
              : 'bg-white/90 text-stone-700 border-stone-200 hover:border-[#d4af37]'
          }`}
          title={isPlaying ? 'Pause Music' : 'Play Music'}
        >
          <div className="relative flex items-center justify-center">
            <Music
              className={`w-4 h-4 ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '6s' }}
            />
            {isPlaying && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
            )}
          </div>

          <span className="text-xs font-medium tracking-wide hidden sm:inline max-w-[140px] truncate">
            {isPlaying ? title : 'Play Music'}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleMute();
            }}
            className="p-1 rounded-full hover:bg-black/10 transition-colors"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </>
  );
}
