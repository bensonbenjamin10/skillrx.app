import type { Metadata, Viewport } from 'next';
import { Inter, Source_Serif_4, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { readConfig } from '../src/config';
import { tokenCss } from '../src/tokens-css';
import './globals.css';

// The app's three families (packages/tokens `font`), self-hosted by Next: no request to a font host at page load.
const ui = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-ui', display: 'swap' });
const head = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-head', display: 'swap' });
const note = Source_Serif_4({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-note', display: 'swap' });

export function generateMetadata(): Metadata {
  const { indexable } = readConfig();
  return {
    title: 'SkillRx: your residency reading, laid out to your exam date',
    description:
      'SkillRx lays the standard textbook of your specialty across the days you have left, one short note a night. Rx reads it with you.',
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: '#FBF8F3', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${ui.variable} ${head.variable} ${note.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: tokenCss() }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
