import type { MetadataRoute } from 'next';
import { readConfig, sitePaths } from '../src/config';
import { apiSource } from '../src/data/api-source';

export const dynamic = 'force-dynamic';

/** The site's own pages, every live daily update among them. The app's pages are not here: they live at app.skillrx.app and are never indexed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl, apiUrl } = readConfig();
  const updates = (await apiSource(apiUrl).updates())?.updates ?? [];
  return [
    { url: `${siteUrl}${sitePaths.home}`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}${sitePaths.notes}`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}${sitePaths.updates}`, changeFrequency: 'daily', priority: 0.9 },
    ...updates.map((u) => ({ url: `${siteUrl}${sitePaths.updates}/${u.slug}`, lastModified: u.publishedAt, priority: 0.7 })),
    { url: `${siteUrl}${sitePaths.plans}`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}${sitePaths.app}`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}${sitePaths.contact}`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}${sitePaths.terms}`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${siteUrl}${sitePaths.privacy}`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
