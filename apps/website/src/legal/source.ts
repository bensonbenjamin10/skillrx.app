import { cache } from 'react';
import { parseLegal, type LegalDoc } from './parse';

/** The site's legal pages and where the app keeps each one's text (apps/learner/legal-pages.json). */
export const LEGAL_PAGES = {
  privacy: { path: '/privacy', file: '/legal/privacy.html' },
  terms: (version: string) => ({ path: `/terms/${version}`, file: `/legal/terms-${version}.html` }),
} as const;
export const TERMS_VERSION = /^\d{4}-\d{2}-\d{2}$/;
const TIMEOUT_MS = 2500;

/**
 * The text as the app serves it now: fetched for every request (no cache), so a change to the app's text shows here
 * the moment the app has it, and never an older copy. Null when the app cannot be reached in time, answers anything but
 * a whole HTML page, or the page holds something the layout does not know (parse.ts): the caller then sends the
 * visitor to the app's own page. One request per page view, shared by the metadata and the page (React cache).
 */
export const legalDoc = cache(async (appUrl: string, siteUrl: string, file: string): Promise<LegalDoc | null> => {
  let base: URL;
  try {
    base = new URL(appUrl);
  } catch {
    return null;
  }
  // The site must never read its own pages for this: that would loop.
  if (base.origin === new URL(siteUrl).origin) return null;
  try {
    const res = await fetch(new URL(file, base), { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('text/html')) return null;
    return parseLegal(await res.text());
  } catch {
    console.warn('website.legal_unavailable');
    return null;
  }
});
