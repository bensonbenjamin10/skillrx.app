import { ApiCallError, createClient, type SkillRxClient } from '@skillrx/api-client';
import { WEBSITE_KEY_HEADER, type WaitlistJoinBody, type WaitlistLeaveBody } from '@skillrx/contracts';
import type { WaitReply } from './reply';

const TIMEOUT_MS = 8_000;

type MakeClient = (opts: Parameters<typeof createClient>[0]) => Pick<SkillRxClient, 'publicSite'>;

const codeOf = (e: unknown): string => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'UNKNOWN');

/**
 * The waitlist's adapter (ADR-0022). As with the demo, the key rides only on these calls, on a client of their own,
 * never cached. Every failure becomes a reply the page can show; none throws. The number is never logged, only codes.
 */
export function waitlistVia(apiUrl: string | null, key: string | null, make: MakeClient = createClient) {
  const client = () => (apiUrl && key ? make({ baseUrl: apiUrl, timeoutMs: TIMEOUT_MS, headers: { [WEBSITE_KEY_HEADER]: key } }) : null);
  async function call(what: 'join' | 'leave', run: (c: Pick<SkillRxClient, 'publicSite'>) => Promise<{ state: 'listed' | 'left' }>): Promise<WaitReply> {
    const c = client();
    if (!c) return { kind: 'unavailable' };
    try {
      const r = await run(c);
      return { kind: r.state };
    } catch (e) {
      if (e instanceof ApiCallError && e.code === 'RATE_LIMITED') return { kind: e.cap === 'shared' ? 'full' : 'busy' };
      if (e instanceof ApiCallError && e.code === 'VALIDATION_FAILED') return { kind: 'invalid' };
      console.error(`website.waitlist_${what}_failed code=${codeOf(e)}`);
      return { kind: 'unavailable' };
    }
  }
  return {
    join: (body: WaitlistJoinBody) => call('join', (c) => c.publicSite.waitlistJoin(body)),
    leave: (body: WaitlistLeaveBody) => call('leave', (c) => c.publicSite.waitlistLeave(body)),
  };
}
