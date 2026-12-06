import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'សិរីសួស្តីអាពាហ៍ពិពាហ៍ | Khmer Wedding E-Invitation Platform',
  description: 'A luxurious, culturally authentic Cambodian Khmer wedding digital invitation and guest management platform for Dara & Lyda.',
  icons: {
    icon: '/favicon.ico',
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
