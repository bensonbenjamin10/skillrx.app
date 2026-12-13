import { NextResponse } from 'next/server';
import { readConfig } from './src/config';

/**
 * Every response says whether search engines may index it: robots.txt alone is not enough, because a crawler that
 * never fetches a page never sees its noindex tag (ADR-0020 §5). Only production sets SKILLRX_SITE_INDEXABLE=true.
 */
export function proxy() {
  const res = NextResponse.next();
  if (!readConfig().indexable) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}
