import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: Prisma.RSVPWhereInput = { weddingId };
    if (status) {
      where.attendanceStatus = status;
    }

    const rsvps = await prisma.rSVP.findMany({
      where,
      include: {
        invitation: {
          include: {
            guest: {
              include: { guestGroup: true },
            },
            household: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });

    const summary = {
      total: rsvps.length,
      attending: rsvps.filter((r) => r.attendanceStatus === 'ATTENDING').length,
      declined: rsvps.filter((r) => r.attendanceStatus === 'DECLINED').length,
      undecided: rsvps.filter((r) => r.attendanceStatus === 'UNDECIDED').length,
      expectedAttendees: rsvps
        .filter((r) => r.attendanceStatus === 'ATTENDING')
        .reduce((sum, r) => sum + r.attendeeCount, 0),
    };

    return NextResponse.json({
      summary,
      rsvps: rsvps.map((r) => ({
        id: r.id,
        invitationId: r.invitationId,
        token: r.invitation?.token,
        guestName: r.guestName || r.invitation?.guest?.nameKm || r.invitation?.guest?.nameEn || 'Guest',
        group: r.invitation?.guest?.guestGroup?.name || 'Unassigned',
        attendanceStatus: r.attendanceStatus,
        attendeeCount: r.attendeeCount,
        mealPreference: r.mealPreference,
        message: r.message,
        submittedAt: r.submittedAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error fetching RSVPs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const body = await request.json();

    const { rsvpId, attendanceStatus, attendeeCount, mealPreference, message } = body;

    if (!rsvpId) {
      return NextResponse.json({ error: 'RSVP ID is required' }, { status: 400 });
    }

    const existing = await prisma.rSVP.findFirst({
      where: { id: rsvpId, weddingId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'RSVP not found for this wedding' }, { status: 404 });
    }

    const updated = await prisma.rSVP.update({
      where: { id: rsvpId },
      data: {
        attendanceStatus,
        attendeeCount: attendanceStatus === 'DECLINED' ? 0 : parseInt(String(attendeeCount), 10) || 0,
        mealPreference,
        message,
        updatedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'RSVP_UPDATED_BY_ADMIN',
        entityType: 'RSVP',
        entityId: rsvpId,
        metadata: JSON.stringify({ attendanceStatus, attendeeCount }),
      },
    });

    return NextResponse.json({ success: true, rsvp: updated });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error updating RSVP:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
