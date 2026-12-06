import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      include: {
        events: {
          orderBy: { sortOrder: 'asc' },
          include: { venue: true },
        },
        venues: true,
        mediaAssets: {
          orderBy: { sortOrder: 'asc' },
        },
        themes: true,
        guestbook: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!wedding || wedding.publicationStatus !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }

    // Return safe public fields only
    return NextResponse.json({
      wedding: {
        id: wedding.id,
        slug: wedding.slug,
        title: wedding.title,
        brideNameKm: wedding.brideNameKm,
        brideNameEn: wedding.brideNameEn,
        groomNameKm: wedding.groomNameKm,
        groomNameEn: wedding.groomNameEn,
        brideParentsKm: wedding.brideParentsKm,
        brideParentsEn: wedding.brideParentsEn,
        groomParentsKm: wedding.groomParentsKm,
        groomParentsEn: wedding.groomParentsEn,
        weddingDate: wedding.weddingDate,
        timeZone: wedding.timeZone,
        defaultLocale: wedding.defaultLocale,
        enabledLocales: wedding.enabledLocales,
        themeConfig: JSON.parse(wedding.themeConfig || '{}'),
        musicConfig: JSON.parse(wedding.musicConfig || '{}'),
        settings: JSON.parse(wedding.settings || '{}'),
        events: wedding.events,
        venues: wedding.venues,
        mediaAssets: wedding.mediaAssets,
        guestbook: wedding.guestbook,
      },
    });
  } catch (error) {
    console.error('Error fetching public wedding:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
