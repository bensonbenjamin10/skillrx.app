import { ApiCallError, createClient, type SkillRxClient } from '@skillrx/api-client';
import { WEBSITE_KEY_HEADER, type AskDemoBody } from '@skillrx/contracts';
import { DEMO_TIMEOUT_MS, type DemoReply } from './demo-reply';

/** The site's server gives up a second before the browser does, so a late answer is never charged unseen (review L2). */
const API_TIMEOUT_MS = DEMO_TIMEOUT_MS - 1_000;

type MakeClient = (opts: Parameters<typeof createClient>[0]) => Pick<SkillRxClient, 'publicSite'>;

const codeOf = (e: unknown): string => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'UNKNOWN');

/**
 * The demo's adapter (ADR-0021). The key rides only on this call: a client of its own, made per question, so the
 * cached public reads never carry it. Never cached (plain fetch, a POST). Every failure becomes a reply the card can
 * show; none throws. With no API or no key the demo is off: `unavailable`, and the page shows no field at all.
 */
export function askDemoVia(apiUrl: string | null, key: string | null, make: MakeClient = createClient) {
  return async (body: AskDemoBody): Promise<DemoReply> => {
    if (!apiUrl || !key) return { kind: 'unavailable' };
    const client = make({ baseUrl: apiUrl, timeoutMs: API_TIMEOUT_MS, headers: { [WEBSITE_KEY_HEADER]: key } });
    try {
      const r = await client.publicSite.askDemo(body);
      if (r.state === 'answer' && r.answer) return { kind: 'answer', answer: r.answer, left: r.left };
      if (r.state === 'notInNote' && r.notInNote) return { kind: 'notInNote', notInNote: r.notInNote, left: r.left };
      console.error('website.ask_demo_failed code=BAD_RESPONSE');
      return { kind: 'unavailable' };
    } catch (e) {
      if (e instanceof ApiCallError && e.code === 'DEMO_LIMIT' && e.cap) return { kind: 'limit', cap: e.cap, left: e.left ?? 0 };
      // The question is never logged (ADR-0021): only the code.
      console.error(`website.ask_demo_failed code=${codeOf(e)}`);
      return { kind: 'unavailable' };
    }
  };
}
