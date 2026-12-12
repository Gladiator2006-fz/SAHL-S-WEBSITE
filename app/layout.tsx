import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Cormorant_Garamond, Geist, Geist_Mono } from 'next/font/google';
import './tailwind.css';
import './globals.css';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600'], style: ['normal', 'italic'], variable: '--ff-display', display: 'swap' });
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
  themeColor: '#0B1424',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`dark ${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <meta property="og:image" content="/share.jpg" />
        {/* a returning visitor (this tab already opened the door) skips it, before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('entered')==='1')document.documentElement.classList.add('entered')}catch(e){}" }} />
        <link rel="preload" as="image" href="/art/door.webp" imageSrcSet="/art/door-m.webp 1200w, /art/door.webp 2400w" imageSizes="100vw" fetchPriority="high" />
      </head>
      <body>{children}</body>
    </html>
  );
}
