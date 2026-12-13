import type { MetadataRoute } from 'next';

/**
 * Search and AI crawlers named on purpose, so a later "block AI training" default at a host or CDN does not quietly
 * shut SkillRx out of AI answers (Benson, 13 Dec 2026: be found in AI search). Each may read every page but the site's
 * own plumbing.
 */
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
] as const;

const PLUMBING = ['/plan-preview/', '/healthz'];

/** Only production is indexed (SKILLRX_SITE_INDEXABLE=true); staging asks every crawler to stay away. */
export function robotsFor(indexable: boolean, siteUrl: string): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PLUMBING },
      { userAgent: [...AI_CRAWLERS], allow: '/', disallow: PLUMBING },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
