import { readConfig } from '../../src/config';

// Railway's health check. It fails while a required setting is missing, so such a deploy never takes traffic; the
// API's own state does not count (the page has its fallbacks).
export const dynamic = 'force-dynamic';

export function GET() {
  const { problems } = readConfig();
  const headers = { 'content-type': 'text/plain', 'cache-control': 'no-store' };
  if (problems.length) {
    console.error(`website.config_missing ${problems.join(',')}`);
    return new Response(`missing: ${problems.join(', ')}`, { status: 503, headers });
  }
  return new Response('ok', { headers });
}
