'use client';

import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';

interface BaseProps {
  label: string;
  desktopClassName?: string;
}

interface ButtonProps extends BaseProps {
  onClick: () => void;
  href?: never;
}

interface LinkProps extends BaseProps {
  href: string;
  onClick?: never;
}

type MobileFloatingAddButtonProps = ButtonProps | LinkProps;

const DEFAULT_DESKTOP_CLASSES =
  'hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] transition-colors shadow-xs cursor-pointer';

const MOBILE_FAB_CLASSES =
  'md:hidden fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#8c1d40] text-white shadow-lg shadow-[#8c1d40]/35 ring-2 ring-white/80 hover:bg-[#731734] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c1d40]';

export default function MobileFloatingAddButton({
  label,
  desktopClassName,
  onClick,
  href,
}: MobileFloatingAddButtonProps) {
  const desktopClasses = desktopClassName
    ? `hidden md:inline-flex ${desktopClassName}`
    : DEFAULT_DESKTOP_CLASSES;

  if (href) {
    return (
      <>
        <Link href={href} className={desktopClasses}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{label}</span>
        </Link>
        <Link
          href={href}
          aria-label={label}
          title={label}
          className={MOBILE_FAB_CLASSES}
        >
          <Plus className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
        </Link>
      </>
    );
  }

  return (
    <>
      <button type="button" onClick={onClick} className={desktopClasses}>
        <Plus className="w-4 h-4" aria-hidden="true" />
        <span>{label}</span>
      </button>
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className={MOBILE_FAB_CLASSES}
      >
        <Plus className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
      </button>
    </>
  );
}

