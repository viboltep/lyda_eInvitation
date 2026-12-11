'use client';

import React, { useRef, useState } from 'react';
import { Languages } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/media';
import OpeningScreen from './OpeningScreen';
import OpeningIntroSequence from './OpeningIntroSequence';
import EditorialHeroSection from './EditorialHeroSection';
import FloatingPetals from './FloatingPetals';
import MusicPlayer from './MusicPlayer';
import CountdownTimer from './CountdownTimer';
import PhotoGallery from './PhotoGallery';
import RsvpForm from './RsvpForm';
import AbaGiftSection from './AbaGiftSection';
import GuestbookSection from './GuestbookSection';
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
      ? invitation?.guestNameKm || invitation?.guestNameEn
      : invitation?.guestNameEn || invitation?.guestNameKm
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
    mapUrl: 'https://maps.app.goo.gl/ow5yiK3k7cWDiKm58',
    latitude: 13.1280368,
    longitude: 104.3384999,
    contactPhone: '017 948 465',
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

      {/* Floating Language Switcher Button (Top-Left, matching MusicPlayer pill style) */}
      <button
        type="button"
        onClick={toggleLanguage}
        className="fixed top-4 left-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full cursor-pointer transition-all duration-300 shadow-xl border bg-white/90 text-stone-700 border-stone-200 hover:border-[#d4af37] text-xs font-khmer font-semibold"
        title={isKm ? 'Switch to English' : 'ប្តូរទៅភាសាខ្មែរ'}
      >
        <Languages className="w-4 h-4 text-[#d4af37]" />
        <span>{t.switchLanguage}</span>
      </button>

      {/* Full-Bleed Editorial Hero Section */}
      <EditorialHeroSection
        heroPhotoRef={heroPhotoRef}
        heroImage={heroImage}
        groomName={groomName}
        brideName={brideName}
        groomNameEn={wedding.groomNameEn}
        brideNameEn={wedding.brideNameEn}
        weddingCelebration={t.weddingCelebration}
        guestName={guestName}
        dateFormatted={dateFormatted}
        khmerLunarDate={t.khmerLunarDate}
        timeOfDay={isKm ? t.weddingTimeOfDay : '5:00 PM'}
        venueText={
          isKm
            ? `${primaryVenue.nameKm} • ${primaryVenue.addressKm}`
            : `${primaryVenue.nameEn} • ${primaryVenue.addressEn}`
        }
        themeBg={themeBg}
        locale={locale}
      />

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
