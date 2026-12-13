import { createClient } from '@skillrx/api-client';
import type { PublicPathPreview, PublicPlansResponse } from '@skillrx/contracts';
import type { PublicSource } from './source';

/** Next keeps a public read for five minutes (the route says it may be cached that long), then fetches it again. */
const REVALIDATE_SECONDS = 300;
/** A page never waits longer than this for the API: past it, the section's last good answer or its fallback. */
const TIMEOUT_MS = 2_500;

/** Only a GET may be cached: a POST (the Ask Rx demo, later) must reach the server every time, for its cap. */
const cachedFetch: typeof fetch = (input, init) =>
  !init?.method || init.method === 'GET'
    ? fetch(input, { ...init, next: { revalidate: REVALIDATE_SECONDS } } as RequestInit)
    : fetch(input, init);

const codeOf = (e: unknown): string => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'UNKNOWN');

/**
 * The adapter: the public routes through the typed client. A failure is logged with its typed code; the page then
 * gets the last good answer this process saw (stale beats a missing price), or null before there was one. A plan for a
 * visitor's own choice has no stale answer: null, and the card keeps what it showed.
 */
export function apiSource(apiUrl: string | null, client = apiUrl ? createClient({ baseUrl: apiUrl, fetch: cachedFetch, timeoutMs: TIMEOUT_MS }) : null): PublicSource {
  return {
    async plans() {
      if (!client) {
        console.error('website.plans_unavailable code=NO_API_URL');
        return lastGood.plans;
      }
      try {
        lastGood.plans = await client.billing.publicPlans();
        return lastGood.plans;
      } catch (e) {
        console.error(`website.plans_unavailable code=${codeOf(e)} stale=${lastGood.plans ? 'served' : 'none'}`);
        return lastGood.plans;
      }
    },
    async pathPreview(choice) {
      if (!client) {
        console.error('website.preview_unavailable code=NO_API_URL');
        return choice ? null : lastGood.preview;
      }
      try {
        if (choice) return await client.publicSite.pathPreviewFor(choice);
        lastGood.preview = await client.publicSite.pathPreview();
        return lastGood.preview;
      } catch (e) {
        // A choice the catalogue refuses is the visitor's, not an outage: it has no stale answer to serve.
        console.error(`website.preview_unavailable code=${codeOf(e)}${choice ? '' : ` stale=${lastGood.preview ? 'served' : 'none'}`}`);
        return choice ? null : lastGood.preview;
      }
    },
  };
}

/** Per process. Reset between tests by `resetLastGood`. */
const lastGood: { plans: PublicPlansResponse | null; preview: PublicPathPreview | null } = { plans: null, preview: null };
export const resetLastGood = () => {
  lastGood.plans = null;
  lastGood.preview = null;
};
