import { TERMS_VERSION } from '@skillrx/contracts';

/**
 * The site's settings, read on the server only. One is a secret, the website's key; it never reaches the browser.
 *
 * - SKILLRX_API_URL: the API's origin, for the public routes (staging: https://core.skillrx.app).
 * - SKILLRX_APP_URL: the learner app's origin, where "Start free" and "Sign in" go. Today the app answers at
 *   skillrx.app; after the domain move it is app.skillrx.app (option A, ADR-0020) and only this setting changes.
 * - SKILLRX_SITE_INDEXABLE: "true" only on production. Anything else tells search engines to stay away.
 * - SKILLRX_SITE_URL: the site's own origin, for canonical links, the sitemap and structured data. Defaults to
 *   https://skillrx.app in production; staging may leave it, because staging is never indexed.
 *
 * - WEBSITE_API_KEY: the key the site's own routes send to the API (ADR-0021, ADR-0022). Unset: the waitlist is off. Set on
 *   Railway only, never in the repo.
 * - SKILLRX_CLIENT_IP_HEADER: the header the site's trusted proxy writes the visitor's address into, which the browser
 *   cannot set (Railway's edge: `x-real-ip`, the default). "none" sends no address.
 * - SKILLRX_AD_MEASUREMENT: "on" shows the cookie banner, the Cookie choices panel and its footer link (consent boards,
 *   approved by Benson 14 Dec 2026, 00:45 IST). Leave it off until all three hold: the privacy text that names Meta and
 *   Google is live, the app's Me → Ad measurement exists, and the ad accounts are set up. No tag loads either way
 *   until a visitor allows it (src/consent.ts).
 * - SKILLRX_WAITLIST: "on" shows "Tell me when it opens" on a specialty that is not open yet, and the
 *   /take-my-number-off page (ADR-0022). Needs WEBSITE_API_KEY too. Off until ADR-0022's release conditions hold.
 * - SKILLRX_PEN: "on" shows the home page's "Write on the page" section, with its film and pad. Off until the pen is on for
 *   doctors in the app (the site says only what is live, ADR-0020 §3).
 *
 * In production both URLs are required: `/healthz` fails while one is missing, so a deploy without them never goes
 * live. Locally they default to the dev servers.
 */
export interface SiteConfig {
  apiUrl: string | null;
  appUrl: string;
  indexable: boolean;
  /** The site's own origin, no trailing slash. */
  siteUrl: string;
  /** The key the site's own routes send to the API; null when it is not set. Server only. */
  websiteKey: string | null;
  /** The trusted header with the visitor's address, lower case; null for none. */
  clientIpHeader: string | null;
  /** The consent banner, panel and footer link are shown (SKILLRX_AD_MEASUREMENT=on). */
  adMeasurement: boolean;
  /**
   * "Tell me when it opens" and the take-my-number-off page are shown (SKILLRX_WAITLIST=on, and the key and API are
   * set). Off until ADR-0022's release conditions hold: Benson's answers, the privacy text, account deletion taking
   * the number off, and the approved boards.
   */
  waitlist: boolean;
  /** The pen is on for doctors, so the home page shows it (SKILLRX_PEN=on). */
  pen: boolean;
  /** Settings that are missing or not an http(s) address; empty when the site is set up. */
  problems: readonly string[];
}

const origin = (v: string | undefined): string | null => {
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.origin : null;
  } catch {
    return null;
  }
};

const ipHeader = (v: string | undefined): string | null => {
  const h = (v ?? 'x-real-ip').trim().toLowerCase();
  return h === 'none' || !/^[a-z0-9-]+$/.test(h) ? null : h;
};

export function readConfig(env: Record<string, string | undefined> = process.env): SiteConfig {
  const local = env.NODE_ENV !== 'production';
  const api = origin(env.SKILLRX_API_URL);
  const app = origin(env.SKILLRX_APP_URL);
  const problems = local
    ? []
    : [...(api ? [] : ['SKILLRX_API_URL']), ...(app ? [] : ['SKILLRX_APP_URL'])];
  return {
    apiUrl: api ?? (local ? 'http://localhost:3000' : null),
    appUrl: app ?? (local ? 'http://localhost:8081' : '/'),
    indexable: env.SKILLRX_SITE_INDEXABLE === 'true',
    siteUrl: origin(env.SKILLRX_SITE_URL) ?? (local ? 'http://localhost:3002' : 'https://skillrx.app'),
    websiteKey: env.WEBSITE_API_KEY?.trim() || null,
    clientIpHeader: ipHeader(env.SKILLRX_CLIENT_IP_HEADER),
    adMeasurement: env.SKILLRX_AD_MEASUREMENT === 'on',
    waitlist: env.SKILLRX_WAITLIST === 'on' && Boolean(env.WEBSITE_API_KEY?.trim()) && api !== null,
    pen: env.SKILLRX_PEN === 'on',
    problems,
  };
}

/** Where each door of the site leads in the learner app. */
export function appLinks(appUrl: string) {
  const base = appUrl.replace(/\/$/, '');
  return {
    open: `${base}/`,
    start: `${base}/sign-in`,
    signIn: `${base}/sign-in`,
    terms: `${base}/terms/2026-12-10`,
    privacy: `${base}/privacy`,
  } as const;
}
export type AppLinks = ReturnType<typeof appLinks>;

/** The site's own pages. The home page's sections are reached by their anchors from every page. */
export const sitePaths = {
  home: '/',
  plan: '/#plan',
  inside: '/#inside',
  cost: '/#cost',
  notes: '/notes',
  updates: '/updates',
  plans: '/plans',
  app: '/get-the-app',
  contact: '/contact',
  /** The legal pages, laid out by the site from the app's own text (src/legal); the terms keep their versioned address. */
  terms: `/terms/${TERMS_VERSION}`,
  privacy: '/privacy',
} as const;
