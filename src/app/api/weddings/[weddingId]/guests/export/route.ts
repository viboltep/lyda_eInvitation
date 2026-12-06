import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

function toIsoDate(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return isNaN(value.getTime()) ? '' : value.toISOString();
  if (typeof value === 'bigint') return new Date(Number(value)).toISOString();
  if (typeof value === 'number') return new Date(value).toISOString();
  if (typeof value === 'string') {
    const asNum = Number(value);
    const d = !isNaN(asNum) && value.trim() !== '' ? new Date(asNum) : new Date(value);
    return isNaN(d.getTime()) ? '' : d.toISOString();
  }
  return '';
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);

    const wedding = await prisma.wedding.findUnique({
      where: { id: weddingId },
      select: { slug: true },
    });

    const guests = await prisma.guest.findMany({
      where: { weddingId, archivedAt: null },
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

    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Build CSV with UTF-8 BOM
    const headers = [
      'Guest ID',
      'Khmer Name',
      'English Name',
      'Phone',
      'Email',
      'Group',
      'Max Attendees',
      'Invitation Link',
      'First Opened At',
      'Last Opened At',
      'Open Count',
      'RSVP Status',
      'Attending Count',
      'Wishes / Notes',
    ];

    const escapeCsv = (str: unknown) => {
      if (str === null || str === undefined) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const invitationIds = guests
      .map((g) => g.invitations[0]?.id)
      .filter((id): id is string => Boolean(id));

    const openStatsMap = new Map<
      string,
      { firstOpenedAt: string; lastOpenedAt: string; openCount: number }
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

    const rows = guests.map((g) => {
      const inv = g.invitations[0];
      const rsvp = inv?.rsvps[0];
      const link = inv?.token ? `${origin}/km/i/${inv.token}` : '';
      const openStats = inv?.id ? openStatsMap.get(inv.id) : undefined;

      return [
        escapeCsv(g.id),
        escapeCsv(g.nameKm),
        escapeCsv(g.nameEn),
        escapeCsv(g.phone || ''),
        escapeCsv(g.email || ''),
        escapeCsv(g.guestGroup?.name || 'Unassigned'),
        escapeCsv(g.maxAttendees),
        escapeCsv(link),
        escapeCsv(openStats?.firstOpenedAt || toIsoDate(inv?.firstOpenedAt)),
        escapeCsv(openStats?.lastOpenedAt || toIsoDate(inv?.lastOpenedAt)),
        escapeCsv(openStats?.openCount ?? inv?.openCount ?? 0),
        escapeCsv(rsvp?.attendanceStatus || 'NO_RESPONSE'),
        escapeCsv(rsvp?.attendeeCount || 0),
        escapeCsv(rsvp?.message || g.notes || ''),
      ].join(',');
    });

    const bom = '\uFEFF';
    const csvContent = bom + [headers.join(','), ...rows].join('\r\n');

    return new Response(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="wedding-guests-${wedding?.slug || 'export'}.csv"`,
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error exporting guests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
