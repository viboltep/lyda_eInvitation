import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

const VALID_SIDES = ['BRIDE', 'GROOM', 'SHARED'] as const;
const VALID_GIFT_TYPES = ['MONEY', 'GIFT', 'BOTH'] as const;
const VALID_METHODS = ['CASH', 'ABA', 'ACLEDA', 'WING', 'OTHER'] as const;

const updateGiftSchema = z.object({
  guestId: z.string().trim().optional().nullable(),
  guestName: z.string().trim().min(1, 'Guest name is required').max(200).optional(),
  side: z.enum(VALID_SIDES).optional(),
  giftType: z.enum(VALID_GIFT_TYPES).optional(),
  amountUsd: z.coerce.number().min(0).max(1_000_000).optional(),
  amountKhr: z.coerce.number().int().min(0).max(4_000_000_000).optional(),
  paymentMethod: z.enum(VALID_METHODS).optional(),
  giftDescription: z.string().trim().max(500).optional().nullable(),
  envelopeNumber: z.string().trim().max(50).optional().nullable(),
  receivedAt: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ weddingId: string; giftId: string }> }
) {
  try {
    const { weddingId, giftId } = await params;
    const user = await requireWeddingAccess(weddingId, [
      'SUPER_ADMIN',
      'WEDDING_OWNER',
      'WEDDING_MANAGER',
    ]);

    const existing = await prisma.giftRecord.findFirst({
      where: { id: giftId, weddingId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Gift record not found' }, { status: 404 });
    }

    const rawBody = await request.json();
    const parsed = updateGiftSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const nextGiftType = data.giftType ?? existing.giftType;

    let nextGuestId = existing.guestId;
    if (data.guestId !== undefined) {
      if (!data.guestId) {
        nextGuestId = null;
      } else {
        const guest = await prisma.guest.findFirst({
          where: { id: data.guestId, weddingId, archivedAt: null },
          select: { id: true },
        });
        nextGuestId = guest ? guest.id : null;
      }
    }

    const updated = await prisma.giftRecord.update({
      where: { id: giftId },
      data: {
        guestId: nextGuestId,
        guestName: data.guestName !== undefined ? data.guestName : existing.guestName,
        side: data.side !== undefined ? data.side : existing.side,
        giftType: nextGiftType,
        amountUsd:
          nextGiftType === 'GIFT'
            ? 0
            : data.amountUsd !== undefined
              ? Math.round(data.amountUsd * 100) / 100
              : existing.amountUsd,
        amountKhr:
          nextGiftType === 'GIFT'
            ? 0
            : data.amountKhr !== undefined
              ? data.amountKhr
              : existing.amountKhr,
        paymentMethod: data.paymentMethod !== undefined ? data.paymentMethod : existing.paymentMethod,
        giftDescription:
          data.giftDescription !== undefined ? data.giftDescription || null : existing.giftDescription,
        envelopeNumber:
          data.envelopeNumber !== undefined ? data.envelopeNumber || null : existing.envelopeNumber,
        receivedAt: data.receivedAt ? new Date(data.receivedAt) : existing.receivedAt,
        notes: data.notes !== undefined ? data.notes || null : existing.notes,
      },
      include: {
        guest: {
          select: {
            id: true,
            nameKm: true,
            nameEn: true,
            phone: true,
          },
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GIFT_UPDATED',
        entityType: 'GIFT',
        entityId: giftId,
        metadata: JSON.stringify({
          guestName: updated.guestName,
          amountUsd: updated.amountUsd,
          amountKhr: updated.amountKhr,
          giftType: updated.giftType,
        }),
      },
    });

    return NextResponse.json({ success: true, gift: updated });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error updating gift record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ weddingId: string; giftId: string }> }
) {
  try {
    const { weddingId, giftId } = await params;
    const user = await requireWeddingAccess(weddingId, [
      'SUPER_ADMIN',
      'WEDDING_OWNER',
      'WEDDING_MANAGER',
    ]);

    const existing = await prisma.giftRecord.findFirst({
      where: { id: giftId, weddingId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Gift record not found' }, { status: 404 });
    }

    await prisma.giftRecord.delete({
      where: { id: giftId },
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GIFT_DELETED',
        entityType: 'GIFT',
        entityId: giftId,
        metadata: JSON.stringify({
          guestName: existing.guestName,
          amountUsd: existing.amountUsd,
          amountKhr: existing.amountKhr,
        }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error deleting gift record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

