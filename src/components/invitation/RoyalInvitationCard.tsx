'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Heart, Eye, X, BookOpen, Crown } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';

interface VenueSummary {
  nameKm?: string;
  nameEn?: string;
  addressKm?: string;
  addressEn?: string;
}

interface RoyalInvitationCardProps {
  groomName: string;
  brideName: string;
  groomNameEn?: string;
  brideNameEn?: string;
  groomParents?: string | null;
  brideParents?: string | null;
  groomParentsEn?: string | null;
  brideParentsEn?: string | null;
  guestName?: string;
  locale?: string;
  weddingDateFormatted?: string;
  weddingDateFormattedEn?: string;
  venue?: VenueSummary;
}

// Ornate Cambodian Kbach Corner Ornament
function CornerKbach({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-12 h-12 sm:w-16 sm:h-16 text-[#d4af37] pointer-events-none absolute ${className}`}
      fill="currentColor"
    >
      <path
        d="M0,0 L60,0 C55,15 45,25 35,30 C50,35 60,45 65,60 C70,45 80,35 95,30 C85,25 75,15 70,0 L100,0 C100,35 80,65 65,75 C60,90 40,100 0,100 L0,70 C15,70 25,60 30,50 C20,45 10,35 0,30 Z"
        opacity="0.85"
      />
      <circle cx="20" cy="20" r="5" fill="#b89726" />
      <path
        d="M10,10 L30,10 C28,18 22,22 18,24 C24,26 28,30 30,38 C22,34 18,28 10,26 Z"
        opacity="0.9"
        fill="#b89726"
      />
    </svg>
  );
}

export default function RoyalInvitationCard({
  groomName,
  brideName,
  groomNameEn,
  brideNameEn,
  groomParents,
  brideParents,
  groomParentsEn,
  brideParentsEn,
  guestName,
  locale = 'km',
  weddingDateFormatted,
  weddingDateFormattedEn,
  venue,
}: RoyalInvitationCardProps) {
  const isKm = locale === 'km';
  const t = getDictionary(locale);
  const [tabOverride, setTabOverride] = useState<'km' | 'en' | null>(null);
  const activeTab: 'km' | 'en' = tabOverride ?? (locale === 'en' ? 'en' : 'km');
  const setActiveTab = (tab: 'km' | 'en') => setTabOverride(tab);
  const [isHardCopyOpen, setIsHardCopyOpen] = useState(false);

  const displayGroomParentsKm = groomParents || 'អ្នកស្រី ឌៀប បុទុម';
  const displayGroomParentsEn = groomParentsEn || 'Mrs. DIEP BOTOMM';
  const displayBrideParentsKm = brideParents || 'លោក សំ មុនី និងអ្នកស្រី អ៊ុក សុធី';
  const displayBrideParentsEn = brideParentsEn || 'Mr. SAM MONY & Mrs. OUK SOTHY';
  const displayGroomEn = (groomNameEn || 'PHOUNGBOPHA DARADOUANG').toUpperCase();
  const displayBrideEn = (brideNameEn || 'SAM LYDA').toUpperCase();
  const displayVenueKm = venue?.nameKm || 'ភោជនីយដ្ឋាន មហាមង្គល';
  const displayAddressKm = venue?.addressKm || 'ភូមិថ្មី ឃុំគោកធ្លកក្រោម ស្រុកជីក្រែង ខេត្តសៀមរាប';
  const displayVenueEn = venue?.nameEn || 'Mohamongkol Restaurant';
  const displayAddressEn = venue?.addressEn || 'Thmey Village, Kokthlokkrom Commune, Chikreng District, Siem Reap Province';

  return (
    <section className="py-12 px-4 max-w-4xl mx-auto" id="official-invitation-card">
      {/* Section Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'លិខិតអញ្ជើញអាពាហ៍ពិពាហ៍ផ្លូវការ' : 'OFFICIAL WEDDING INVITATION'}
        </span>
        <h2 className={`text-2xl sm:text-3xl text-stone-800 mt-1.5 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
          {isKm ? 'សិរីសួស្តីអាពាហ៍ពិពាហ៍' : 'Holy Matrimony & Wedding Celebration'}
        </h2>
        <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent mx-auto mt-3"></div>
        <p className="text-xs sm:text-sm text-stone-600 font-khmer mt-2 max-w-lg mx-auto leading-relaxed">
          {isKm
            ? 'រចនាឡើងយ៉ាងផ្ចិតផ្ចង់ស្របតាមទម្រង់លិខិតអញ្ជើញប្រពៃណីខ្មែរផ្លូវការ'
            : 'Faithfully crafted according to the official ceremonial Khmer royal invitation format'}
        </p>

        {/* View Switcher Tabs */}
        <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-[#f4ecd8]/60 border border-[#d4af37]/40 shadow-inner mt-4">
          <button
            onClick={() => setActiveTab('km')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold font-khmer transition-all ${
              activeTab === 'km'
                ? 'bg-[#8c1d40] text-white shadow-sm'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            🇰🇭 ភាសាខ្មែរ (Khmer)
          </button>
          <button
            onClick={() => setActiveTab('en')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold font-serif-luxury transition-all ${
              activeTab === 'en'
                ? 'bg-[#8c1d40] text-white shadow-sm'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            🇬🇧 English Invitation
          </button>
          <button
            onClick={() => setIsHardCopyOpen(true)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#8c1d40] hover:bg-[#8c1d40]/10 transition-colors flex items-center gap-1.5"
            title="មើលរូបថតសំបុត្រច្បាប់ដើម"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isKm ? 'ច្បាប់ដើម' : 'Original'}</span>
          </button>
        </div>
      </div>

      {/* Royal Parchment Card */}
      <div className="relative rounded-3xl bg-[#faf6ee] gold-border-double shadow-2xl p-6 sm:p-12 text-center overflow-hidden border border-[#d4af37]/60">
        {/* Four Traditional Khmer Corner Ornaments */}
        <CornerKbach className="top-2 left-2" />
        <CornerKbach className="top-2 right-2 rotate-90" />
        <CornerKbach className="bottom-2 left-2 -rotate-90" />
        <CornerKbach className="bottom-2 right-2 rotate-180" />

        {/* Subtle Watermark Angkorian Texture Background */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none bg-repeat bg-center"
          style={{
            backgroundImage: 'radial-gradient(circle at center, #d4af37 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* ===================== KHMER VERSION ===================== */}
        {activeTab === 'km' && (
          <div className="relative z-10 space-y-6 sm:space-y-8 animate-in fade-in duration-300">
            {/* Card Header */}
            <div>
              <div className="inline-flex items-center justify-center p-2 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/50 mb-3">
                <Crown className="w-5 h-5 text-[#b89726]" />
              </div>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl text-[#8c1d40] font-khmer-moul tracking-normal leading-normal">
                សិរីសួស្តីអាពាហ៍ពិពាហ៍
              </h3>
              <p className="font-serif-luxury italic text-xs sm:text-sm text-[#b89726] tracking-widest mt-0.5">
                The Wedding Invitation
              </p>
              <div className="flex items-center justify-center gap-3 mt-3 text-[#d4af37]">
                <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#d4af37]"></span>
                <Heart className="w-3.5 h-3.5 fill-[#d4af37]" />
                <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#d4af37]"></span>
              </div>
            </div>

            {/* Parents Lineage (Honored Parents Row) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto pt-2">
              {/* Groom's Side */}
              <div className="p-4 rounded-2xl bg-white/60 border border-[#d4af37]/30 shadow-xs">
                <p className="text-xs text-[#b89726] font-khmer font-bold tracking-wide">
                  មាតាខាងកូនប្រុស
                </p>
                <h4 className="text-base sm:text-lg text-stone-900 font-khmer-moul mt-1.5">
                  {displayGroomParentsKm}
                </h4>
                <p className="text-[11px] font-serif-luxury text-stone-500 tracking-wider mt-0.5">
                  {displayGroomParentsEn}
                </p>
              </div>

              {/* Bride's Side */}
              <div className="p-4 rounded-2xl bg-white/60 border border-[#d4af37]/30 shadow-xs">
                <p className="text-xs text-[#b89726] font-khmer font-bold tracking-wide">
                  មាតាបិតាខាងកូនស្រី
                </p>
                <h4 className="text-base sm:text-lg text-stone-900 font-khmer-moul mt-1.5">
                  {displayBrideParentsKm}
                </h4>
                <p className="text-[11px] font-serif-luxury text-stone-500 tracking-wider mt-0.5">
                  {displayBrideParentsEn}
                </p>
              </div>
            </div>

            {/* Redesigned Ceremonial Invitation & Guest Recognition Centerpiece */}
            <div className="my-6 max-w-2xl mx-auto space-y-3">
              <div className="inline-block">
                <span className="text-base sm:text-xl text-[#b89726] font-khmer-moul px-4 py-1 border-b-2 border-[#d4af37]/60">
                  សូមគោរពអញ្ជើញ
                </span>
              </div>

              {/* Guest Recognition: If personalized VIP or General Public */}
              {guestName ? (
                <div className="my-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#d4af37]/15 via-[#ffd700]/25 to-[#d4af37]/15 border-2 border-[#d4af37]/60 shadow-sm max-w-lg mx-auto">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <span className="text-xs font-bold text-[#8c1d40] font-khmer uppercase tracking-wider">
                      ភ្ញៀវកិត្តិយសដ៏ខ្ពង់ខ្ពស់
                    </span>
                  </div>
                  <h3
                    className={`text-stone-900 font-khmer-moul leading-snug break-words ${
                      guestName.trim().length > 32
                        ? 'text-sm sm:text-base lg:text-lg'
                        : guestName.trim().length > 20
                          ? 'text-base sm:text-xl lg:text-2xl'
                          : 'text-xl sm:text-2xl lg:text-3xl'
                    }`}
                  >
                    {guestName}
                  </h3>
                </div>
              ) : (
                <p className="text-xs sm:text-sm font-khmer font-medium text-stone-800 my-2 leading-relaxed max-w-xl mx-auto">
                  {t.honorificGreeting}
                </p>
              )}

              {/* Ceremonial Text */}
              <p className="text-xs sm:text-sm text-stone-700 font-khmer leading-loose max-w-xl mx-auto">
                អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គល ក្នុង
                <br />
                <span className="font-bold text-stone-900">ពិធីរៀបអាពាហ៍ពិពាហ៍ កូនប្រុស កូនស្រី របស់យើងខ្ញុំ</span>
              </p>
            </div>

            {/* Couple Names & Emblems */}
            <div className="py-4 border-y border-[#d4af37]/40 max-w-2xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 text-center">
                {/* Groom */}
                <div>
                  <span className="text-xs text-[#b89726] font-khmer font-semibold">
                    កូនប្រុសនាម
                  </span>
                  <h4 className="text-xl sm:text-2xl text-[#8c1d40] font-khmer-moul mt-1">
                    {groomName}
                  </h4>
                  <p className="text-[11px] font-serif-luxury text-stone-500 tracking-wider">
                    {displayGroomEn}
                  </p>
                </div>

                {/* Central Monogram Emblem */}
                <div className="flex flex-col items-center justify-center py-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#d4af37] via-[#ffd700] to-[#b89726] p-0.5 shadow-md flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-[#faf6ee] flex items-center justify-center">
                      <Heart className="w-5 h-5 text-[#8c1d40] fill-[#8c1d40]" />
                    </div>
                  </div>
                  <span className="text-[11px] font-serif-luxury text-[#b89726] tracking-widest mt-1">
                    DL • 2026
                  </span>
                </div>

                {/* Bride */}
                <div>
                  <span className="text-xs text-[#b89726] font-khmer font-semibold">
                    កូនស្រីនាម
                  </span>
                  <h4 className="text-xl sm:text-2xl text-[#8c1d40] font-khmer-moul mt-1">
                    {brideName}
                  </h4>
                  <p className="text-[11px] font-serif-luxury text-stone-500 tracking-wider">
                    {displayBrideEn}
                  </p>
                </div>
              </div>
            </div>

            {/* Date, Lunar Calendar & Venue in Authentic Khmer Phrasing */}
            <div className="text-stone-700 font-khmer text-xs sm:text-sm leading-loose max-w-xl mx-auto space-y-1">
              <p>
                ដែលប្រព្រឹត្តទៅនៅ{' '}
                <span className="font-bold text-stone-900">
                  {weddingDateFormatted || 'ថ្ងៃសៅរ៍ ទី២៦ ខែធ្នូ ឆ្នាំ២០២៦'}
                </span>
              </p>
              <p className="text-[#8c1d40] font-semibold">
                ត្រូវនឹងថ្ងៃ ២រោច ខែមិគសិរ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០
              </p>
              <p>
                វេលាម៉ោង <span className="font-bold text-stone-900">៥:០០ នាទីល្ងាច</span> នៅ{' '}
                <span className="font-bold text-[#8c1d40]">{displayVenueKm}</span>
              </p>
              <p className="text-xs text-stone-600">
                ស្ថិតនៅ {displayAddressKm}
              </p>
              <p className="pt-3 text-xs font-semibold text-[#b89726]">
                ដោយមេត្រីភាព ។ (សូមអរគុណ !)
              </p>
            </div>
          </div>
        )}

        {/* ===================== ENGLISH VERSION ===================== */}
        {activeTab === 'en' && (
          <div className="relative z-10 space-y-6 sm:space-y-8 animate-in fade-in duration-300 font-serif-luxury">
            {/* Header */}
            <div>
              <div className="inline-flex items-center justify-center p-2 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/50 mb-3">
                <Crown className="w-5 h-5 text-[#b89726]" />
              </div>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl text-[#8c1d40] font-serif-luxury font-bold tracking-wide">
                The Wedding Invitation
              </h3>
              <p className="text-xs sm:text-sm text-[#b89726] tracking-widest mt-1">
                HOLY MATRIMONY &amp; BANQUET CELEBRATION
              </p>
              <div className="flex items-center justify-center gap-3 mt-3 text-[#d4af37]">
                <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#d4af37]"></span>
                <Heart className="w-3.5 h-3.5 fill-[#d4af37]" />
                <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#d4af37]"></span>
              </div>
            </div>

            {/* Parents Lineage */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto pt-2">
              <div className="p-4 rounded-2xl bg-white/60 border border-[#d4af37]/30 shadow-xs">
                <p className="text-xs text-[#b89726] font-bold tracking-wider uppercase">
                  Groom&apos;s Mother
                </p>
                <h4 className="text-base sm:text-lg text-stone-900 font-bold mt-1">
                  {displayGroomParentsEn}
                </h4>
              </div>

              <div className="p-4 rounded-2xl bg-white/60 border border-[#d4af37]/30 shadow-xs">
                <p className="text-xs text-[#b89726] font-bold tracking-wider uppercase">
                  Bride&apos;s Parents
                </p>
                <h4 className="text-base sm:text-lg text-stone-900 font-bold mt-1">
                  {displayBrideParentsEn}
                </h4>
              </div>
            </div>

            {/* Dignified Invitation */}
            <div className="my-6 max-w-2xl mx-auto space-y-3">
              <p className="text-base sm:text-lg font-bold text-[#b89726] tracking-wide">
                Cordially Invite And Request The Pleasure Of Your Presence
              </p>
              <p className="text-xs sm:text-sm text-stone-600">
                At The Wedding Ceremony Of Our Children
              </p>

              {guestName && (
                <div className="my-3 py-3 px-6 rounded-2xl bg-gradient-to-r from-[#d4af37]/15 via-[#ffd700]/25 to-[#d4af37]/15 border border-[#d4af37]/60 shadow-sm max-w-md mx-auto">
                  <span className="text-[11px] text-[#8c1d40] font-bold tracking-widest uppercase">
                    Distinguished Guest
                  </span>
                  <h3
                    className={`font-bold text-stone-900 mt-0.5 break-words ${
                      guestName.trim().length > 32
                        ? 'text-xs sm:text-sm'
                        : guestName.trim().length > 20
                          ? 'text-sm sm:text-base'
                          : 'text-lg sm:text-xl'
                    }`}
                  >
                    {guestName}
                  </h3>
                </div>
              )}
            </div>

            {/* Couple Names */}
            <div className="py-4 border-y border-[#d4af37]/40 max-w-2xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 text-center">
                <div>
                  <span className="text-xs text-[#b89726] font-bold uppercase tracking-wider">
                    Groom
                  </span>
                  <h4 className="text-lg sm:text-xl text-[#8c1d40] font-bold mt-1">
                    {displayGroomEn}
                  </h4>
                  <p className="text-xs text-stone-500 font-khmer">{groomName}</p>
                </div>

                <div className="flex flex-col items-center justify-center py-2">
                  <div className="w-12 h-12 rounded-full bg-[#8c1d40]/10 border border-[#d4af37] flex items-center justify-center">
                    <Heart className="w-5 h-5 text-[#8c1d40] fill-[#8c1d40]" />
                  </div>
                  <span className="text-[11px] text-[#b89726] tracking-widest mt-1">
                    D &amp; L
                  </span>
                </div>

                <div>
                  <span className="text-xs text-[#b89726] font-bold uppercase tracking-wider">
                    Bride
                  </span>
                  <h4 className="text-lg sm:text-xl text-[#8c1d40] font-bold mt-1">
                    {displayBrideEn}
                  </h4>
                  <p className="text-xs text-stone-500 font-khmer">{brideName}</p>
                </div>
              </div>
            </div>

            {/* Date & Location */}
            <div className="text-stone-700 text-xs sm:text-sm leading-loose max-w-xl mx-auto space-y-1">
              <p>
                On <span className="font-bold text-stone-900">{weddingDateFormattedEn || 'Saturday, December 26th, 2026'}</span> at{' '}
                <span className="font-bold text-stone-900">5:00 PM</span>
              </p>
              <p className="font-semibold text-[#8c1d40]">
                At {displayVenueEn}
              </p>
              <p className="text-xs text-stone-600">
                {displayAddressEn}
              </p>
              <p className="pt-3 text-xs font-bold text-[#b89726] tracking-wide">
                With Sincere Gratitude &bull; Thank You!
              </p>
            </div>
          </div>
        )}

        {/* Action Button: View Original Scanned Card */}
        <div className="mt-8 pt-6 border-t border-[#d4af37]/30 flex items-center justify-center">
          <button
            onClick={() => setIsHardCopyOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-khmer font-bold text-[#8c1d40] bg-white/80 border border-[#d4af37] hover:bg-[#8c1d40] hover:text-white transition-all shadow-xs"
          >
            <Eye className="w-4 h-4 text-[#d4af37]" />
            <span>
              {isKm
                ? 'ពិនិត្យមើលរូបថតសំបុត្រអញ្ជើញច្បាប់ដើម'
                : 'View Scanned Original Wedding Invitation Card'}
            </span>
          </button>
        </div>
      </div>

      {/* Lightbox Modal for Original Scanned Wedding Card */}
      {isHardCopyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsHardCopyOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 mb-4">
              <div>
                <h4 className="text-base sm:text-lg font-bold font-khmer text-stone-900">
                  {isKm ? 'រូបថតសំបុត្រអញ្ជើញច្បាប់ដើម' : 'Original Hard Copy Wedding Invitation Card'}
                </h4>
                <p className="text-xs text-stone-500 font-khmer">
                  {isKm ? 'ឯកសារយោងផ្លូវការមង្គលការ តារ៉ាឌួង & លីដា' : 'Official Wedding Card of Dara Duong & Sam Lyda'}
                </p>
              </div>
              <button
                onClick={() => setIsHardCopyOpen(false)}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-800 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full aspect-[16/9] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-stone-100">
              <Image
                src={resolveMediaUrl('/images/cards/photo_2026-11-02 14.37.21.jpeg')}
                alt="Official Hard Copy Wedding Invitation"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 896px"
              />
            </div>

            <div className="mt-4 text-center">
              <button
                onClick={() => setIsHardCopyOpen(false)}
                className="px-6 py-2 rounded-full bg-[#8c1d40] text-white text-xs sm:text-sm font-khmer font-bold shadow-md hover:bg-[#731734] transition-colors"
              >
                {isKm ? 'បិទផ្ទាំង' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
