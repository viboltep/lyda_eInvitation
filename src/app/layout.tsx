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
      <body className="min-h-screen bg-[#fcf9f2] text-[#2b241c] antialiased selection:bg-[#d4af37]/30 selection:text-[#8c1d40]">
        {children}
      </body>
    </html>
  );
}
