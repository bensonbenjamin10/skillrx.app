import type { MetadataRoute } from 'next';
import { readConfig } from '../src/config';
import { robotsFor } from '../src/seo/robots';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const { indexable, siteUrl } = readConfig();
  return robotsFor(indexable, siteUrl);
}
