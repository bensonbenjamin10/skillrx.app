import type { MetadataRoute } from 'next';
import { readConfig, sitePaths } from '../src/config';

export const dynamic = 'force-dynamic';

/** The site's own pages. The app's pages are not here: they live at app.skillrx.app and are never indexed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = readConfig();
  return [
    { url: `${siteUrl}${sitePaths.home}`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}${sitePaths.plans}`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}${sitePaths.app}`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}${sitePaths.contact}`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}${sitePaths.terms}`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${siteUrl}${sitePaths.privacy}`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
