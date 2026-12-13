import { cookies, headers } from 'next/headers';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { askAnswer } from '../../src/data/ask-route';
import { DEMO_COOKIE_MAX_AGE_S } from '../../src/data/demo-reply';
import { clientIp, DEMO_COOKIE, newVisitor, visitorFrom } from '../../src/demo-request';

export const dynamic = 'force-dynamic';

/**
 * The Ask Rx demo, for the page's own script (ADR-0020 §2, ADR-0021). The visitor's cookie is made here, at the first
 * question, never on page load. The site's server adds the key and the trusted address; the browser sends only the
 * question.
 */
export async function POST(req: Request) {
  const config = readConfig();
  if (!config.websiteKey || !config.apiUrl) return Response.json({ kind: 'unavailable' }, { status: 200, headers: NO_STORE });
  const jar = await cookies();
  const visitor = visitorFrom(jar.get(DEMO_COOKIE)?.value) ?? newVisitor();
  const raw: unknown = await req.json().catch(() => null);
  const ip = clientIp(await headers(), config.clientIpHeader);
  const { status, body } = await askAnswer(raw, { visitor, ip }, apiSource(config.apiUrl, undefined, config.websiteKey));
  jar.set(DEMO_COOKIE, visitor, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/ask-demo', maxAge: DEMO_COOKIE_MAX_AGE_S });
  return Response.json(body, { status, headers: NO_STORE });
}

const NO_STORE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
