import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Syne, Geist, Geist_Mono } from 'next/font/google';
import './tailwind.css';
import './globals.css';

const display = Syne({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--ff-display', display: 'swap' });
const sans = Geist({ subsets: ['latin'], variable: '--ff-sans', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], weight: ['400'], variable: '--ff-mono', display: 'swap', preload: false });

const TITLE = 'Sahl Anser Masool: from NEET to neural nets';
const DESCRIPTION =
  'Sahl Anser Masool studied biology for NEET, then switched to AI. A final-year AI and ML student in Bengaluru who builds web apps with trained models inside.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  // once the site has its domain: metadataBase: new URL('https://<domain>'), openGraph.images: ['/share.jpg']
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0E0B2E',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`dark ${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <meta property="og:image" content="/share.jpg" />
      </head>
      <body>{children}</body>
    </html>
  );
}
