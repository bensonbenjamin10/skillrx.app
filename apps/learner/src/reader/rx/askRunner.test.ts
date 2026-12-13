import { ApiCallError } from '@skillrx/api-client';
import { RX_ANSWER_WAIT_MS, type RxAsk, type RxAskBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { CANCEL_WAIT_MS, createAskRunner, GRACE_MS, POLL_MS, type AskApi, type Outcome } from './askRunner';

const ID = '7d3f2f0e-0000-4000-8000-000000000001';
const body: RxAskBody = { askId: ID, question: 'How do I tell?', topic: 'fuo', anchor: { block: 'b1' } };
const ask = (state: RxAsk['state']): RxAsk => ({ askId: ID, state, question: body.question, topic: null, version: 1, reading: [], answer: null, notInNote: null, check: null, noteChanged: false, left: 29, reported: false });

/** A server whose replies the test hands out one by one, and a clock the test moves. */
function world() {
  const calls: string[] = [];
  const waiting: Record<string, Array<{ ok: (a: RxAsk) => void; fail: (e: unknown) => void }>> = { ask: [], get: [], cancel: [] };
  const route = (name: 'ask' | 'get' | 'cancel') => () => {
    calls.push(name);
    return new Promise<{ ask: RxAsk }>((ok, fail) => waiting[name]!.push({ ok: (a) => ok({ ask: a }), fail }));
  };
  const api: AskApi = { ask: route('ask'), get: route('get'), cancel: route('cancel') };
  let t = 0;
  let timers: Array<{ at: number; fn: () => void }> = [];
  const clock = { now: () => t, later: (fn: () => void, ms: number) => { const x = { at: t + ms, fn }; timers.push(x); return () => { timers = timers.filter((y) => y !== x); }; } };
  const seen: Outcome[] = [];
  const runner = createAskRunner(api, clock, (_id, o) => seen.push(o));
  const flush = () => new Promise((r) => setTimeout(r, 0));
  return {
    calls, seen, runner, flush,
    reply: async (name: 'ask' | 'get' | 'cancel', a: RxAsk) => { waiting[name]!.shift()!.ok(a); await flush(); },
    fail: async (name: 'ask' | 'get' | 'cancel', e: unknown) => { waiting[name]!.shift()!.fail(e); await flush(); },
    tick: async (ms: number) => { t += ms; const due = timers.filter((x) => x.at <= t); timers = timers.filter((x) => x.at > t); due.forEach((x) => x.fn()); await flush(); },
  };
}

describe('one ask, from sending to its end', () => {
  it('reads, looks again every second, and shows the answer', async () => {
    const w = world();
    expect(w.runner.start(body)).toBe(true);
    expect(w.runner.start({ ...body, askId: 'other' })).toBe(false);
    await w.reply('ask', ask('reading'));
    await w.tick(POLL_MS);
    await w.reply('get', ask('reading'));
    await w.tick(POLL_MS);
    await w.reply('get', ask('answer'));
    expect(w.seen.map((o) => o.ask?.state)).toEqual(['reading', 'reading', 'answer']);
    expect(w.runner.busy()).toBe(false);
    expect(w.calls).toEqual(['ask', 'get', 'get']);
  });

  it('Stop while Rx reads stops it on the server and hears no more of it', async () => {
    const w = world();
    w.runner.start(body);
    await w.reply('ask', ask('reading'));
    expect(w.runner.stop()).toBe(ID);
    await w.tick(POLL_MS * 3);
    expect(w.calls).toEqual(['ask', 'cancel']);
    expect(w.seen).toHaveLength(1);
  });

  it('Stop before the server has the ask: it is stopped once the server answers, so it is not counted (review H1)', async () => {
    const w = world();
    w.runner.start(body);
    expect(w.runner.stop()).toBe(ID);
    expect(w.calls).toEqual(['ask']);
    await w.reply('ask', ask('reading'));
    expect(w.calls).toEqual(['ask', 'cancel']);
    expect(w.seen).toEqual([]);
  });

  it('a reply that never comes is stopped too, and the doctor is told Rx is busy (review M2)', async () => {
    const w = world();
    w.runner.start(body);
    await w.fail('ask', new ApiCallError('TIMEOUT', 'no reply', 0, null));
    expect(w.calls).toEqual(['ask', 'cancel']);
    expect(w.seen).toEqual([{ failure: 'busy' }]);
    expect(w.runner.busy()).toBe(false);
  });

  it('a refusal by the server is not cancelled: the day is used, or the line is gone', async () => {
    const w = world();
    w.runner.start(body);
    await w.fail('ask', new ApiCallError('RX_DAILY_LIMIT', 'used', 429, 't'));
    w.runner.start(body);
    await w.fail('ask', new ApiCallError('NOT_FOUND', 'gone', 404, 't'));
    expect(w.calls).toEqual(['ask', 'ask']);
    expect(w.seen).toEqual([{ failure: 'limit' }, { failure: 'gone' }]);
  });

  it('gives up a little after the server would: stops the ask and says Rx is busy', async () => {
    const w = world();
    w.runner.start(body);
    await w.reply('ask', ask('reading'));
    for (let t = 0; t < RX_ANSWER_WAIT_MS + GRACE_MS; t += POLL_MS) {
      await w.tick(POLL_MS);
      await w.reply('get', ask('reading'));
    }
    expect(w.calls.at(-1)).toBe('cancel');
    await w.reply('cancel', ask('unavailable'));
    expect(w.seen.at(-1)).toEqual({ failure: 'busy' });
    expect(w.runner.busy()).toBe(false);
  });

  it('an answer that landed as the app gave up was counted, so it is shown', async () => {
    const w = world();
    w.runner.start(body);
    await w.reply('ask', ask('reading'));
    for (let t = 0; t < RX_ANSWER_WAIT_MS + GRACE_MS; t += POLL_MS) {
      await w.tick(POLL_MS);
      await w.reply('get', ask('reading'));
    }
    await w.reply('cancel', ask('answer'));
    expect(w.seen.at(-1)?.ask?.state).toBe('answer');
  });

  it('a cancel that is slow does not hold "busy" back; an answer it brings later is still shown', async () => {
    const w = world();
    w.runner.start(body);
    await w.reply('ask', ask('reading'));
    for (let t = 0; t < RX_ANSWER_WAIT_MS + GRACE_MS; t += POLL_MS) {
      await w.tick(POLL_MS);
      await w.reply('get', ask('reading'));
    }
    await w.tick(CANCEL_WAIT_MS);
    expect(w.seen.at(-1)).toEqual({ failure: 'busy' });
    expect(w.runner.busy()).toBe(false);
    await w.reply('cancel', ask('answer'));
    expect(w.seen.at(-1)).toEqual({ ask: ask('answer'), failure: null });
  });

  it('a reply that does not match the contract may have been taken: it is stopped', async () => {
    const w = world();
    w.runner.start(body);
    await w.fail('ask', new ApiCallError('BAD_RESPONSE', 'response did not match its contract', 200, 't'));
    expect(w.calls).toEqual(['ask', 'cancel']);
  });

  it('a poll that fails is tried again; a late reply after Stop is dropped', async () => {
    const w = world();
    w.runner.start(body);
    await w.reply('ask', ask('reading'));
    await w.tick(POLL_MS);
    await w.fail('get', new Error('offline'));
    await w.tick(POLL_MS);
    w.runner.stop();
    await w.reply('get', ask('answer'));
    expect(w.seen.map((o) => o.ask?.state)).toEqual(['reading']);
  });
});
