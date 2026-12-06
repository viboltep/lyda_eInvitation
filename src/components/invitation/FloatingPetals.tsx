'use client';

import React, { useSyncExternalStore } from 'react';
import {
  RomduolBlossom,
  RomduolWithLeaves,
  RomduolLeafSprig,
} from './RomduolVectors';

type DropVariant = 'blossom' | 'with-leaves' | 'sprig';

interface FallingFlower {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  variant: DropVariant;
}

const VARIANTS: DropVariant[] = [
  'blossom',
  'with-leaves',
  'blossom',
  'sprig',
  'blossom',
  'with-leaves',
];

const FALLING_ROMDUOL: FallingFlower[] = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: ((i * 37 + 9) % 94) + 3,
  size: ((i * 7) % 15) + 18, // 18px - 32px delicate scale
  duration: ((i * 5) % 9) + 16, // 16s - 24s slow dreamy fall
  delay: (i * 2.4) % 16,
  opacity: 0.22 + (i % 4) * 0.05, // 0.22 - 0.37 soft translucent veil
  variant: VARIANTS[i % VARIANTS.length],
}));

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerReducedMotionSnapshot() {
  return true; // Do not render on SSR to prevent hydration mismatch
}

export default function FloatingPetals() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );

  if (prefersReducedMotion) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-20"
      aria-hidden="true"
    >
      {FALLING_ROMDUOL.map((item) => (
        <div
          key={item.id}
          className="animate-petal will-change-transform"
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.size}px`,
            animationDuration: `${item.duration}s`,
            animationDelay: `-${item.delay}s`,
          }}
        >
          <div
            className="w-full h-full"
            style={{
              opacity: item.opacity,
              filter: 'blur(0.6px) saturate(0.85) drop-shadow(0 2px 4px rgba(92, 68, 22, 0.08))',
            }}
          >
            {item.variant === 'blossom' && (
              <RomduolBlossom className="w-full h-full" />
            )}
            {item.variant === 'with-leaves' && (
              <RomduolWithLeaves className="w-full h-full" />
            )}
            {item.variant === 'sprig' && (
              <RomduolLeafSprig className="w-full h-full" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
