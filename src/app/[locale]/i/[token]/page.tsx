import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { hashToken } from '@/lib/tokens';
import { formatKhmerDate } from '@/lib/i18n';
import PublicInvitationView from '@/components/invitation/PublicInvitationView';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{
    locale: string;
    token: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, token } = await params;
  const isKm = locale !== 'en';
  const cleanToken = token.trim();
  const tokenHash = hashToken(cleanToken);

  const invitation = await prisma.invitation.findFirst({
    where: {
      OR: [{ token: cleanToken }, { tokenHash }],
      status: 'ACTIVE',
    },
    include: {
      guest: true,
      household: true,
      wedding: {
        include: { venues: true },
      },
    },
  });

  if (!invitation || invitation.wedding.publicationStatus !== 'PUBLISHED') {
    return {};
  }

  const wedding = invitation.wedding;
  const venue = wedding.venues[0];
  const guestNameKm =
    invitation.guest?.nameKm || invitation.guest?.nameEn || invitation.household?.householdName || 'ភ្ញៀវកិត្តិយស';
  const guestNameEn =
    invitation.guest?.nameEn || invitation.guest?.nameKm || invitation.household?.householdName || 'Honored Guest';

  const dateObj = new Date(wedding.weddingDate);
  const dateKm = formatKhmerDate(dateObj);
  const dateEn = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const venueLabel = isKm
    ? venue?.nameKm || 'ភោជនីយដ្ឋាន មហាមង្គល'
    : venue?.nameEn || 'Mohamongkol Restaurant';

  const title = isKm
    ? `សូមគោរពអញ្ជើញ ${guestNameKm} — សិរីមង្គលអាពាហ៍ពិពាហ៍ ${wedding.groomNameKm} & ${wedding.brideNameKm}`
    : `Cordially Inviting ${guestNameEn} — ${wedding.groomNameEn} & ${wedding.brideNameEn}`;

  const description = isKm
    ? `សូមគោរពអញ្ជើញ ${guestNameKm} ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ • ${dateKm} នៅ${venueLabel}។`
    : `Dear ${guestNameEn}, you are warmly invited to celebrate the wedding ceremony of ${wedding.groomNameEn} & ${wedding.brideNameEn} on ${dateEn} at ${venueLabel}.`;

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://daradouang-lyda.vbtechsolution.dev').replace(/\/+$/, '');
  const pageUrl = `${appUrl}/${locale || 'km'}/i/${cleanToken}`;
  const ogImageUrl = `${appUrl}/og-cover.jpg`;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      url: pageUrl,
      siteName: isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — តារ៉ាឌួង & លីដា' : 'Wedding Invitation — Dara Duong & Sam Lyda',
      title,
      description,
      locale: isKm ? 'km_KH' : 'en_US',
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function PersonalizedInvitationPage({ params }: PageProps) {
  const { locale, token } = await params;
  const cleanToken = token.trim();
  const tokenHash = hashToken(cleanToken);

  const invitation = await prisma.invitation.findFirst({
    where: {
      OR: [{ token: cleanToken }, { tokenHash }],
      status: 'ACTIVE',
    },
    include: {
      guest: true,
      household: {
        include: { guests: true },
      },
      wedding: {
        include: {
          events: {
            orderBy: { sortOrder: 'asc' },
            include: { venue: true },
          },
          venues: true,
          mediaAssets: {
            orderBy: { sortOrder: 'asc' },
          },
          guestbook: {
            orderBy: { createdAt: 'desc' },
            take: 50,
          },
        },
      },
      rsvps: true,
    },
  });

  if (
    !invitation ||
    invitation.wedding.publicationStatus !== 'PUBLISHED' ||
    (invitation.expiresAt && new Date(invitation.expiresAt) < new Date())
  ) {
    notFound();
  }

  const guest = invitation.guest;
  const household = invitation.household;
  const wedding = invitation.wedding;
  const existingRsvp = invitation.rsvps[0] || null;

  const guestNameKm = guest?.nameKm || guest?.nameEn || household?.householdName || 'ភ្ញៀវកិត្តិយស';
  const guestNameEn = guest?.nameEn || guest?.nameKm || household?.householdName || 'Honored Guest';
  const maxAttendees = guest?.maxAttendees || household?.maxAttendees || 2;

  const serializedWedding = {
    ...wedding,
    weddingDate: wedding.weddingDate.toISOString(),
    createdAt: wedding.createdAt.toISOString(),
    updatedAt: wedding.updatedAt.toISOString(),
    themeConfig: JSON.parse(wedding.themeConfig || '{}'),
    musicConfig: JSON.parse(wedding.musicConfig || '{}'),
    settings: JSON.parse(wedding.settings || '{}'),
    events: wedding.events.map((e) => ({
      ...e,
      startAt: e.startAt.toISOString(),
      endAt: e.endAt?.toISOString() || null,
    })),
    guestbook: wedding.guestbook.map((g) => ({
      ...g,
      createdAt: g.createdAt.toISOString(),
    })),
  };

  const serializedInvitation = {
    id: invitation.id,
    token: invitation.token,
    guestNameKm,
    guestNameEn,
    maxAttendees,
    existingRsvp: existingRsvp
      ? {
          id: existingRsvp.id,
          attendanceStatus: existingRsvp.attendanceStatus,
          attendeeCount: existingRsvp.attendeeCount,
          mealPreference: existingRsvp.mealPreference,
          message: existingRsvp.message,
          submittedAt: existingRsvp.submittedAt.toISOString(),
        }
      : null,
  };

  return (
    <PublicInvitationView
      wedding={serializedWedding}
      invitation={serializedInvitation}
      initialLocale={locale || 'km'}
      isPersonalized={true}
    />
  );
}
