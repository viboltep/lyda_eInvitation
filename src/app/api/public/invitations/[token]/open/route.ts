import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashToken } from '@/lib/tokens';
import { checkRateLimit } from '@/lib/rateLimit';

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

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const rateLimited = checkRateLimit(request, {
      namespace: 'public-open',
      limit: 30,
      windowMs: 5 * 60 * 1000,
    });
    if (rateLimited) return rateLimited;

    const { token } = await params;
    const cleanToken = token.trim();
    if (!cleanToken) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
    }

    const tokenHash = hashToken(cleanToken);
    const invitation = await prisma.invitation.findFirst({
      where: {
        OR: [{ token: cleanToken }, { tokenHash }],
        status: 'ACTIVE',
      },
      select: {
        id: true,
        expiresAt: true,
      },
    });

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }

    if (invitation.expiresAt && new Date(invitation.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Invitation expired' }, { status: 410 });
    }

    const nowMs = Date.now();
    await prisma.$executeRaw`
      UPDATE "Invitation"
      SET "firstOpenedAt" = COALESCE("firstOpenedAt", ${nowMs}),
          "lastOpenedAt" = ${nowMs},
          "openCount" = COALESCE("openCount", 0) + 1
      WHERE "id" = ${invitation.id}
    `;

    const rows = await prisma.$queryRaw<
      Array<{
        firstOpenedAt: number | bigint | string | null;
        lastOpenedAt: number | bigint | string | null;
        openCount: number | bigint | null;
      }>
    >`
      SELECT "firstOpenedAt", "lastOpenedAt", "openCount"
      FROM "Invitation"
      WHERE "id" = ${invitation.id}
      LIMIT 1
    `;

    const updated = rows[0];

    return NextResponse.json({
      success: true,
      firstOpenedAt: toIsoDate(updated?.firstOpenedAt),
      lastOpenedAt: toIsoDate(updated?.lastOpenedAt),
      openCount: Number(updated?.openCount ?? 1),
    });
  } catch (error) {
    console.error('Error recording invitation open:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
