import { createClient } from '@skillrx/api-client';
import type { PublicNotes, PublicPathPreview, PublicPlansResponse } from '@skillrx/contracts';
import { codeOf, TIMEOUT_MS } from './read';
import { REFUSED, type PublicSource } from './source';
import { updatesVia } from './updates-source';

/** Next keeps a public read for five minutes (the route says it may be cached that long), then fetches it again. */
const REVALIDATE_SECONDS = 300;
/**
 * The default plan's words name days ("Tonight", "Mon") and a time left: a stored copy is served in an outage only
 * for an hour, then the planner says it is not loading.
 */
const PREVIEW_MAX_AGE_MS = 60 * 60 * 1000;

/** Only a GET may be cached. */
const cachedFetch: typeof fetch = (input, init) =>
  !init?.method || init.method === 'GET'
    ? fetch(input, { ...init, next: { revalidate: REVALIDATE_SECONDS } } as RequestInit)
    : fetch(input, init);

/**
 * The adapter: the public routes through the typed client. A failure is logged with its typed code; the page then
 * gets the last good answer this process saw (stale beats a missing price), or null before there was one. A plan for a
 * visitor's own choice has no stale answer: null, and the card keeps what it showed; a choice the API refuses is
 * REFUSED, not an outage.
 */
export function apiSource(
  apiUrl: string | null,
  client = apiUrl ? createClient({ baseUrl: apiUrl, fetch: cachedFetch, timeoutMs: TIMEOUT_MS, readRetries: 0 }) : null,
  updates = updatesVia(apiUrl),
): PublicSource {
  return {
    ...updates,
    async notes() {
      if (!client) return lastGood.notes;
      try {
        lastGood.notes = await client.publicSite.notes();
      } catch (e) {
        console.error(`website.notes_unavailable code=${codeOf(e)} stale=${lastGood.notes ? 'served' : 'none'}`);
      }
      return lastGood.notes;
    },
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
const lastGood: { plans: PublicPlansResponse | null; notes: PublicNotes | null; preview: PublicPathPreview | null; previewAt: number } = { plans: null, notes: null, preview: null, previewAt: 0 };
export const resetLastGood = () => {
  lastGood.plans = null;
  lastGood.notes = null;
  lastGood.preview = null;
  lastGood.previewAt = 0;
};
