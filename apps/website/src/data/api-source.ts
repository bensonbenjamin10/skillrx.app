import { createClient } from '@skillrx/api-client';
import type { PublicPlansResponse } from '@skillrx/contracts';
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
 * gets the last good answer this process saw (stale beats a missing price), or null before there was one.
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
  };
}

/** Per process. Reset between tests by `resetLastGood`. */
const lastGood: { plans: PublicPlansResponse | null } = { plans: null };
export const resetLastGood = () => {
  lastGood.plans = null;
};
