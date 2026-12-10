import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';
import { generateInvitationToken, hashToken } from '@/lib/tokens';

function toIsoDate(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value === 'bigint') return new Date(Number(value)).toISOString();
  if (typeof value === 'number') return new Date(value).toISOString();
  if (typeof value === 'string') {
    const asNum = Number(value);
    const d = !isNaN(asNum) && value.trim() !== '' ? new Date(asNum) : new Date(value);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  return null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const groupId = searchParams.get('groupId') || '';
    const rsvpStatus = searchParams.get('rsvpStatus') || '';
    const rawPage = parseInt(searchParams.get('page') || '1', 10);
    const rawLimit = parseInt(searchParams.get('limit') || '25', 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 5000) : 25;

    const where: Prisma.GuestWhereInput = {
      weddingId,
      archivedAt: null,
    };

    if (query) {
      where.OR = [
        { nameKm: { contains: query } },
        { nameEn: { contains: query } },
        { phone: { contains: query } },
        { email: { contains: query } },
      ];
    }

    if (groupId) {
      where.guestGroupId = groupId;
    }

    const allMatchingGuests = await prisma.guest.findMany({
      where,
      include: {
        guestGroup: true,
        invitations: {
          include: {
            rsvps: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Filter by RSVP status across all matching guests before applying pagination
    const rsvpFilteredGuests = rsvpStatus
      ? allMatchingGuests.filter((g) => {
          const rsvp = g.invitations[0]?.rsvps[0];
          if (rsvpStatus === 'NO_RESPONSE') {
            return !rsvp;
          }
          return rsvp?.attendanceStatus === rsvpStatus;
        })
      : allMatchingGuests;

    const totalCount = rsvpFilteredGuests.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));
    const safePage = Math.min(page, totalPages);
    const safeSkip = (safePage - 1) * limit;
    const filteredGuests = rsvpFilteredGuests.slice(safeSkip, safeSkip + limit);

    // Count total opened across all matching guests (not just current page)
    const allInvitationIds = rsvpFilteredGuests
      .map((g) => g.invitations[0]?.id)
      .filter((id): id is string => Boolean(id));

    let openedCount = 0;
    if (allInvitationIds.length > 0) {
      const countRows = await prisma.$queryRaw<Array<{ cnt: number | bigint }>>`
        SELECT COUNT(*) as cnt
        FROM "Invitation"
        WHERE "id" IN (${Prisma.join(allInvitationIds)})
          AND ("firstOpenedAt" IS NOT NULL OR "lastOpenedAt" IS NOT NULL)
      `;
      openedCount = Number(countRows[0]?.cnt ?? 0);
    }

    // Load open-tracking columns safely via parameterized SQL so it stays resilient even across hot schema pushes
    const invitationIds = filteredGuests
      .map((g) => g.invitations[0]?.id)
      .filter((id): id is string => Boolean(id));

    const openStatsMap = new Map<
      string,
      { firstOpenedAt: string | null; lastOpenedAt: string | null; openCount: number }
    >();

    if (invitationIds.length > 0) {
      const openRows = await prisma.$queryRaw<
        Array<{
          id: string;
          firstOpenedAt: number | bigint | string | null;
          lastOpenedAt: number | bigint | string | null;
          openCount: number | bigint | null;
        }>
      >`
        SELECT "id", "firstOpenedAt", "lastOpenedAt", "openCount"
        FROM "Invitation"
        WHERE "id" IN (${Prisma.join(invitationIds)})
      `;

      for (const row of openRows) {
        openStatsMap.set(row.id, {
          firstOpenedAt: toIsoDate(row.firstOpenedAt),
          lastOpenedAt: toIsoDate(row.lastOpenedAt),
          openCount: Number(row.openCount ?? 0),
        });
      }
    }

    return NextResponse.json({
      guests: filteredGuests.map((g) => {
        const inv = g.invitations[0];
        const rsvp = inv?.rsvps[0];
        const openStats = inv?.id ? openStatsMap.get(inv.id) : undefined;

        return {
          id: g.id,
          nameKm: g.nameKm,
          nameEn: g.nameEn,
          phone: g.phone,
          email: g.email,
          group: g.guestGroup?.name || 'Unassigned',
          groupId: g.guestGroupId,
          maxAttendees: g.maxAttendees,
          preferredLocale: g.preferredLocale,
          notes: g.notes,
          invitationId: inv?.id,
          token: inv?.token,
          tokenStatus: inv?.status,
          firstOpenedAt: openStats?.firstOpenedAt ?? toIsoDate(inv?.firstOpenedAt),
          lastOpenedAt: openStats?.lastOpenedAt ?? toIsoDate(inv?.lastOpenedAt),
          openCount: openStats?.openCount ?? inv?.openCount ?? 0,
          rsvpStatus: rsvp ? rsvp.attendanceStatus : 'NO_RESPONSE',
          attendeeCount: rsvp ? rsvp.attendeeCount : 0,
          rsvpMessage: rsvp?.message,
          createdAt: g.createdAt,
        };
      }),
      pagination: {
        page: safePage,
        limit,
        total: totalCount,
        totalPages,
      },
      summary: {
        total: totalCount,
        openedCount,
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error fetching guests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const body = await request.json();

    const { nameKm, nameEn, phone, email, guestGroupId, maxAttendees, preferredLocale, notes } = body;
    const trimmedNameKm = typeof nameKm === 'string' ? nameKm.trim() : '';
    const trimmedNameEn = typeof nameEn === 'string' ? nameEn.trim() : '';

    if (!trimmedNameKm && !trimmedNameEn) {
      return NextResponse.json({ error: 'Khmer or English name is required' }, { status: 400 });
    }

    const finalNameKm = trimmedNameKm || trimmedNameEn;
    const finalNameEn = trimmedNameEn || trimmedNameKm;

    const guest = await prisma.guest.create({
      data: {
        weddingId,
        nameKm: finalNameKm,
        nameEn: finalNameEn,
        phone: phone ? phone.trim() : null,
        email: email ? email.trim() : null,
        guestGroupId: guestGroupId || null,
        maxAttendees: parseInt(maxAttendees, 10) || 2,
        preferredLocale: preferredLocale || 'km',
        notes: notes ? notes.trim() : null,
      },
    });

    // Generate unique invitation token
    const token = generateInvitationToken(guest.nameEn || guest.nameKm);
    const tokenHash = hashToken(token);

    const invitation = await prisma.invitation.create({
      data: {
        weddingId,
        guestId: guest.id,
        token,
        tokenHash,
        status: 'ACTIVE',
      },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GUEST_CREATED',
        entityType: 'GUEST',
        entityId: guest.id,
        metadata: JSON.stringify({ nameKm: guest.nameKm, token }),
      },
    });

    return NextResponse.json({
      success: true,
      guest: {
        id: guest.id,
        nameKm: guest.nameKm,
        nameEn: guest.nameEn,
        phone: guest.phone,
        email: guest.email,
        maxAttendees: guest.maxAttendees,
        token: invitation.token,
        invitationId: invitation.id,
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error creating guest:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
