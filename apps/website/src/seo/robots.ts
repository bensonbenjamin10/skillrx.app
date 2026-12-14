import type { MetadataRoute } from 'next';

/**
 * Search and AI crawlers named on purpose (Benson, 13 Dec 2026: be found in AI search; and, on the card at 00:06 IST
 * 14 Dec, "Allow training too"): the AI search crawlers, the agents that fetch a page when a person asks an assistant,
 * and the training crawlers. Naming them makes a later "block AI bots" default at a host or CDN a visible change.
 */
export const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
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
