import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);

    const [wedding, guests, invitations, rsvps, guestGroups, recentWishes, totalWishes, gifts] = await Promise.all([
      prisma.wedding.findUnique({
        where: { id: weddingId },
        select: { id: true, title: true, weddingDate: true },
      }),
      prisma.guest.findMany({
        where: { weddingId, archivedAt: null },
        include: { guestGroup: true },
      }),
      prisma.invitation.findMany({
        where: { weddingId },
      }),
      prisma.rSVP.findMany({
        where: { weddingId },
      }),
      prisma.guestGroup.findMany({
        where: { weddingId },
      }),
      prisma.wishesGuestbook.findMany({
        where: { weddingId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.wishesGuestbook.count({
        where: { weddingId },
      }),
      prisma.giftRecord.findMany({
        where: { weddingId },
        select: { amountUsd: true, amountKhr: true, giftType: true },
      }),
    ]);

    if (!wedding) {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }

    const totalGuests = guests.length;
    const totalMaxAttendees = guests.reduce((sum, g) => sum + g.maxAttendees, 0);
    const totalInvitations = invitations.length;

    const attendingRsvps = rsvps.filter((r) => r.attendanceStatus === 'ATTENDING');
    const declinedRsvps = rsvps.filter((r) => r.attendanceStatus === 'DECLINED');
    const undecidedRsvps = rsvps.filter((r) => r.attendanceStatus === 'UNDECIDED');

    const expectedAttendees = attendingRsvps.reduce((sum, r) => sum + r.attendeeCount, 0);

    const respondedInvitationsCount = rsvps.length;
    const responseRate = totalInvitations > 0
      ? Math.round((respondedInvitationsCount / totalInvitations) * 100)
      : 0;

    // Group breakdown
    const groupStats = guestGroups.map((group) => {
      const groupGuests = guests.filter((g) => g.guestGroupId === group.id);
      return {
        id: group.id,
        name: group.name,
        guestCount: groupGuests.length,
        totalSeats: groupGuests.reduce((sum, g) => sum + g.maxAttendees, 0),
      };
    });

    // RSVP Status distribution for pie chart
    const statusDistribution = [
      { name: 'Attending (ចូលរួម)', value: attendingRsvps.length, color: '#10B981' },
      { name: 'Declined (មិនចូលរួម)', value: declinedRsvps.length, color: '#EF4444' },
      { name: 'Undecided (មិនទាន់ច្បាស់)', value: undecidedRsvps.length, color: '#F59E0B' },
      { name: 'No Response (មិនទាន់ឆ្លើយ)', value: Math.max(0, totalInvitations - rsvps.length), color: '#9CA3AF' },
    ];

    const totalGiftRecords = gifts.length;
    const totalGiftUsd = Math.round(gifts.reduce((sum, g) => sum + g.amountUsd, 0) * 100) / 100;
    const totalGiftKhr = gifts.reduce((sum, g) => sum + g.amountKhr, 0);

    return NextResponse.json({
      metrics: {
        totalGuests,
        totalMaxAttendees,
        totalInvitations,
        attendingCount: attendingRsvps.length,
        expectedAttendees,
        declinedCount: declinedRsvps.length,
        undecidedCount: undecidedRsvps.length,
        noResponseCount: Math.max(0, totalInvitations - rsvps.length),
        responseRate,
        totalWishes,
        totalGiftRecords,
        totalGiftUsd,
        totalGiftKhr,
      },
      statusDistribution,
      groupStats,
      recentWishes,
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error calculating reports:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
