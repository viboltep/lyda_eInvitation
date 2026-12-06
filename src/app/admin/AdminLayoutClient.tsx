'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UploadCloud,
  CalendarDays,
  Image as ImageIcon,
  Settings,
  BarChart3,
  LogOut,
  X,
  ExternalLink,
  Heart,
  FileCheck,
  MessageSquareHeart,
  Gift,
  LayoutGrid,
} from 'lucide-react';
import type { SessionUser } from '@/lib/auth';

interface AdminLayoutClientProps {
  children: React.ReactNode;
  currentUser: SessionUser | null;
}

export default function AdminLayoutClient({ children, currentUser }: AdminLayoutClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage && !currentUser) {
      router.replace('/admin/login');
    }
  }, [isLoginPage, currentUser, router]);

  // If login page, render clean full screen without sidebar
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Block rendering admin UI if session is invalid/expired
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navItems = [
    { label: 'ផ្ទាំងគ្រប់គ្រង (Dashboard)', shortLabel: 'ផ្ទាំងដើម', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'បញ្ជីភ្ញៀវ (Guests)', shortLabel: 'ភ្ញៀវ', href: '/admin/guests', icon: Users },
    { label: 'នាំចូលភ្ញៀវ (Import CSV)', shortLabel: 'នាំចូល', href: '/admin/guests/import', icon: UploadCloud },
    { label: 'ការឆ្លើយតប (RSVP Manager)', shortLabel: 'RSVP', href: '/admin/rsvps', icon: FileCheck },
    { label: 'សៀវភៅពាក្យជូនពរ (Blessings)', shortLabel: 'ពាក្យជូនពរ', href: '/admin/guestbook', icon: MessageSquareHeart },
    { label: 'សៀវភៅចំណងដៃ (Gift & Money)', shortLabel: 'ចំណងដៃ', href: '/admin/gifts', icon: Gift },
    { label: 'កាលវិភាគពិធី (Ceremony Events)', shortLabel: 'កាលវិភាគ', href: '/admin/events', icon: CalendarDays },
    { label: 'កម្រងរូបភាព (Gallery)', shortLabel: 'រូបភាព', href: '/admin/gallery', icon: ImageIcon },
    { label: 'របាយការណ៍ (Reports & Analytics)', shortLabel: 'របាយការណ៍', href: '/admin/reports', icon: BarChart3 },
    { label: 'ការកំណត់ (Wedding Settings)', shortLabel: 'ការកំណត់', href: '/admin/settings', icon: Settings },
  ];

  const primaryBottomHrefs = [
    '/admin/dashboard',
    '/admin/guests',
    '/admin/gifts',
    '/admin/rsvps',
  ];

  const primaryBottomItems = primaryBottomHrefs
    .map((href) => navItems.find((item) => item.href === href))
    .filter((item): item is (typeof navItems)[number] => Boolean(item));

  const moreBottomItems = navItems.filter(
    (item) => !primaryBottomHrefs.includes(item.href)
  );

  const isMoreRouteActive = moreBottomItems.some((item) => pathname === item.href);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
    } catch {
      router.push('/admin/login');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col md:flex-row text-stone-900">
      {/* Mobile Compact Top Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white/95 backdrop-blur-md border-b border-stone-200 sticky top-0 z-40">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#d4af37]/15 text-[#b89726]">
            <Heart className="w-4 h-4 fill-[#d4af37]" />
          </div>
          <span className="font-bold text-sm font-khmer text-stone-900">
            Lyda Wedding
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <Link
            href="/km/w/dara-lyda-2026"
            target="_blank"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-khmer font-medium text-amber-900"
            title="មើលសំបុត្រសាធារណៈ"
          >
            <span>សំបុត្រ</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            aria-label="ចាកចេញ (Log Out)"
            title="ចាកចេញ (Log Out)"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex md:flex-col w-64 bg-white border-r border-stone-200 shrink-0 min-h-screen z-40">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#d4af37]/15 text-[#b89726]">
              <Heart className="w-5 h-5 fill-[#d4af37]" />
            </div>
            <div>
              <h2 className="font-bold text-sm leading-tight text-stone-900">
                Lyda Wedding
              </h2>
              <p className="text-[10px] text-stone-500 font-khmer">
                Admin Back Office
              </p>
            </div>
          </Link>
        </div>

        {/* View Public Invitation Link */}
        <div className="p-3 mx-3 my-2 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
          <Link
            href="/km/w/dara-lyda-2026"
            target="_blank"
            className="flex items-center justify-between font-khmer text-amber-900 font-medium hover:text-amber-700"
          >
            <span>មើលសំបុត្រសាធារណៈ</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1 flex-1" aria-label="Sidebar Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-khmer font-medium transition-all ${
                  active
                    ? 'bg-[#8c1d40] text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-stone-500'}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div className="p-3 border-t border-stone-100 mt-auto">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-khmer text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>ចាកចេញ (Log Out)</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 pb-36 sm:p-6 sm:pb-36 md:p-8 md:pb-8 overflow-y-auto max-w-7xl w-full">
        {children}
      </main>

      {/* Mobile "More" Bottom Sheet */}
      {moreSheetOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-stone-900/40 backdrop-blur-[1px]"
            onClick={() => setMoreSheetOpen(false)}
          />
          <div className="absolute bottom-[calc(4.25rem+env(safe-area-inset-bottom))] inset-x-3 bg-white rounded-2xl border border-stone-200 shadow-2xl p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <span className="text-xs font-khmer font-bold text-stone-700">
                មុខងារផ្សេងទៀត (More Menu)
              </span>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                className="p-1 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {moreBottomItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreSheetOpen(false)}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-center transition-colors ${
                      active
                        ? 'bg-[#8c1d40] text-white border-[#8c1d40] shadow-xs'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-[#8c1d40]'}`} />
                    <span className="text-[11px] font-khmer font-medium leading-tight">
                      {item.shortLabel}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {primaryBottomItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href && !moreSheetOpen;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreSheetOpen(false)}
                className={`relative flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  active ? 'text-[#8c1d40]' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {active && (
                  <span className="absolute top-0 left-3 right-3 h-0.5 rounded-full bg-[#8c1d40]" />
                )}
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                <span className={`text-[10px] font-khmer leading-none truncate max-w-full ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}

          {/* More Menu Button */}
          <button
            type="button"
            onClick={() => setMoreSheetOpen((prev) => !prev)}
            aria-expanded={moreSheetOpen}
            className={`relative flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
              moreSheetOpen || isMoreRouteActive
                ? 'text-[#8c1d40]'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            {(moreSheetOpen || isMoreRouteActive) && (
              <span className="absolute top-0 left-3 right-3 h-0.5 rounded-full bg-[#8c1d40]" />
            )}
            {moreSheetOpen ? (
              <X className="w-5 h-5 stroke-[2.4]" />
            ) : (
              <LayoutGrid
                className={`w-5 h-5 ${isMoreRouteActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
              />
            )}
            <span
              className={`text-[10px] font-khmer leading-none truncate max-w-full ${
                moreSheetOpen || isMoreRouteActive ? 'font-bold' : 'font-medium'
              }`}
            >
              ច្រើនទៀត
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
