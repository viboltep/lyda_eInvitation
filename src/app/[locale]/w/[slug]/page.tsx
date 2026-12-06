import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import PublicInvitationView from '@/components/invitation/PublicInvitationView';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export default async function PublicWeddingPage({ params }: PageProps) {
  const { locale, slug } = await params;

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
    notFound();
  }

  const serializedWedding = {
    ...wedding,
    weddingDate: wedding.weddingDate.toISOString(),
    createdAt: wedding.createdAt.toISOString(),
    updatedAt: wedding.updatedAt.toISOString(),
    themeConfig: JSON.parse(wedding.themeConfig || '{}'),
    musicConfig: JSON.parse(wedding.musicConfig || '{}'),
    settings: JSON.parse(wedding.settings || '{}'),
    events: wedding.events.map((e) => ({
      ...e,
      startAt: e.startAt.toISOString(),
      endAt: e.endAt?.toISOString() || null,
    })),
    guestbook: wedding.guestbook.map((g) => ({
      ...g,
      createdAt: g.createdAt.toISOString(),
    })),
  };

  return (
    <PublicInvitationView
      wedding={serializedWedding}
      initialLocale={locale || 'km'}
      isPersonalized={false}
    />
  );
}
