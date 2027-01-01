import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import MotionFx from '@/components/site/MotionFx';
import { FX_BOOT } from '@/lib/site/fx';
import { SITE } from '@/lib/site/config';
import './globals.css';

const anton = localFont({ src: './fonts/anton-400-latin.woff2', weight: '400', variable: '--font-anton', display: 'swap', fallback: ['Impact', 'Arial Narrow', 'sans-serif'] });
const inter = localFont({ src: './fonts/inter-var-latin.woff2', weight: '100 900', variable: '--font-inter', display: 'swap', fallback: ['system-ui', 'sans-serif'] });
const spaceMono = localFont({
  src: [
    { path: './fonts/space-mono-400-latin.woff2', weight: '400', style: 'normal' },
    { path: './fonts/space-mono-700-latin.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-space-mono',
  display: 'swap',
  preload: false,
  fallback: ['monospace'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'MSAI Modular — Power. Compute. Deploy.', template: '%s | MSAI Modular' },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.legalName }],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: SITE.name, locale: 'en_GB', url: SITE.url, images: [{ url: '/og-p11.jpg', width: 1200, height: 630, alt: 'MSAI Modular P11 2 MW cell, from the digital twin' }] },
  twitter: { card: 'summary_large_image', images: ['/og-p11.jpg'] },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/apple-icon.png' },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

// Render HTML on request so Next never gives it a one-year static cache lifetime.
export const dynamic = 'force-dynamic';

export const viewport: Viewport = { themeColor: '#071426', width: 'device-width', initialScale: 1 };

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.legalName,
  url: SITE.groupUrl,
  brand: { '@type': 'Brand', name: SITE.name, url: SITE.url },
  email: SITE.contactEmail,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning className={`${anton.variable} ${inter.variable} ${spaceMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FX_BOOT }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MotionFx />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
