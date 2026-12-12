/**
 * The sandbox headers of a lesson's files (ADR-0008 §6; Alpha ADR-0050 §2, its `activefiles/headers.ts`). Pure.
 *
 * The CSP names the RUN PATH, not 'self': the files come from the API's own origin, so `connect-src 'self'` would let a
 * lesson call `/v1/...` (failing only for want of a token). A source ending in `/` matches only URLs under it, so every
 * script, style, image, sound, font and fetch must be one of this run's own files. `default-src 'none'` closes the rest.
 */

/** Where a run's files live: `<origin>/v1/active/r/<token>/`. */
export const runBase = (origin: string, token: string): string => `${origin}/v1/active/r/${token}/`;

/**
 * Who may frame a run: the learner web (an `<iframe sandbox="allow-scripts">`), by its exact origins; with `local`, also
 * localhost. Nothing configured: no one. The native app opens the run in a WebView, unframed.
 */
export function frameAncestors(origins: readonly string[], local: boolean): string {
  const exact = origins.filter((o) => /^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(o));
  const sources = [...exact, ...(local ? ['http://localhost:*', 'http://127.0.0.1:*'] : [])];
  return sources.length ? [...new Set(sources)].join(' ') : "'none'";
}

export function runCsp(base: string, ancestors: string): string {
  return [
    "default-src 'none'",
    // Run in an opaque origin even when opened directly or in the native WebView, never as the API's own origin.
    'sandbox allow-scripts',
    `script-src ${base}`,
    `style-src ${base} 'unsafe-inline'`,
    `img-src ${base} data:`,
    `media-src ${base}`,
    `font-src ${base}`,
    `connect-src ${base}`,
    `frame-ancestors ${ancestors}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

/** A refusal on the run route: nothing may load, nothing may frame. */
export const REFUSAL_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

/** Powerful features a lesson never needs. */
export const PERMISSIONS_POLICY =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), clipboard-read=(), display-capture=()';

/** A text type is served with its charset; everything else as the package names it. */
export const servedType = (contentType: string): string =>
  /^(text\/|application\/json$|image\/svg\+xml$)/.test(contentType) ? `${contentType}; charset=utf-8` : contentType;

/** One byte range of a `Range` header (`bytes=a-b`, `bytes=a-`, `bytes=-n`), 'unsatisfiable', or null to send it all. */
export function byteRange(header: string | undefined, size: number): { start: number; end: number } | 'unsatisfiable' | null {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  if (m[1] === '') {
    const n = Number(m[2]);
    if (n === 0) return 'unsatisfiable';
    return { start: Math.max(0, size - n), end: size - 1 };
  }
  const start = Number(m[1]);
  const end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (start >= size || end < start) return 'unsatisfiable';
  return { start, end };
}
