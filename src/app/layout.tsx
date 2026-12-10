import type { Metadata } from 'next';
import './globals.css';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://daradouang-lyda.vbtechsolution.dev';

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — ភួងបុប្ផា តារ៉ាឌួង & សំ លីដា',
  description:
    'សូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ ភួងបុប្ផា តារ៉ាឌួង និង សំ លីដា • ថ្ងៃសៅរ៍ ទី២៦ ខែធ្នូ ឆ្នាំ២០២៦ នៅភោជនីយដ្ឋាន មហាមង្គល ខេត្តសៀមរាប។',
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    siteName: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — តារ៉ាឌួង & លីដា',
    title: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — ភួងបុប្ផា តារ៉ាឌួង & សំ លីដា',
    description:
      'សូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ • ថ្ងៃសៅរ៍ ទី២៦ ខែធ្នូ ឆ្នាំ២០២៦ នៅភោជនីយដ្ឋាន មហាមង្គល ខេត្តសៀមរាប។',
    url: APP_URL,
    locale: 'km_KH',
    images: [
      {
        url: `${APP_URL}/og-cover.jpg`,
        secureUrl: `${APP_URL}/og-cover.jpg`,
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — Dara Duong & Sam Lyda',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ — ភួងបុប្ផា តារ៉ាឌួង & សំ លីដា',
    description:
      'សូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ • ថ្ងៃសៅរ៍ ទី២៦ ខែធ្នូ ឆ្នាំ២០២៦ នៅភោជនីយដ្ឋាន មហាមង្គល ខេត្តសៀមរាប។',
    images: ['/og-cover.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="km" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/KhmerOSmuollight.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Fasthand&family=Freehand&family=Great+Vibes&family=Kantumruy+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Moul&family=Moulpali&family=Noto+Sans+Khmer:wght@300;400;500;600;700;800&family=Noto+Serif+Khmer:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Siemreap&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#fcf9f2] text-[#2b241c] antialiased selection:bg-[#d4af37]/30 selection:text-[#8c1d40]">
        {children}
      </body>
    </html>
  );
}
