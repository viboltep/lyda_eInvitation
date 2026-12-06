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
    const events = await prisma.weddingEvent.findMany({
      where: { weddingId },
      orderBy: { sortOrder: 'asc' },
      include: { venue: true },
    });
    return NextResponse.json({ events });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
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

    const { titleKm, titleEn, descriptionKm, descriptionEn, startAt, endAt, venueId, sortOrder } = body;

    const event = await prisma.weddingEvent.create({
      data: {
        weddingId,
        titleKm: titleKm || titleEn || 'ពិធី',
        titleEn: titleEn || titleKm || 'Ceremony',
        descriptionKm,
        descriptionEn,
        startAt: new Date(startAt),
        endAt: endAt ? new Date(endAt) : null,
        venueId: venueId || null,
        sortOrder: parseInt(String(sortOrder), 10) || 0,
      },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'EVENT_CREATED',
        entityType: 'EVENT',
        entityId: event.id,
      },
    });

    return NextResponse.json({ success: true, event });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error creating event:', error);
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
    const { id, titleKm, titleEn, descriptionKm, descriptionEn, startAt, endAt, sortOrder } = body;

    const updated = await prisma.weddingEvent.update({
      where: { id, weddingId },
      data: {
        titleKm,
        titleEn,
        descriptionKm,
        descriptionEn,
        startAt: startAt ? new Date(startAt) : undefined,
        endAt: endAt ? new Date(endAt) : undefined,
        sortOrder: sortOrder !== undefined ? parseInt(String(sortOrder), 10) : undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'EVENT_UPDATED',
        entityType: 'EVENT',
        entityId: updated.id,
      },
    });

    return NextResponse.json({ success: true, event: updated });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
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
    const eventId = searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
    }

    await prisma.weddingEvent.delete({
      where: { id: eventId, weddingId },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'EVENT_DELETED',
        entityType: 'EVENT',
        entityId: eventId,
      },
    });

    return NextResponse.json({ success: true, message: 'Event deleted' });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
