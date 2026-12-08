import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashToken } from '@/lib/tokens';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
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

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found or inactive' }, { status: 404 });
    }

    if (invitation.expiresAt && new Date(invitation.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Invitation has expired' }, { status: 410 });
    }

    if (invitation.wedding.publicationStatus !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Wedding is not published' }, { status: 403 });
    }

    const guest = invitation.guest;
    const household = invitation.household;
    const wedding = invitation.wedding;
    const existingRsvp = invitation.rsvps[0] || null;

    // Display names
    const guestNameKm = guest?.nameKm || guest?.nameEn || household?.householdName || 'ភ្ញៀវកិត្តិយស';
    const guestNameEn = guest?.nameEn || guest?.nameKm || household?.householdName || 'Honored Guest';
    const maxAttendees = guest?.maxAttendees || household?.maxAttendees || 2;

    return NextResponse.json({
      invitation: {
        id: invitation.id,
        token: invitation.token,
        status: invitation.status,
        guest: guest ? {
          id: guest.id,
          nameKm: guest.nameKm,
          nameEn: guest.nameEn,
          preferredLocale: guest.preferredLocale,
          maxAttendees: guest.maxAttendees,
        } : null,
        household: household ? {
          id: household.id,
          householdName: household.householdName,
          maxAttendees: household.maxAttendees,
        } : null,
        guestNameKm,
        guestNameEn,
        maxAttendees,
        existingRsvp: existingRsvp ? {
          id: existingRsvp.id,
          attendanceStatus: existingRsvp.attendanceStatus,
          attendeeCount: existingRsvp.attendeeCount,
          mealPreference: existingRsvp.mealPreference,
          message: existingRsvp.message,
          submittedAt: existingRsvp.submittedAt,
        } : null,
      },
      wedding: {
        id: wedding.id,
        slug: wedding.slug,
        title: wedding.title,
        brideNameKm: wedding.brideNameKm,
        brideNameEn: wedding.brideNameEn,
        groomNameKm: wedding.groomNameKm,
        groomNameEn: wedding.groomNameEn,
        brideParentsKm: wedding.brideParentsKm,
        brideParentsEn: wedding.brideParentsEn,
        groomParentsKm: wedding.groomParentsKm,
        groomParentsEn: wedding.groomParentsEn,
        weddingDate: wedding.weddingDate,
        timeZone: wedding.timeZone,
        defaultLocale: wedding.defaultLocale,
        enabledLocales: wedding.enabledLocales,
        themeConfig: JSON.parse(wedding.themeConfig || '{}'),
        musicConfig: JSON.parse(wedding.musicConfig || '{}'),
        settings: JSON.parse(wedding.settings || '{}'),
        events: wedding.events,
        venues: wedding.venues,
        mediaAssets: wedding.mediaAssets,
        guestbook: wedding.guestbook,
      },
    });
  } catch (error) {
    console.error('Error resolving invitation token:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
