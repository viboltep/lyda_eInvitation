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
    const q = (searchParams.get('q') || '').trim();
    const relationship = (searchParams.get('relationship') || '').trim();

    const where: Prisma.WishesGuestbookWhereInput = { weddingId };
    if (relationship) {
      where.relationship = relationship;
    }
    if (q) {
      where.OR = [
        { guestName: { contains: q } },
        { message: { contains: q } },
        { relationship: { contains: q } },
      ];
    }

    const wishes = await prisma.wishesGuestbook.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      total: wishes.length,
      wishes,
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error fetching admin guestbook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);

    const { searchParams } = new URL(request.url);
    const wishId = searchParams.get('wishId');

    if (!wishId) {
      return NextResponse.json({ error: 'wishId is required' }, { status: 400 });
    }

    const existing = await prisma.wishesGuestbook.findFirst({
      where: { id: wishId, weddingId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Wish not found' }, { status: 404 });
    }

    await prisma.wishesGuestbook.delete({
      where: { id: wishId },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GUESTBOOK_WISH_DELETED',
        entityType: 'GUESTBOOK',
        entityId: wishId,
        metadata: JSON.stringify({ guestName: existing.guestName }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error deleting guestbook wish:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

