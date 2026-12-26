import { isIP } from 'node:net';

/**
 * The visitor's address, from the one header the site's trusted proxy writes (config `clientIpHeader`), never one the
 * browser can set. Anything that is not a plain address is dropped: the API then answers nothing (the shared share).
 */
export function clientIp(headers: Headers, header: string | null): string | undefined {
  if (!header) return undefined;
  const v = headers.get(header)?.trim();
  return v && isIP(v) ? v : undefined;
}

/** The largest body the route reads: a choice or a number, so 4 KB is plenty. */
export const MAX_BODY_BYTES = 4096;

/**
 * Only the site's own page may send (review of PR 101, M1): the browser's `Sec-Fetch-Site` says same-origin, or, where a
 * browser sends none, `Origin` is the site's own; and the body is JSON. Another site's form or script cannot act
 * through its visitors.
 */
export function sameSite(headers: Headers, siteUrl: string): boolean {
  if (!(headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) return false;
  const fetchSite = headers.get('sec-fetch-site');
  if (fetchSite) return fetchSite === 'same-origin';
  const origin = headers.get('origin');
  const host = headers.get('host');
  return origin !== null && (origin === siteUrl || (host !== null && URL.canParse(origin) && new URL(origin).host === host));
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
