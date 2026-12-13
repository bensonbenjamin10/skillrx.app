import type { Metadata, Viewport } from 'next';
import { Inter, Source_Serif_4, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { siteColor } from '@skillrx/tokens';
import { JsonLd } from '../src/components/JsonLd';
import { readConfig } from '../src/config';
import { organization, website } from '../src/seo/structured-data';
import { tokenCss } from '../src/tokens-css';
import './globals.css';

// The app's three families (packages/tokens `font`), self-hosted by Next: no request to a font host at page load.
const ui = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-ui', display: 'swap' });
const head = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-head', display: 'swap' });
// The note's serif with its optical-size axis, as the boards set it (a fixed size sets about 5% wider).
const note = Source_Serif_4({ subsets: ['latin'], axes: ['opsz'], variable: '--font-note', display: 'swap' });

export function generateMetadata(): Metadata {
  const { indexable, siteUrl } = readConfig();
  const title = 'SkillRx: your residency reading, laid out to your exam date';
  const description =
    'SkillRx lays the standard textbook of your specialty across the days you have left, one short note a night. Rx reads it with you.';
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: { title, description, siteName: 'SkillRx', type: 'website', locale: 'en_IN', url: '/' },
    twitter: { card: 'summary', title, description },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: siteColor.paper, width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  const { siteUrl } = readConfig();
  return (
    <html lang="en-IN" className={`${ui.variable} ${head.variable} ${note.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: tokenCss() }} />
      </head>
      <body>
        {children}
        <JsonLd data={[organization(siteUrl), website(siteUrl)]} />
      </body>
    </html>
  );
}
