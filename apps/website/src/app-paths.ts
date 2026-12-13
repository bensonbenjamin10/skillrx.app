/**
 * Addresses that belonged to the learner app while it answered at skillrx.app. Since the move to app.skillrx.app
 * (option A, 13 Dec 2026) the site answers there, so each of these is sent on to the app with its path and query
 * kept: reminder and sign-in links, and the connector's /connect-ai page. Anything else is the site's own. The terms
 * (/terms/…) and privacy pages are now the site's own, laid out from the app's text (src/legal); the raw files under
 * /legal/ still go to the app.
 */
const APP_PREFIXES = [
  '/legal/', '/sign-in', '/connect-ai', '/onboarding', '/first-win', '/today', '/path',
  '/library', '/recall', '/reminder', '/topic/',
  // The address Google Play's Data safety form names for deleting an account (D-55); it must reach the app.
  '/delete-account',
] as const;

export function appRedirect(pathname: string, search: string, appUrl: string): string | null {
  const hit = APP_PREFIXES.some((p) => (p.endsWith('/') ? pathname.startsWith(p) : pathname === p || pathname.startsWith(`${p}/`)));
  if (!hit || !/^https?:\/\//.test(appUrl)) return null;
  return `${appUrl.replace(/\/$/, '')}${pathname}${search}`;
}
