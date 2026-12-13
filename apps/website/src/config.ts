/**
 * The site's settings, read on the server only. None is a secret: the site holds no credential (ADR-0020).
 *
 * - SKILLRX_API_URL: the API's origin, for the public routes (staging: https://core.skillrx.app).
 * - SKILLRX_APP_URL: the learner app's origin, where "Start free" and "Sign in" go. Today the app answers at
 *   skillrx.app; after the domain move it is app.skillrx.app (option A, ADR-0020) and only this setting changes.
 * - SKILLRX_SITE_INDEXABLE: "true" only on production. Anything else tells search engines to stay away.
 */
export interface SiteConfig {
  apiUrl: string | null;
  appUrl: string;
  indexable: boolean;
}

const origin = (v: string | undefined): string | null => {
  if (!v) return null;
  try {
    return new URL(v).origin;
  } catch {
    return null;
  }
};

export function readConfig(env: Record<string, string | undefined> = process.env): SiteConfig {
  const local = env.NODE_ENV !== 'production';
  return {
    apiUrl: origin(env.SKILLRX_API_URL) ?? (local ? 'http://localhost:3000' : null),
    appUrl: origin(env.SKILLRX_APP_URL) ?? (local ? 'http://localhost:8081' : 'https://skillrx.app'),
    indexable: env.SKILLRX_SITE_INDEXABLE === 'true',
  };
}

/** Where each door of the site leads in the learner app. */
export function appLinks(appUrl: string) {
  return {
    start: `${appUrl}/sign-in`,
    signIn: `${appUrl}/sign-in`,
    terms: `${appUrl}/terms/2026-12-10`,
    privacy: `${appUrl}/privacy`,
  } as const;
}
export type AppLinks = ReturnType<typeof appLinks>;
