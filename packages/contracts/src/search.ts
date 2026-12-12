import { z } from 'zod';
import { Slug } from './content-blocks';
import { route } from './route';

/**
 * Search and Rx's grounding share one index of the live notes (ADR-0014). These are its admin routes: how far the
 * index is, and a reindex (drop vectors so the indexer embeds them again, e.g. after a model change or a vendor fix).
 */
export const SearchIndexStatus = z.object({
  /** The embedding model vectors are compared under. */
  model: z.string(),
  liveTopics: z.number().int().nonnegative(),
  indexedTopics: z.number().int().nonnegative(),
  passages: z.number().int().nonnegative(),
  /** Passages with a vector of `model`: findable by meaning. The rest are findable by keywords. */
  embedded: z.number().int().nonnegative(),
  waiting: z.number().int().nonnegative(),
  /** Passages the vendor refused several times; left until a reindex. */
  failing: z.number().int().nonnegative(),
});
export type SearchIndexStatus = z.infer<typeof SearchIndexStatus>;

export const SearchReindexBody = z.strictObject({ topic: Slug.optional() });
export type SearchReindexBody = z.infer<typeof SearchReindexBody>;
export const SearchReindexResponse = z.object({ reset: z.number().int().nonnegative(), status: SearchIndexStatus });
export type SearchReindexResponse = z.infer<typeof SearchReindexResponse>;

export const searchRoutes = {
  indexStatus: route({ method: 'GET', path: '/v1/admin/search/index', response: SearchIndexStatus, admin: true }),
  reindex: route({ method: 'POST', path: '/v1/admin/search/reindex', body: SearchReindexBody, response: SearchReindexResponse, admin: true }),
} as const;
