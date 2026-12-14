import { NextResponse, type NextRequest } from 'next/server';
import { appRedirect } from './src/app-paths';
import { readConfig } from './src/config';

/**
 * Two jobs on every request:
 * - The learner app's old addresses at skillrx.app go on to the app (src/app-paths.ts), permanently.
 * - Every response says whether search engines may index it: robots.txt alone is not enough, because a crawler that
 *   never fetches a page never sees its noindex tag (ADR-0020 §5). Only production sets SKILLRX_SITE_INDEXABLE=true.
 */
export function proxy(req: NextRequest) {
  const config = readConfig();
  const to = appRedirect(req.nextUrl.pathname, req.nextUrl.search, config.appUrl);
  const res = to ? NextResponse.redirect(to, 308) : NextResponse.next();
  if (!config.indexable) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = { matcher: '/((?!_next/|icon.svg|og.png).*)' };
