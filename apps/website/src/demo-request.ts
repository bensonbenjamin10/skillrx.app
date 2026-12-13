import { isIP } from 'node:net';
import { DEMO_COOKIE } from './data/demo-reply';

const VISITOR = /^[A-Za-z0-9_-]{16,64}$/;

/** The visitor's id from the demo cookie, if it is one the site made; null means make one. */
export const visitorFrom = (cookie: string | undefined): string | null => (cookie && VISITOR.test(cookie) ? cookie : null);

/** A new visitor id: 24 random bytes as base64url (32 characters), from the platform's secure random source. */
export const newVisitor = (): string => Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url');

/**
 * The visitor's address, from the one header the site's trusted proxy writes (config `clientIpHeader`), never one the
 * browser can set. Anything that is not a plain address is dropped: the API then answers nothing (shared cap).
 */
export function clientIp(headers: Headers, header: string | null): string | undefined {
  if (!header) return undefined;
  const v = headers.get(header)?.trim();
  return v && isIP(v) ? v : undefined;
}

export { DEMO_COOKIE };

/** The largest body the route reads: a question is at most 300 characters, so 4 KB is plenty. */
export const MAX_BODY_BYTES = 4096;

/**
 * Only the site's own page may ask (review of PR 101, M1): the browser's `Sec-Fetch-Site` says same-origin, or, where a
 * browser sends none, `Origin` is the site's own; and the body is JSON. Another site's form or script cannot spend the
 * day's answers through its visitors.
 */
export function sameSite(headers: Headers, siteUrl: string): boolean {
  if (!(headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) return false;
  const fetchSite = headers.get('sec-fetch-site');
  if (fetchSite) return fetchSite === 'same-origin';
  const origin = headers.get('origin');
  const host = headers.get('host');
  return origin !== null && (origin === siteUrl || (host !== null && new URL(origin).host === host));
}

/** The body as JSON, or null when it is too big or not JSON; never reads past the limit. */
export async function readJson(req: Request): Promise<unknown> {
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return null;
  const text = await req.text().catch(() => '');
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}
