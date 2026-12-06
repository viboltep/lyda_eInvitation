'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/lib/media';
import { X, ChevronLeft, ChevronRight, ZoomIn, ChevronDown, ChevronUp } from 'lucide-react';

interface MediaItem {
  id?: string;
  url: string;
  altTextKm?: string | null;
  altTextEn?: string | null;
}

interface PhotoGalleryProps {
  photos: MediaItem[];
  locale?: string;
}

export default function PhotoGallery({ photos, locale = 'km' }: PhotoGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [dynamicOrientations, setDynamicOrientations] = useState<Record<string, 'landscape' | 'portrait'>>({});

  const isKm = locale === 'km';

  // Guarantee strictly unique photos by URL
  const uniquePhotos = useMemo(() => {
    if (!photos || photos.length === 0) return [];
    const seen = new Set<string>();
    return photos.filter((p) => {
      if (!p.url || seen.has(p.url)) return false;
      seen.add(p.url);
      return true;
    });
  }, [photos]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (selectedIndex !== null) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedIndex]);

  if (uniquePhotos.length === 0) return null;

  // Determine whether each photo is intrinsically landscape or portrait
  const isLandscapePhoto = (url: string): boolean => {
    if (dynamicOrientations[url]) {
      return dynamicOrientations[url] === 'landscape';
    }
    // Known landscape image assets in the collection (ratio 1.50)
    return url.includes('IMG_3388') || url.includes('IMG_3694');
  };

  // Compute container aspect ratio strictly based on each photo's true orientation
  const getPhotoAspect = (url: string, col: 'left' | 'right', idxInCol: number): string => {
    const isLandscape = isLandscapePhoto(url);
    if (isLandscape) {
      // Natural horizontal landscape ratio (16:10 / 3:2)
      return 'aspect-[16/10]';
    }

    // For vertical portrait photos, provide tailored heights matching the reference rhythm
    if (col === 'right' && idxInCol % 3 === 1) {
      return 'aspect-[3/5]'; // Tall elegant bridal portrait
    }
    if (col === 'left' && idxInCol % 3 === 2) {
      return 'aspect-[4/5]'; // Medium portrait
    }
    return 'aspect-[3/4]'; // Standard tall portrait
  };

  // Initial view shows 6 curated photos matching the reference layout, expandable to all photos
  const displayedPhotos = isExpanded ? uniquePhotos : uniquePhotos.slice(0, 6);

  // Split into left and right columns
  const leftColumn = displayedPhotos
    .map((photo, idx) => ({ photo, originalIndex: idx }))
    .filter((_, idx) => idx % 2 === 0);

  const rightColumn = displayedPhotos
    .map((photo, idx) => ({ photo, originalIndex: idx }))
    .filter((_, idx) => idx % 2 !== 0);

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
  };

  const closeLightbox = () => {
    setSelectedIndex(null);
  };

  const showPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex - 1 + uniquePhotos.length) % uniquePhotos.length);
  };

  const showNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex + 1) % uniquePhotos.length);
  };

  return (
    <section className="py-12 px-4 max-w-4xl mx-auto" id="gallery">
      {/* Section Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'អនុស្សាវរីយ៍' : 'GALLERY'}
        </span>
        <h2 className={`text-2xl sm:text-3xl text-stone-800 mt-1 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
          {isKm ? 'កម្រងរូបភាពអនុស្សាវរីយ៍' : 'Our Pre-Wedding Moments'}
        </h2>
        <div className="w-16 h-0.5 bg-[#d4af37] mx-auto mt-3"></div>
        <p className="text-xs sm:text-sm text-stone-500 font-khmer mt-2 max-w-md mx-auto">
          {isKm
            ? 'រចនាប្លង់ស្របតាមទម្រង់រូបថតបញ្ឈរ និងផ្ដេកជាក់ស្តែង (ចុចលើរូបដើម្បីពង្រីក)'
            : 'Artfully composed based on each photo’s natural portrait and landscape orientation'}
        </p>
      </div>

      {/* Editorial Interlocking Mosaic Grid strictly based on each photo's orientation */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:gap-6 max-w-3xl mx-auto">
        {/* Left Column */}
        <div className="flex flex-col gap-3.5 sm:gap-5 md:gap-6">
          {leftColumn.map(({ photo, originalIndex }, idxInCol) => {
            const aspectClass = getPhotoAspect(photo.url, 'left', idxInCol);
            const isLandscape = isLandscapePhoto(photo.url);

            return (
              <div
                key={photo.id || photo.url || originalIndex}
                onClick={() => openLightbox(originalIndex)}
                className={`group relative ${aspectClass} overflow-hidden rounded-2xl sm:rounded-3xl bg-stone-100 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-500 cursor-pointer`}
              >
                <Image
                  src={resolveMediaUrl(photo.url)}
                  alt={isKm ? photo.altTextKm || 'រូបថតមង្គលការ' : photo.altTextEn || 'Wedding Photo'}
                  fill
                  sizes="(max-width: 640px) 50vw, 420px"
                  className="object-cover group-hover:scale-105 transition-all duration-700 ease-out"
                  loading="lazy"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth && img.naturalHeight) {
                      const detected = img.naturalWidth > img.naturalHeight ? 'landscape' : 'portrait';
                      setDynamicOrientations((prev) => ({ ...prev, [photo.url]: detected }));
                    }
                  }}
                />
                {/* Orientation Badge & Zoom Overlay */}
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 backdrop-blur-[1px]">
                  <div className="p-3 rounded-full bg-white/90 text-stone-900 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <ZoomIn className="w-5 h-5 text-stone-900" />
                  </div>
                  <span className="text-[11px] font-semibold text-white/90 bg-black/40 px-2.5 py-0.5 rounded-full font-khmer">
                    {isLandscape ? (isKm ? 'រូបថតផ្ដេក' : 'Landscape') : (isKm ? 'រូបថតបញ្ឈរ' : 'Portrait')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-3.5 sm:gap-5 md:gap-6">
          {rightColumn.map(({ photo, originalIndex }, idxInCol) => {
            const aspectClass = getPhotoAspect(photo.url, 'right', idxInCol);
            const isLandscape = isLandscapePhoto(photo.url);

            return (
              <div
                key={photo.id || photo.url || originalIndex}
                onClick={() => openLightbox(originalIndex)}
                className={`group relative ${aspectClass} overflow-hidden rounded-2xl sm:rounded-3xl bg-stone-100 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-500 cursor-pointer`}
              >
                <Image
                  src={resolveMediaUrl(photo.url)}
                  alt={isKm ? photo.altTextKm || 'រូបថតមង្គលការ' : photo.altTextEn || 'Wedding Photo'}
                  fill
                  sizes="(max-width: 640px) 50vw, 420px"
                  className="object-cover group-hover:scale-105 transition-all duration-700 ease-out"
                  loading="lazy"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth && img.naturalHeight) {
                      const detected = img.naturalWidth > img.naturalHeight ? 'landscape' : 'portrait';
                      setDynamicOrientations((prev) => ({ ...prev, [photo.url]: detected }));
                    }
                  }}
                />
                {/* Orientation Badge & Zoom Overlay */}
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 backdrop-blur-[1px]">
                  <div className="p-3 rounded-full bg-white/90 text-stone-900 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <ZoomIn className="w-5 h-5 text-stone-900" />
                  </div>
                  <span className="text-[11px] font-semibold text-white/90 bg-black/40 px-2.5 py-0.5 rounded-full font-khmer">
                    {isLandscape ? (isKm ? 'រូបថតផ្ដេក' : 'Landscape') : (isKm ? 'រូបថតបញ្ឈរ' : 'Portrait')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expand / Collapse Button if more than 6 photos exist */}
      {uniquePhotos.length > 6 && (
        <div className="text-center mt-8 sm:mt-10">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-khmer font-bold text-[#8c1d40] bg-white border border-[#d4af37] shadow-sm hover:bg-[#8c1d40] hover:text-white transition-all duration-300 cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>{isKm ? 'បង្រួមរូបថត (Show Less)' : 'Show Less'}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>
                  {isKm
                    ? `មើលរូបថតទាំងអស់ (${uniquePhotos.length} សន្លឹក)`
                    : `View All ${uniquePhotos.length} Photos`}
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedIndex !== null && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300"
        >
          <button
            onClick={closeLightbox}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white transition-colors z-50 cursor-pointer"
            title="Close"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={showPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40 text-white transition-colors z-50 cursor-pointer"
            title="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={showNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40 text-white transition-colors z-50 cursor-pointer"
            title="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[85vh] w-full h-[80vh] flex flex-col items-center justify-center"
          >
            <div className="relative w-full h-full">
              <Image
                src={resolveMediaUrl(uniquePhotos[selectedIndex].url)}
                alt={isKm ? uniquePhotos[selectedIndex].altTextKm || 'រូបថត' : uniquePhotos[selectedIndex].altTextEn || 'Photo'}
                fill
                className="object-contain"
                priority
              />
            </div>

            <p className="mt-3 text-sm text-stone-300 font-khmer text-center px-4">
              {isKm
                ? uniquePhotos[selectedIndex].altTextKm || 'រូបថតគូស្នេហ៍ តារាឌួង & លីដា'
                : uniquePhotos[selectedIndex].altTextEn || 'Dara & Lyda Wedding Moments'}
              {' '}({selectedIndex + 1} / {uniquePhotos.length})
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
