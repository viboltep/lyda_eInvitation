import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { formatKhmerDate } from '@/lib/i18n';
import PublicInvitationView from '@/components/invitation/PublicInvitationView';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const isKm = locale !== 'en';
  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    include: { venues: true },
  });

  if (!wedding || wedding.publicationStatus !== 'PUBLISHED') {
    return {};
  }

  const venue = wedding.venues[0];
  const dateObj = new Date(wedding.weddingDate);
  const dateKm = formatKhmerDate(dateObj);
  const dateEn = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const title = isKm
    ? `សិរីមង្គលអាពាហ៍ពិពាហ៍ — ${wedding.groomNameKm} & ${wedding.brideNameKm}`
    : `Wedding Invitation — ${wedding.groomNameEn} & ${wedding.brideNameEn}`;

  const venueLabel = isKm
    ? venue?.nameKm || 'ភោជនីយដ្ឋាន មហាមង្គល'
    : venue?.nameEn || 'Mohamongkol Restaurant';

  const description = isKm
    ? `សូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ • ${dateKm} នៅ${venueLabel}។`
    : `You are cordially invited to celebrate the wedding ceremony of ${wedding.groomNameEn} & ${wedding.brideNameEn} on ${dateEn} at ${venueLabel}.`;

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://daradouang-lyda.vbtechsolution.dev').replace(/\/+$/, '');
  const pageUrl = `${appUrl}/${locale || 'km'}/w/${slug}`;
  const ogImageUrl = `${appUrl}/og-cover.jpg`;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      url: pageUrl,
      siteName: isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — តារ៉ាឌួង & លីដា' : 'Wedding Invitation — Dara Duong & Sam Lyda',
      title,
      description,
      locale: isKm ? 'km_KH' : 'en_US',
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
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
