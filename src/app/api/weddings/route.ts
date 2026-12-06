import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, handleAuthError } from '@/lib/auth';

export async function GET() {
  try {
    const user = await requireAuth();

    const weddings =
      user.role === 'SUPER_ADMIN'
        ? await prisma.wedding.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
              guestGroups: true,
              venues: true,
              themes: true,
            },
          })
        : await prisma.wedding.findMany({
            where: {
              OR: [
                { ownerId: user.id },
                { memberships: { some: { userId: user.id } } },
              ],
            },
            orderBy: { createdAt: 'desc' },
            include: {
              guestGroups: true,
              venues: true,
              themes: true,
            },
          });

    return NextResponse.json({
      weddings: weddings.map((w) => ({
        ...w,
        themeConfig: JSON.parse(w.themeConfig || '{}'),
        musicConfig: JSON.parse(w.musicConfig || '{}'),
        settings: JSON.parse(w.settings || '{}'),
      })),
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error listing weddings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

