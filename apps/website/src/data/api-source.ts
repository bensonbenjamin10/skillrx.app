import { createClient } from '@skillrx/api-client';
import type { PublicPathPreview, PublicPlansResponse } from '@skillrx/contracts';
import { askDemoVia } from './ask-source';
import { REFUSED, type PublicSource } from './source';

/** Next keeps a public read for five minutes (the route says it may be cached that long), then fetches it again. */
const REVALIDATE_SECONDS = 300;
/** A page never waits longer than this for the API (one try, no retries): past it, the section's last good answer or its fallback. */
const TIMEOUT_MS = 2_500;
/**
 * The default plan's words name days ("Tonight", "Mon") and a time left: a stored copy is served in an outage only
 * for an hour, then the labelled example stands in.
 */
const PREVIEW_MAX_AGE_MS = 60 * 60 * 1000;

/** Only a GET may be cached: a POST (the Ask Rx demo, later) must reach the server every time, for its cap. */
const cachedFetch: typeof fetch = (input, init) =>
  !init?.method || init.method === 'GET'
    ? fetch(input, { ...init, next: { revalidate: REVALIDATE_SECONDS } } as RequestInit)
    : fetch(input, init);

const codeOf = (e: unknown): string => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'UNKNOWN');

/**
 * The adapter: the public routes through the typed client. A failure is logged with its typed code; the page then
 * gets the last good answer this process saw (stale beats a missing price), or null before there was one. A plan for a
 * visitor's own choice has no stale answer: null, and the card keeps what it showed; a choice the API refuses is
 * REFUSED, not an outage.
 */
export function apiSource(
  apiUrl: string | null,
  client = apiUrl ? createClient({ baseUrl: apiUrl, fetch: cachedFetch, timeoutMs: TIMEOUT_MS, readRetries: 0 }) : null,
  websiteKey: string | null = null,
): PublicSource {
  return {
    askDemo: askDemoVia(apiUrl, websiteKey),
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
    async pathPreview() {
      const fresh = () => (lastGood.preview && Date.now() - lastGood.previewAt < PREVIEW_MAX_AGE_MS ? lastGood.preview : null);
      if (!client) {
        console.error('website.preview_unavailable code=NO_API_URL');
        return fresh();
      }
      try {
        lastGood.preview = await client.publicSite.pathPreview();
        lastGood.previewAt = Date.now();
        return lastGood.preview;
      } catch (e) {
        console.error(`website.preview_unavailable code=${codeOf(e)} stale=${fresh() ? 'served' : 'none'}`);
        return fresh();
      }
    },
    async pathPreviewFor(choice) {
      if (!client) return null;
      try {
        return await client.publicSite.pathPreviewFor(choice);
      } catch (e) {
        if (codeOf(e) === 'VALIDATION_FAILED') return REFUSED;
        console.error(`website.preview_unavailable code=${codeOf(e)} choice=yes`);
        return null;
      }
    },
  };
}

/** Per process. Reset between tests by `resetLastGood`. */
const lastGood: { plans: PublicPlansResponse | null; preview: PublicPathPreview | null; previewAt: number } = { plans: null, preview: null, previewAt: 0 };
export const resetLastGood = () => {
  lastGood.plans = null;
  lastGood.preview = null;
  lastGood.previewAt = 0;
};
