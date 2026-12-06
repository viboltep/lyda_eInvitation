import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateInvitationToken, hashToken } from '@/lib/tokens';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const rateLimited = checkRateLimit(request, {
      namespace: 'public-rsvp',
      limit: 15,
      windowMs: 10 * 60 * 1000,
    });
    if (rateLimited) return rateLimited;

    const { token } = await params;
    const cleanToken = token.trim();
    const body = await request.json();
    const { attendanceStatus, attendeeCount, mealPreference, message, guestName, weddingSlug } = body;

    const validStatuses = ['ATTENDING', 'DECLINED', 'UNDECIDED'];
    if (!validStatuses.includes(attendanceStatus)) {
      return NextResponse.json({ error: 'Invalid attendance status' }, { status: 400 });
    }

    let invitation = null;
    let maxAllowed = 2;

    if (cleanToken === 'general') {
      const cleanName = typeof guestName === 'string' ? guestName.trim() : '';
      if (!cleanName) {
        return NextResponse.json({ error: 'Guest name is required' }, { status: 400 });
      }

      const wedding = weddingSlug
        ? await prisma.wedding.findUnique({ where: { slug: String(weddingSlug) } })
        : await prisma.wedding.findFirst({ where: { publicationStatus: 'PUBLISHED' } });

      if (!wedding || wedding.publicationStatus !== 'PUBLISHED') {
        return NextResponse.json({ error: 'Wedding not found or not published' }, { status: 404 });
      }

      // Reuse an existing public guest record with the exact same name if present
      let guest = await prisma.guest.findFirst({
        where: {
          weddingId: wedding.id,
          OR: [{ nameKm: cleanName }, { nameEn: cleanName }],
          archivedAt: null,
        },
        include: { invitations: { where: { status: 'ACTIVE' }, take: 1 } },
      });

      if (!guest) {
        guest = await prisma.guest.create({
          data: {
            weddingId: wedding.id,
            nameKm: cleanName.slice(0, 150),
            nameEn: cleanName.slice(0, 150),
            maxAttendees: 5,
            notes: 'Public RSVP submission',
          },
          include: { invitations: { where: { status: 'ACTIVE' }, take: 1 } },
        });
      }

      if (guest.invitations.length > 0) {
        invitation = await prisma.invitation.findUnique({
          where: { id: guest.invitations[0].id },
          include: { guest: true, household: true, wedding: true },
        });
      } else {
        const generatedToken = generateInvitationToken(cleanName);
        invitation = await prisma.invitation.create({
          data: {
            weddingId: wedding.id,
            guestId: guest.id,
            token: generatedToken,
            tokenHash: hashToken(generatedToken),
            status: 'ACTIVE',
          },
          include: { guest: true, household: true, wedding: true },
        });
      }
      maxAllowed = invitation?.guest?.maxAttendees || 5;
    } else {
      const tokenHash = hashToken(cleanToken);
      invitation = await prisma.invitation.findFirst({
        where: {
          OR: [{ token: cleanToken }, { tokenHash }],
          status: 'ACTIVE',
        },
        include: {
          guest: true,
          household: true,
          wedding: true,
        },
      });

      if (!invitation) {
        return NextResponse.json({ error: 'Valid invitation token required' }, { status: 404 });
      }

      if (invitation.expiresAt && new Date(invitation.expiresAt) < new Date()) {
        return NextResponse.json({ error: 'This invitation link has expired' }, { status: 410 });
      }

      if (invitation.wedding.publicationStatus !== 'PUBLISHED') {
        return NextResponse.json({ error: 'Wedding invitation is not published' }, { status: 403 });
      }

      maxAllowed = invitation.guest?.maxAttendees || invitation.household?.maxAttendees || 2;
    }

    if (!invitation) {
      return NextResponse.json({ error: 'Valid invitation token required' }, { status: 404 });
    }

    let parsedCount = parseInt(String(attendeeCount), 10);
    if (isNaN(parsedCount) || parsedCount < 0) {
      parsedCount = attendanceStatus === 'ATTENDING' ? 1 : 0;
    }

    if (attendanceStatus === 'ATTENDING' && (parsedCount < 1 || parsedCount > maxAllowed)) {
      return NextResponse.json(
        { error: `Guest count must be between 1 and ${maxAllowed}` },
        { status: 400 }
      );
    }

    if (attendanceStatus === 'DECLINED') {
      parsedCount = 0;
    }

    const existingRsvp = await prisma.rSVP.findUnique({
      where: { invitationId: invitation.id },
    });

    const trimmedMessage = message ? String(message).trim().slice(0, 1000) : null;
    const resolvedGuestName = guestName
      ? String(guestName).trim().slice(0, 150)
      : invitation.guest?.nameKm || null;

    // Upsert RSVP idempotently
    const rsvp = await prisma.rSVP.upsert({
      where: { invitationId: invitation.id },
      update: {
        attendanceStatus,
        attendeeCount: parsedCount,
        mealPreference: mealPreference ? String(mealPreference).trim().slice(0, 200) : null,
        message: trimmedMessage,
        guestName: resolvedGuestName,
        updatedAt: new Date(),
      },
      create: {
        weddingId: invitation.weddingId,
        invitationId: invitation.id,
        guestName: resolvedGuestName,
        attendanceStatus,
        attendeeCount: parsedCount,
        mealPreference: mealPreference ? String(mealPreference).trim().slice(0, 200) : null,
        message: trimmedMessage,
      },
    });

    // Only record a new guestbook entry if message is non-empty and changed from previous RSVP
    if (trimmedMessage && trimmedMessage !== existingRsvp?.message) {
      const wishAuthor =
        resolvedGuestName || invitation.guest?.nameKm || invitation.guest?.nameEn || 'ភ្ញៀវកិត្តិយស';
      const duplicateWish = await prisma.wishesGuestbook.findFirst({
        where: {
          weddingId: invitation.weddingId,
          guestName: wishAuthor,
          message: trimmedMessage,
        },
      });
      if (!duplicateWish) {
        await prisma.wishesGuestbook.create({
          data: {
            weddingId: invitation.weddingId,
            guestName: wishAuthor,
            message: trimmedMessage,
            relationship: 'Guest RSVP',
          },
        });
      }
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        weddingId: invitation.weddingId,
        action: existingRsvp ? 'RSVP_UPDATED' : 'RSVP_SUBMITTED',
        entityType: 'RSVP',
        entityId: rsvp.id,
        metadata: JSON.stringify({
          invitationId: invitation.id,
          attendanceStatus,
          attendeeCount: parsedCount,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      rsvp,
    });
  } catch (error) {
    console.error('Error submitting RSVP:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
