import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ weddingId: string; guestId: string }> }
) {
  try {
    const { weddingId, guestId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const body = await request.json();

    const updateData: Prisma.GuestUncheckedUpdateInput = {};
    if (body.nameKm !== undefined) updateData.nameKm = String(body.nameKm).trim();
    if (body.nameEn !== undefined) updateData.nameEn = String(body.nameEn).trim();
    if (body.phone !== undefined) updateData.phone = body.phone ? String(body.phone).trim() : null;
    if (body.email !== undefined) updateData.email = body.email ? String(body.email).trim() : null;
    if (body.guestGroupId !== undefined) updateData.guestGroupId = body.guestGroupId || null;
    if (body.maxAttendees !== undefined) updateData.maxAttendees = parseInt(String(body.maxAttendees), 10) || 2;
    if (body.preferredLocale !== undefined) updateData.preferredLocale = body.preferredLocale;
    if (body.notes !== undefined) updateData.notes = body.notes ? String(body.notes).trim() : null;

    const guest = await prisma.guest.update({
      where: { id: guestId, weddingId },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GUEST_UPDATED',
        entityType: 'GUEST',
        entityId: guestId,
        metadata: JSON.stringify(updateData),
      },
    });

    return NextResponse.json({ success: true, guest });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error updating guest:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ weddingId: string; guestId: string }> }
) {
  try {
    const { weddingId, guestId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);

    const guest = await prisma.guest.findFirst({
      where: { id: guestId, weddingId },
    });

    if (!guest) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    await prisma.guest.delete({
      where: { id: guestId },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GUEST_DELETED',
        entityType: 'GUEST',
        entityId: guestId,
        metadata: JSON.stringify({ nameKm: guest.nameKm, nameEn: guest.nameEn }),
      },
    });

    return NextResponse.json({ success: true, message: 'Guest deleted successfully' });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error deleting guest:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
