import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

const VALID_SIDES = ['BRIDE', 'GROOM', 'SHARED'] as const;
const VALID_GIFT_TYPES = ['MONEY', 'GIFT', 'BOTH'] as const;
const VALID_METHODS = ['CASH', 'ABA', 'ACLEDA', 'WING', 'OTHER'] as const;

const createGiftSchema = z.object({
  guestId: z.string().trim().optional().nullable(),
  guestName: z.string().trim().min(1, 'Guest name is required').max(200),
  side: z.enum(VALID_SIDES).default('SHARED'),
  giftType: z.enum(VALID_GIFT_TYPES).default('MONEY'),
  amountUsd: z.coerce.number().min(0).max(1_000_000).default(0),
  amountKhr: z.coerce.number().int().min(0).max(4_000_000_000).default(0),
  paymentMethod: z.enum(VALID_METHODS).default('CASH'),
  giftDescription: z.string().trim().max(500).optional().nullable(),
  envelopeNumber: z.string().trim().max(50).optional().nullable(),
  receivedAt: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const side = (searchParams.get('side') || '').trim();
    const giftType = (searchParams.get('giftType') || '').trim();
    const paymentMethod = (searchParams.get('paymentMethod') || '').trim();

    const where: Prisma.GiftRecordWhereInput = { weddingId };

    if (side && VALID_SIDES.includes(side as (typeof VALID_SIDES)[number])) {
      where.side = side;
    }
    if (giftType && VALID_GIFT_TYPES.includes(giftType as (typeof VALID_GIFT_TYPES)[number])) {
      where.giftType = giftType;
    }
    if (paymentMethod && VALID_METHODS.includes(paymentMethod as (typeof VALID_METHODS)[number])) {
      where.paymentMethod = paymentMethod;
    }
    if (q) {
      where.OR = [
        { guestName: { contains: q } },
        { envelopeNumber: { contains: q } },
        { giftDescription: { contains: q } },
        { notes: { contains: q } },
      ];
    }

    const [gifts, allGifts] = await Promise.all([
      prisma.giftRecord.findMany({
        where,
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
        orderBy: [{ receivedAt: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.giftRecord.findMany({
        where: { weddingId },
        select: {
          side: true,
          giftType: true,
          amountUsd: true,
          amountKhr: true,
          paymentMethod: true,
        },
      }),
    ]);

    const bySide = {
      BRIDE: { usd: 0, khr: 0, count: 0 },
      GROOM: { usd: 0, khr: 0, count: 0 },
      SHARED: { usd: 0, khr: 0, count: 0 },
    };

    const byMethod = {
      CASH: { usd: 0, khr: 0, count: 0 },
      ABA: { usd: 0, khr: 0, count: 0 },
      ACLEDA: { usd: 0, khr: 0, count: 0 },
      WING: { usd: 0, khr: 0, count: 0 },
      OTHER: { usd: 0, khr: 0, count: 0 },
    };

    let totalUsd = 0;
    let totalKhr = 0;
    let moneyCount = 0;
    let giftCount = 0;
    let bothCount = 0;

    for (const item of allGifts) {
      totalUsd += item.amountUsd;
      totalKhr += item.amountKhr;

      if (item.giftType === 'MONEY') moneyCount += 1;
      else if (item.giftType === 'GIFT') giftCount += 1;
      else if (item.giftType === 'BOTH') bothCount += 1;

      const sKey = item.side as keyof typeof bySide;
      if (bySide[sKey]) {
        bySide[sKey].usd += item.amountUsd;
        bySide[sKey].khr += item.amountKhr;
        bySide[sKey].count += 1;
      }

      const mKey = item.paymentMethod as keyof typeof byMethod;
      if (byMethod[mKey]) {
        byMethod[mKey].usd += item.amountUsd;
        byMethod[mKey].khr += item.amountKhr;
        byMethod[mKey].count += 1;
      }
    }

    const filteredTotalUsd = gifts.reduce((sum, g) => sum + g.amountUsd, 0);
    const filteredTotalKhr = gifts.reduce((sum, g) => sum + g.amountKhr, 0);

    return NextResponse.json({
      gifts,
      summary: {
        totalRecords: allGifts.length,
        totalUsd: Math.round(totalUsd * 100) / 100,
        totalKhr,
        moneyCount,
        giftCount,
        bothCount,
        bySide: {
          BRIDE: { ...bySide.BRIDE, usd: Math.round(bySide.BRIDE.usd * 100) / 100 },
          GROOM: { ...bySide.GROOM, usd: Math.round(bySide.GROOM.usd * 100) / 100 },
          SHARED: { ...bySide.SHARED, usd: Math.round(bySide.SHARED.usd * 100) / 100 },
        },
        byMethod: {
          CASH: { ...byMethod.CASH, usd: Math.round(byMethod.CASH.usd * 100) / 100 },
          ABA: { ...byMethod.ABA, usd: Math.round(byMethod.ABA.usd * 100) / 100 },
          ACLEDA: { ...byMethod.ACLEDA, usd: Math.round(byMethod.ACLEDA.usd * 100) / 100 },
          WING: { ...byMethod.WING, usd: Math.round(byMethod.WING.usd * 100) / 100 },
          OTHER: { ...byMethod.OTHER, usd: Math.round(byMethod.OTHER.usd * 100) / 100 },
        },
      },
      filteredSummary: {
        count: gifts.length,
        totalUsd: Math.round(filteredTotalUsd * 100) / 100,
        totalKhr: filteredTotalKhr,
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error fetching gifts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const user = await requireWeddingAccess(weddingId, [
      'SUPER_ADMIN',
      'WEDDING_OWNER',
      'WEDDING_MANAGER',
      'CHECKIN_STAFF',
    ]);

    const rawBody = await request.json();
    const parsed = createGiftSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid gift record payload' },
        { status: 400 }
      );
    }

    const data = parsed.data;

    let linkedGuestId: string | null = null;
    if (data.guestId) {
      const existingGuest = await prisma.guest.findFirst({
        where: { id: data.guestId, weddingId, archivedAt: null },
        select: { id: true },
      });
      if (existingGuest) {
        linkedGuestId = existingGuest.id;
      }
    }

    const amountUsd = data.giftType === 'GIFT' ? 0 : Math.round(data.amountUsd * 100) / 100;
    const amountKhr = data.giftType === 'GIFT' ? 0 : data.amountKhr;

    const gift = await prisma.giftRecord.create({
      data: {
        weddingId,
        guestId: linkedGuestId,
        guestName: data.guestName,
        side: data.side,
        giftType: data.giftType,
        amountUsd,
        amountKhr,
        paymentMethod: data.paymentMethod,
        giftDescription: data.giftDescription || null,
        envelopeNumber: data.envelopeNumber || null,
        receivedAt: data.receivedAt ? new Date(data.receivedAt) : new Date(),
        recordedBy: user.name || user.email,
        notes: data.notes || null,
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
        action: 'GIFT_RECORDED',
        entityType: 'GIFT',
        entityId: gift.id,
        metadata: JSON.stringify({
          guestName: gift.guestName,
          side: gift.side,
          giftType: gift.giftType,
          amountUsd: gift.amountUsd,
          amountKhr: gift.amountKhr,
          paymentMethod: gift.paymentMethod,
        }),
      },
    });

    return NextResponse.json({ success: true, gift }, { status: 201 });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error creating gift record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

