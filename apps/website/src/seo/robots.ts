import type { MetadataRoute } from 'next';

/**
 * The AI search crawlers and the agents that fetch a page when a person asks an assistant, named so that a later
 * "block AI bots" default at a host or CDN can be seen to break something (Benson, 13 Dec 2026: be found in AI
 * search). Training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended) are a separate choice, Benson's;
 * today the `*` rule lets them in like everyone else.
 */
export const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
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
