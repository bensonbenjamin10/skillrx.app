import { describe, expect, it } from 'vitest';
import { EXPO_BATCH, EXPO_RECEIPT_BATCH, ExpoPushAdapter } from './expo-push.adapter';

type Call = { url: string; init: RequestInit };
const msg = (n: number) => ({ to: `ExponentPushToken[t${n}]`, title: 'Your time with Rx', body: 'Today: IE · 18 min', data: { url: '/today' } });
const answering = (fn: (sent: unknown[]) => { status: number; body: unknown }, calls: Call[] = []): typeof fetch =>
  (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const r = fn(JSON.parse(String(init.body)) as unknown[]);
    return new Response(JSON.stringify(r.body), { status: r.status });
  }) as unknown as typeof fetch;

describe('ExpoPushAdapter', () => {
  it('posts JSON to Expo with a tap target, one ticket per message', async () => {
    const calls: Call[] = [];
    const a = new ExpoPushAdapter(null, answering((sent) => ({ status: 200, body: { data: sent.map(() => ({ status: 'ok', id: 'x' })) } }), calls));
    expect(await a.send([msg(1), msg(2)])).toEqual([{ ok: true, id: 'x' }, { ok: true, id: 'x' }]);
    expect(calls[0]!.url).toBe('https://exp.host/--/api/v2/push/send');
    const body = JSON.parse(String(calls[0]!.init.body)) as Array<Record<string, unknown>>;
    expect(body[0]).toMatchObject({ to: 'ExponentPushToken[t1]', data: { url: '/today' }, sound: 'default' });
    expect((calls[0]!.init.headers as Record<string, string>).authorization).toBeUndefined();
  });
  it('batches at Expo’s limit of 100 per request, keeping order', async () => {
    const calls: Call[] = [];
    const a = new ExpoPushAdapter('tok', answering((sent) => ({ status: 200, body: { data: sent.map(() => ({ status: 'ok' })) } }), calls));
    const r = await a.send(Array.from({ length: 250 }, (_, n) => msg(n)));
    expect(r).toHaveLength(250);
    expect(calls.map((c) => (JSON.parse(String(c.init.body)) as unknown[]).length)).toEqual([EXPO_BATCH, EXPO_BATCH, 50]);
    expect((calls[0]!.init.headers as Record<string, string>).authorization).toBe('Bearer tok');
  });
  it('maps per-message errors: DeviceNotRegistered, rate, the rest refused', async () => {
    const a = new ExpoPushAdapter(null, answering(() => ({
      status: 200,
      body: { data: [
        { status: 'error', message: 'not registered', details: { error: 'DeviceNotRegistered' } },
        { status: 'error', details: { error: 'MessageRateExceeded' } },
        { status: 'error', details: { error: 'MessageTooBig' } },
        { status: 'ok', id: 'y' },
      ] },
    })));
    expect(await a.send([msg(1), msg(2), msg(3), msg(4)])).toEqual([
      { ok: false, code: 'DEVICE_NOT_REGISTERED' },
      { ok: false, code: 'PUSH_RATE_LIMITED' },
      { ok: false, code: 'PUSH_REFUSED' },
      { ok: true, id: 'y' },
    ]);
  });
  it('a refused or failed request fails every message in it; unreachable is unavailable', async () => {
    expect(await new ExpoPushAdapter(null, answering(() => ({ status: 429, body: {} }))).send([msg(1)])).toEqual([{ ok: false, code: 'PUSH_RATE_LIMITED' }]);
    expect(await new ExpoPushAdapter(null, answering(() => ({ status: 503, body: {} }))).send([msg(1)])).toEqual([{ ok: false, code: 'PUSH_UNAVAILABLE' }]);
    expect(await new ExpoPushAdapter(null, answering(() => ({ status: 400, body: { errors: [{ code: 'VALIDATION_ERROR' }] } }))).send([msg(1)])).toEqual([{ ok: false, code: 'PUSH_REFUSED' }]);
    const down = (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
    expect(await new ExpoPushAdapter(null, down).send([msg(1), msg(2)])).toEqual([{ ok: false, code: 'PUSH_UNAVAILABLE' }, { ok: false, code: 'PUSH_UNAVAILABLE' }]);
  });
  it('reads receipts by ticket id: ok, typed failures, and leaves out the ones not ready', async () => {
    const calls: Call[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      const data = { a: { status: 'ok' }, b: { status: 'error', details: { error: 'DeviceNotRegistered' } }, c: { status: 'error', details: { error: 'InvalidCredentials' } } };
      return new Response(JSON.stringify({ data }), { status: 200 });
    }) as unknown as typeof fetch;
    const r = await new ExpoPushAdapter('tok', fetchImpl).receipts(['a', 'b', 'c', 'd']);
    expect(calls[0]!.url).toBe('https://exp.host/--/api/v2/push/getReceipts');
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({ ids: ['a', 'b', 'c', 'd'] });
    expect((calls[0]!.init.headers as Record<string, string>).authorization).toBe('Bearer tok');
    expect([...r.entries()]).toEqual([['a', { ok: true }], ['b', { ok: false, code: 'DEVICE_NOT_REGISTERED' }], ['c', { ok: false, code: 'PUSH_REFUSED' }]]);
  });
  it('asks for receipts at most 1000 ids at a time; a failed or unreachable request leaves its ids out', async () => {
    const sizes: number[] = [];
    let n = 0;
    const fetchImpl = (async (_url: string, init: RequestInit) => {
      const ids = (JSON.parse(String(init.body)) as { ids: string[] }).ids;
      sizes.push(ids.length);
      n += 1;
      if (n === 2) return new Response('{}', { status: 500 });
      if (n === 3) throw new TypeError('fetch failed');
      return new Response(JSON.stringify({ data: Object.fromEntries(ids.map((i) => [i, { status: 'ok' }])) }), { status: 200 });
    }) as unknown as typeof fetch;
    const ids = Array.from({ length: 2500 }, (_, i) => `t${i}`);
    const r = await new ExpoPushAdapter(null, fetchImpl).receipts(ids);
    expect(sizes).toEqual([EXPO_RECEIPT_BATCH, EXPO_RECEIPT_BATCH, 500]);
    expect(r.size).toBe(EXPO_RECEIPT_BATCH);
    expect(await new ExpoPushAdapter(null, fetchImpl).receipts([])).toEqual(new Map());
  });
});
