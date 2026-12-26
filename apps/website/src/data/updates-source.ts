import { createClient, type SkillRxClient } from '@skillrx/api-client';
import type { PublicUpdate, PublicUpdates } from '@skillrx/contracts';
import { codeOf, TIMEOUT_MS } from './read';
import { GONE, type PublicSource } from './source';

/**
 * How long the site keeps an update. An update can be withdrawn because it is unsafe, so it must leave the site: Next's
 * cached reads go on serving the last good answer when the new one is a 404, so these reads never use them. They are held
 * here instead, by this process, and what the API no longer has or cannot confirm is not shown (ADR-0047).
 */
export const UPDATES_HOLD_MS = 5 * 60_000;
/** More than the list ever has: past it the oldest is let go. */
const HELD_MAX = 100;

const held = new Map<string, { until: number; value: Promise<unknown> }>();
export const dropHeldUpdates = () => held.clear();

const fresh: typeof fetch = (input, init) => fetch(input, { ...init, cache: 'no-store' });

async function hold<T>(key: string, read: () => Promise<T>): Promise<T> {
  const was = held.get(key);
  if (was && was.until > Date.now()) return was.value as Promise<T>;
  held.delete(key);
  // The promise is held, so a page and its metadata ask the API once; a read that fails is not kept.
  const value = read();
  const mine = { until: Date.now() + UPDATES_HOLD_MS, value };
  held.set(key, mine);
  if (held.size > HELD_MAX) held.delete(held.keys().next().value!);
  value.catch(() => held.get(key) === mine && held.delete(key));
  return value;
}

export function updatesVia(
  apiUrl: string | null,
  client: SkillRxClient | null = apiUrl ? createClient({ baseUrl: apiUrl, fetch: fresh, timeoutMs: TIMEOUT_MS, readRetries: 0 }) : null,
): Pick<PublicSource, 'updates' | 'update'> {
  return {
    async updates() {
      if (!client) return null;
      try {
        return await hold<PublicUpdates>('all', () => client.publicSite.updates());
      } catch (e) {
        console.error(`website.updates_unavailable code=${codeOf(e)}`);
        return null;
      }
    },
    async update(slug) {
      if (!client) return null;
      try {
        return await hold<PublicUpdate>(`one ${slug}`, () => client.publicSite.update({ slug }));
      } catch (e) {
        // A name that breaks the slug rule is refused before the call; to a visitor it is a page that is not there.
        if (['NOT_FOUND', 'VALIDATION_FAILED'].includes(codeOf(e))) return GONE;
        console.error(`website.update_unavailable code=${codeOf(e)}`);
        return null;
      }
    },
  };
}
