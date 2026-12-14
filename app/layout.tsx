import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import './globals.css';

const sans = Geist({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--ff-sans', display: 'swap' });
const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--ff-display', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], weight: ['400'], variable: '--ff-mono', display: 'swap', preload: false });

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--ff-serif', display: 'swap' });

const TITLE = 'Sahl Anser Masool: Hype fades fast. I ship what lasts.';
const DESCRIPTION =
  'Sahl started in biology, then moved into AI. A final-year AI and ML student in Bengaluru who builds web apps with trained models inside.';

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
  themeColor: '#2a7fe0',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${display.variable} ${mono.variable} ${serif.variable}`}>
      <head>
        <meta property="og:image" content="/share.jpg" />
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('sahl-door')==='1')document.documentElement.classList.add('is-in')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
