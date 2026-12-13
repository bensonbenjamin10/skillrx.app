import { cookies, headers } from 'next/headers';
import { readConfig } from '../../src/config';
import { CONSENT_COOKIE, CONSENT_MAX_AGE_S, parseConsent } from '../../src/consent';
import { readJson, sameSite } from '../../src/demo-request';

export const dynamic = 'force-dynamic';

/**
 * Writes the visitor's cookie choice from the server, so it lasts its 180 days: Safari keeps a cookie written by the
 * page's script for 7 days at most (review of PR 105, M4). The page writes it too, so the choice applies at once.
 * Readable by the page (not httpOnly): a later tag loader checks it before loading anything.
 */
export async function POST(req: Request) {
  const config = readConfig();
  if (!config.adMeasurement) return Response.json({ error: 'NOT_FOUND' }, { status: 404, headers: NO_STORE });
  if (!sameSite(await headers(), config.siteUrl)) return Response.json({ error: 'FORBIDDEN' }, { status: 403, headers: NO_STORE });
  const raw = await readJson(req);
  const choice = parseConsent(raw && typeof raw === 'object' ? (raw as { choice?: unknown }).choice as string : null);
  if (!choice) return Response.json({ error: 'BAD_REQUEST' }, { status: 400, headers: NO_STORE });
  (await cookies()).set(CONSENT_COOKIE, choice, {
    httpOnly: false, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: CONSENT_MAX_AGE_S,
  });
  return Response.json({ choice }, { status: 200, headers: NO_STORE });
}

const NO_STORE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
