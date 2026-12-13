import { createClient } from '@skillrx/api-client';
import type { PublicSource } from './source';

/** Next keeps a public read for five minutes (the route says it may be cached that long), then fetches it again. */
const REVALIDATE_SECONDS = 300;

const cachedFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, next: { revalidate: REVALIDATE_SECONDS } } as RequestInit);

/** The adapter: the public routes through the typed client. A failure is logged with its typed code and read as null. */
export function apiSource(apiUrl: string | null): PublicSource {
  const api = apiUrl ? createClient({ baseUrl: apiUrl, fetch: cachedFetch, timeoutMs: 5_000 }) : null;
  return {
    async plans() {
      if (!api) return null;
      try {
        return await api.billing.publicPlans();
      } catch (e) {
        const code = e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'UNKNOWN';
        console.error(`website.plans_unavailable code=${code}`);
        return null;
      }
    },
  };
}
