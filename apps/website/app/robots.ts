import type { MetadataRoute } from 'next';
import { readConfig } from '../src/config';

export const dynamic = 'force-dynamic';

/** Only production is indexed (SKILLRX_SITE_INDEXABLE=true); staging asks every crawler to stay away. */
export default function robots(): MetadataRoute.Robots {
  return readConfig().indexable ? { rules: { userAgent: '*', allow: '/' } } : { rules: { userAgent: '*', disallow: '/' } };
}
