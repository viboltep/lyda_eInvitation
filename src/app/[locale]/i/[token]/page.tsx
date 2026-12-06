import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { hashToken } from '@/lib/tokens';
import PublicInvitationView from '@/components/invitation/PublicInvitationView';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{
    locale: string;
    token: string;
  }>;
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

  const guestNameKm = guest?.nameKm || household?.householdName || 'ភ្ញៀវកិត្តិយស';
  const guestNameEn = guest?.nameEn || household?.householdName || 'Honored Guest';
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
