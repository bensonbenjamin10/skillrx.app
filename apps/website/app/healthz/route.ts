// Railway's health check: the site's own process answers, whatever the API's state (the page has its fallbacks).
export const dynamic = 'force-dynamic';

export function GET() {
  return new Response('ok', { headers: { 'content-type': 'text/plain', 'cache-control': 'no-store' } });
}
