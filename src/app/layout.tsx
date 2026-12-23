import './styles/global.css';
import type { Metadata, Viewport } from 'next';
import { Schibsted_Grotesk } from 'next/font/google';
import Navbar from '@components/layout/Navbar';
import Footer from '@components/layout/Footer';
import HideOnAdmin from '@components/layout/HideOnAdmin';
import Consent from '@components/layout/Consent';
import { SITE_NAME, siteUrl } from './lib/site';
import { getProgrammes } from './lib/server/site-content';

const site = Schibsted_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-site', display: 'swap' });

const description = 'Green Globe Realisation plants trees and restores degraded land in Wajir, Siaya and other parts of Kenya with schools, communities and government agencies.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} | Tree planting and conservation in Kenya`, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_GB', images: ['/photos/wajir-planting-women-kdf.jpg'] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#10240c' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const programmes = (await getProgrammes()).map(p => ({ href: `/programmes/${p.slug}`, label: p.name }));
  return (
    <html lang="en-GB" data-scroll-behavior="smooth" className={site.variable}>
      <body>
        <a href="#content" className="sr-only z-[60] rounded-md bg-brand px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to the content
        </a>
        <HideOnAdmin><Navbar programmes={programmes} /></HideOnAdmin>
        {children}
        <HideOnAdmin><Footer /></HideOnAdmin>
        <HideOnAdmin><Consent /></HideOnAdmin>
      </body>
    </html>
  );
}
