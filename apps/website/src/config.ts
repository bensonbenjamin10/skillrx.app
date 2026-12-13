/**
 * The site's settings, read on the server only. None is a secret: the site holds no credential (ADR-0020).
 *
 * - SKILLRX_API_URL: the API's origin, for the public routes (staging: https://core.skillrx.app).
 * - SKILLRX_APP_URL: the learner app's origin, where "Start free" and "Sign in" go. Today the app answers at
 *   skillrx.app; after the domain move it is app.skillrx.app (option A, ADR-0020) and only this setting changes.
 * - SKILLRX_SITE_INDEXABLE: "true" only on production. Anything else tells search engines to stay away.
 * - SKILLRX_SITE_URL: the site's own origin, for canonical links, the sitemap and structured data. Defaults to
 *   https://skillrx.app in production; staging may leave it, because staging is never indexed.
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
  tryRx: '/#try-rx',
  plans: '/plans',
  app: '/get-the-app',
  contact: '/contact',
} as const;
