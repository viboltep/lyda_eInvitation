'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/lib/media';
import {
  Heart,
  Calendar,
  Languages,
} from 'lucide-react';
import OpeningScreen from './OpeningScreen';
import OpeningIntroSequence from './OpeningIntroSequence';
import FloatingPetals from './FloatingPetals';
import MusicPlayer from './MusicPlayer';
import CountdownTimer from './CountdownTimer';
import PhotoGallery from './PhotoGallery';
import RsvpForm from './RsvpForm';
import AbaGiftSection from './AbaGiftSection';
import GuestbookSection from './GuestbookSection';
import ShareSection from './ShareSection';
import DressCodeSection, { type DressCodeSettings } from './DressCodeSection';
import RoyalInvitationCard from './RoyalInvitationCard';
import LoveStoryTimeline from './LoveStoryTimeline';
import LoveStoryVideoSection from './LoveStoryVideoSection';
import EventLocationSection from './EventLocationSection';
import CeremonyEventsSection from './CeremonyEventsSection';
import ThankAndApologySection from './ThankAndApologySection';
import DeveloperCreditFooter from './DeveloperCreditFooter';
import { getDictionary, formatKhmerDate } from '@/lib/i18n';

interface WeddingVenue {
  id?: string;
  nameKm: string;
  nameEn: string;
  addressKm: string;
  addressEn: string;
  mapUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  contactPhone?: string | null;
}

interface WeddingEventItem {
  id?: string;
  titleKm: string;
  titleEn: string;
  descriptionKm?: string | null;
  descriptionEn?: string | null;
  startAt: string | Date;
  endAt?: string | Date | null;
}

interface MediaAssetItem {
  id?: string;
  url: string;
  altTextKm?: string | null;
  altTextEn?: string | null;
}

interface GuestbookItem {
  id: string;
  guestName: string;
  message: string;
  relationship?: string | null;
  createdAt: string | Date;
}

interface ThemeConfig {
  templateKey?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  enablePetals?: boolean;
}

interface MusicConfig {
  title?: string;
  src?: string;
  autoplayOnOpen?: boolean;
}

interface WeddingSettings {
  abaKhqr?: {
    accountName?: string;
    khrAccount?: string;
    usdAccount?: string;
    image?: string;
    deeplink?: string;
  };
  dressCode?: DressCodeSettings;
}

export interface SerializedWedding {
  id: string;
  slug: string;
  title: string;
  brideNameKm: string;
  brideNameEn: string;
  groomNameKm: string;
  groomNameEn: string;
  brideParentsKm?: string | null;
  brideParentsEn?: string | null;
  groomParentsKm?: string | null;
  groomParentsEn?: string | null;
  weddingDate: string;
  themeConfig?: ThemeConfig;
  musicConfig?: MusicConfig;
  settings?: WeddingSettings;
  events?: WeddingEventItem[];
  venues?: WeddingVenue[];
  mediaAssets?: MediaAssetItem[];
  guestbook?: GuestbookItem[];
}

export interface SerializedInvitation {
  id: string;
  token: string;
  guestNameKm: string;
  guestNameEn: string;
  maxAttendees: number;
  existingRsvp?: {
    id?: string;
    attendanceStatus: string;
    attendeeCount: number;
    mealPreference?: string | null;
    message?: string | null;
  } | null;
}

interface PublicInvitationViewProps {
  wedding: SerializedWedding;
  invitation?: SerializedInvitation;
  initialLocale?: string;
  isPersonalized?: boolean;
}

const THEME_BG_MAP: Record<string, string> = {
  'khmer-gold': '#fcf9f2',
  'luxury-champagne': '#faf7f0',
  'romantic-floral': '#fdf6f8',
  'emerald-khmer': '#f3f9f6',
  'minimal-modern': '#f8f9fa',
  'red-gold': '#fdf6f4',
};

export default function PublicInvitationView({
  wedding,
  invitation,
  initialLocale = 'km',
  isPersonalized = false,
}: PublicInvitationViewProps) {
  const [locale, setLocale] = useState<string>(initialLocale);
  const [hasOpened, setHasOpened] = useState(false);
  const [showIntroSequence, setShowIntroSequence] = useState(false);
  const [musicTrigger, setMusicTrigger] = useState(false);
  const heroPhotoRef = useRef<HTMLDivElement | null>(null);

  const t = getDictionary(locale);
  const isKm = locale === 'km';

  const brideName = isKm ? wedding.brideNameKm : wedding.brideNameEn;
  const groomName = isKm ? wedding.groomNameKm : wedding.groomNameEn;

  const weddingDateObj = new Date(wedding.weddingDate);
  const dateFormattedKm = formatKhmerDate(weddingDateObj);
  const dateFormattedEn = weddingDateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const dateFormatted = isKm ? dateFormattedKm : dateFormattedEn;

  const guestName = isPersonalized
    ? isKm
      ? invitation?.guestNameKm
      : invitation?.guestNameEn
    : undefined;

  const openRecordedRef = useRef(false);

  const handleOpenInvitation = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    setHasOpened(true);
    setShowIntroSequence(true);
    setMusicTrigger(true);

    if (isPersonalized && invitation?.token && !openRecordedRef.current) {
      openRecordedRef.current = true;
      fetch(`/api/public/invitations/${encodeURIComponent(invitation.token)}/open`, {
        method: 'POST',
        keepalive: true,
      }).catch(() => {
        // Non-blocking analytics call
      });
    }
  };

  const toggleLanguage = () => {
    const nextLocale = locale === 'km' ? 'en' : 'km';
    setLocale(nextLocale);
  };

  const primaryVenue: WeddingVenue = wedding.venues?.[0] || {
    nameKm: 'ភោជនីយដ្ឋាន មហាមង្គល',
    nameEn: 'Mohamongkol Restaurant',
    addressKm: 'ភូមិថ្មី ឃុំគោកធ្លកក្រោម ស្រុកជីក្រែង ខេត្តសៀមរាប',
    addressEn: 'Thmey Village, Kokthlokkrom Commune, Chikreng District, Siem Reap Province',
    mapUrl: 'https://maps.google.com/?q=Mohamongkol+Restaurant+Chikreng+Siem+Reap',
    contactPhone: '012 795 924 / 097 7457 567 / 078 23 04 95',
  };

  const heroImage = resolveMediaUrl(wedding.mediaAssets?.[0]?.url || '/images/wedding/IMG_3382.JPG');
  const dressCode = wedding.settings?.dressCode;
  const themeKey = wedding.themeConfig?.templateKey || 'khmer-gold';
  const themeBg = THEME_BG_MAP[themeKey] || '#fcf9f2';
  const enablePetals = wedding.themeConfig?.enablePetals !== false;

  return (
    <main
      className="min-h-screen text-stone-800 relative overflow-x-hidden selection:bg-[#d4af37]/30 selection:text-[#8c1d40]"
      style={{ backgroundColor: themeBg }}
    >
      {/* Cinematic Opening Modal Overlay */}
      {!hasOpened && (
        <OpeningScreen
          onOpen={handleOpenInvitation}
          brideName={brideName}
          groomName={groomName}
          weddingDateFormatted={dateFormatted}
          venueText={isKm ? `${primaryVenue.nameKm} • ${primaryVenue.addressKm}` : `${primaryVenue.nameEn} • ${primaryVenue.addressEn}`}
          coverImage={heroImage}
          guestName={guestName}
          locale={locale}
          onToggleLanguage={toggleLanguage}
        />
      )}

      {/* Botanical Calligraphy Text -> Photo Reveal -> Zoom to Hero Avatar */}
      {hasOpened && showIntroSequence && (
        <OpeningIntroSequence
          groomName={groomName}
          brideName={brideName}
          groomNameKm={wedding.groomNameKm}
          brideNameKm={wedding.brideNameKm}
          weddingDate={wedding.weddingDate}
          heroImage={heroImage}
          locale={locale}
          targetPhotoRef={heroPhotoRef}
          onComplete={() => setShowIntroSequence(false)}
        />
      )}

      {/* Floating flower petals and gold sparkle effects */}
      {enablePetals && <FloatingPetals />}

      {/* Background audio player */}
      <MusicPlayer
        src={resolveMediaUrl(wedding.musicConfig?.src || '/music/In Your Arms Again - Miles Laroque.mp3')}
        title={wedding.musicConfig?.title || 'In Your Arms Again — Miles Laroque'}
        autoPlayTrigger={musicTrigger}
      />

      {/* Floating Language Switcher Button (Top-Left) */}
      <button
        type="button"
        onClick={toggleLanguage}
        className="fixed top-4 left-4 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-panel gold-border text-xs font-khmer font-semibold text-stone-700 hover:text-[#b89726] shadow-lg transition-all cursor-pointer"
      >
        <Languages className="w-3.5 h-3.5 text-[#d4af37]" />
        <span>{t.switchLanguage}</span>
      </button>

      {/* Hero Section */}
      <section className="pt-16 pb-12 px-4 max-w-2xl mx-auto text-center">
        {/* Traditional Ornamental Frame */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white/75 gold-border-double shadow-xl relative overflow-hidden backdrop-blur-md">
          {/* Top Traditional Motif & VIP Welcome if personalized */}
          <div className="flex flex-col items-center justify-center mb-4">
            {guestName && (
              <div
                className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-1.5 rounded-2xl bg-[#faf5eb] border border-[#d4af37]/60 text-[#8c1d40] font-khmer mb-3 shadow-xs animate-in fade-in max-w-full text-center ${
                  guestName.trim().length > 24 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
                }`}
              >
                <span>{isKm ? 'សូមស្វាគមន៍វត្តមានដ៏ខ្ពង់ខ្ពស់' : 'Welcome Honored Guest'}</span>
                <span className="font-bold text-stone-900 font-khmer break-words">{guestName}</span>
              </div>
            )}
            <span className={`text-base sm:text-lg text-[#b89726] font-bold flex items-center justify-center gap-2 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury tracking-wide'}`}>
              {t.weddingCelebration}
            </span>
          </div>

          {/* Couple Main Photo */}
          <div
            ref={heroPhotoRef}
            className="relative w-48 sm:w-56 aspect-[3/4] mx-auto my-6 rounded-2xl overflow-hidden gold-border-double shadow-2xl"
          >
            <Image
              src={heroImage}
              alt={`${wedding.groomNameEn} & ${wedding.brideNameEn}`}
              fill
              priority
              className="object-cover"
            />
          </div>

          {/* Couple Names */}
          <div className="my-5 space-y-2">
            <h1 className={`text-3xl sm:text-4xl text-[#8c1d40] leading-normal ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
              {groomName}
            </h1>
            <div className="flex items-center justify-center gap-4 py-1 text-[#d4af37]">
              <span className="h-0.5 w-12 bg-[#d4af37]"></span>
              <Heart className="w-6 h-6 fill-[#d4af37]" />
              <span className="h-0.5 w-12 bg-[#d4af37]"></span>
            </div>
            <h1 className={`text-3xl sm:text-4xl text-[#8c1d40] leading-normal ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
              {brideName}
            </h1>
          </div>

          {/* Date & Time with Khmer Lunar Calendar */}
          <div className="mt-6 text-stone-700 font-khmer leading-relaxed">
            <div className="flex items-center justify-center gap-2 text-base sm:text-lg font-bold text-[#8c1d40]">
              <Calendar className="w-5 h-5 text-[#d4af37]" />
              <span>{dateFormatted}</span>
            </div>
            {isKm && (
              <p className="text-xs sm:text-sm text-amber-900/90 font-medium mt-1">
                {t.khmerLunarDate}
              </p>
            )}
            <p className="text-sm font-semibold text-stone-800 mt-1">
              {isKm ? t.weddingTimeOfDay : 'At 5:00 PM'}
            </p>
            <p className="text-xs text-stone-500 mt-1.5 max-w-md mx-auto">
              {isKm ? `${primaryVenue.nameKm} • ${primaryVenue.addressKm}` : `${primaryVenue.nameEn} • ${primaryVenue.addressEn}`}
            </p>
          </div>
        </div>
      </section>

      {/* Countdown Timer */}
      <CountdownTimer
        targetDate={wedding.weddingDate}
        locale={locale}
        weddingTitle={wedding.title}
        venueName={isKm ? primaryVenue.nameKm : primaryVenue.nameEn}
        venueAddress={isKm ? primaryVenue.addressKm : primaryVenue.addressEn}
      />

      {/* Official Royal Khmer Wedding Invitation Card */}
      <RoyalInvitationCard
        groomName={wedding.groomNameKm}
        brideName={wedding.brideNameKm}
        groomNameEn={wedding.groomNameEn}
        brideNameEn={wedding.brideNameEn}
        groomParents={wedding.groomParentsKm}
        brideParents={wedding.brideParentsKm}
        groomParentsEn={wedding.groomParentsEn}
        brideParentsEn={wedding.brideParentsEn}
        guestName={guestName}
        locale={locale}
        weddingDateFormatted={dateFormattedKm}
        weddingDateFormattedEn={dateFormattedEn}
        venue={primaryVenue}
      />

      {/* Traditional Khmer Ceremony Events (Zigzag Timeline with Icons) */}
      <CeremonyEventsSection
        events={wedding.events}
        locale={locale}
        weddingDateFormatted={dateFormatted}
      />

      {/* Event Location with Live Interactive Google Maps */}
      <EventLocationSection
        locale={locale}
        venue={primaryVenue}
      />

      {/* Interactive Dress Code Brown Palette Section */}
      <DressCodeSection
        locale={locale}
        dressCode={dressCode}
        bannerImage={wedding.mediaAssets?.[1]?.url || heroImage}
      />

      {/* Love Story Timeline (Our Story) on top of Photo Gallery */}
      <LoveStoryTimeline locale={locale} />

      {/* Love Story Film Section ("Stranger to Forever") */}
      <LoveStoryVideoSection locale={locale} />

      {/* Pre-wedding Photo Gallery & Lightbox */}
      <PhotoGallery photos={wedding.mediaAssets || []} locale={locale} />

      {/* Interactive RSVP Form */}
      <RsvpForm
        token={invitation?.token || 'general'}
        weddingSlug={wedding.slug}
        guestName={guestName}
        maxAttendees={invitation?.maxAttendees || 5}
        existingRsvp={invitation?.existingRsvp}
        locale={locale}
      />

      {/* Guestbook Wishes Board */}
      <GuestbookSection
        weddingSlug={wedding.slug}
        initialWishes={wedding.guestbook || []}
        locale={locale}
      />

      {/* ABA KHQR Wedding Gift */}
      <AbaGiftSection
        locale={locale}
        accountName={wedding.settings?.abaKhqr?.accountName || 'LYDA SAM'}
        khrAccount={wedding.settings?.abaKhqr?.khrAccount || '019 809 376'}
        usdAccount={wedding.settings?.abaKhqr?.usdAccount || '019 809 380'}
        image={resolveMediaUrl(wedding.settings?.abaKhqr?.image || '/images/qr/generated_aba_qr.svg')}
        deeplink={wedding.settings?.abaKhqr?.deeplink || 'https://pay.ababank.com/oRF8/bvwe4bmz'}
      />

      {/* Calendar Add & Social Share */}
      <ShareSection
        weddingTitle={wedding.title}
        weddingDate={wedding.weddingDate}
        venueName={isKm ? primaryVenue.nameKm : primaryVenue.nameEn}
        venueAddress={isKm ? primaryVenue.addressKm : primaryVenue.addressEn}
        locale={locale}
      />

      {/* Formal Appreciation and Apology Section */}
      <ThankAndApologySection
        locale={locale}
        groomNameEn={wedding.groomNameEn}
        brideNameEn={wedding.brideNameEn}
      />

      {/* Full-Width Footer & Developer Credit */}
      <DeveloperCreditFooter
        year={weddingDateObj.getFullYear()}
        weddingTitle={wedding.title}
        groomNameEn={wedding.groomNameEn}
        brideNameEn={wedding.brideNameEn}
        venueNameEn={primaryVenue.nameEn}
        locale={locale}
      />
    </main>
  );
}
