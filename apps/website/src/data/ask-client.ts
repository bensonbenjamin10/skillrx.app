import { DEMO_TIMEOUT_MS, type DemoReply } from './demo-reply';

/**
 * The browser's adapter for the demo (ADR-0020 §2): the question to the site's own /ask-demo route, never to the API.
 * Past 15 s, or on any failure, the card says Rx can't answer right now. Shape check only: the site's server has
 * already checked the API's answer against the contract.
 */
export async function askRx(question: string, signal?: AbortSignal, fetchImpl: typeof fetch = fetch): Promise<DemoReply> {
  const ctrl = new AbortController();
  signal?.addEventListener('abort', () => ctrl.abort());
  const timer = setTimeout(() => ctrl.abort(), DEMO_TIMEOUT_MS);
  try {
    const res = await fetchImpl('/ask-demo', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: ctrl.signal,
    });
    if (!res.ok) return { kind: 'unavailable' };
    const body = (await res.json()) as DemoReply;
    return body && typeof body === 'object' && ['answer', 'notInNote', 'limit', 'unavailable'].includes(body.kind) ? body : { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  } finally {
    clearTimeout(timer);
  }
}
