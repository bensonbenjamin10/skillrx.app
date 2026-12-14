import type { WaitReply } from './reply';

const KINDS = new Set(['listed', 'left', 'busy', 'full', 'invalid', 'unavailable']);

/**
 * The page's one way to the waitlist: the site's own routes, never the API (ADR-0020 §2). The browser sends the number
 * and, to join, the specialty and its own tick; the site adds the rest. Anything unexpected is `unavailable`.
 */
export async function sendWait(path: '/waitlist' | '/waitlist/leave', body: Record<string, unknown>): Promise<WaitReply> {
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as { kind?: unknown } | null;
    return data && typeof data.kind === 'string' && KINDS.has(data.kind) ? (data as WaitReply) : { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  }
}
