import { ApiCallError } from '@skillrx/api-client';
import { WEBSITE_KEY_HEADER } from '@skillrx/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientIp, newVisitor, visitorFrom } from '../demo-request';
import { askRx } from './ask-client';
import { askAnswer } from './ask-route';
import { askDemoVia } from './ask-source';
import { ask, askNextOf, busy, settle, startThread } from './demo-thread';
import { SAMPLE_ANSWER } from './examples';
import type { PublicSource } from './source';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const notInNote = { missing: 'This note doesn’t cover how AKI is staged.', says: null, sources: [] };

describe('the demo thread', () => {
  it('starts on the stored answer with the full share, and takes every count from the server', () => {
    let t = startThread('q0', SAMPLE_ANSWER, 3);
    expect(t.left).toBe(3);
    expect(askNextOf(t)).toEqual(SAMPLE_ANSWER.askNext);
    const a = ask(t, 'q1');
    expect(busy(a.thread)).toBe(true);
    expect(askNextOf(a.thread)).toEqual([]);
    t = settle(a.thread, a.id, { kind: 'notInNote', notInNote, left: 2 });
    expect(t.left).toBe(2);
    expect(askNextOf(t)).toEqual(SAMPLE_ANSWER.askNext);
  });
  it('keeps the count when Rx cannot answer, and asks that turn again in place', () => {
    const a = ask(startThread('q0', SAMPLE_ANSWER, 3), 'q1');
    const t = settle(a.thread, a.id, { kind: 'unavailable' });
    expect(t.left).toBe(3);
    const again = ask(t, 'q1', a.id);
    expect(again.thread.turns).toHaveLength(2);
    expect(again.thread.turns[1]!.reply).toBe('pending');
  });
  it('drops the unanswered question at a limit and shows whose share ran out', () => {
    const a = ask(startThread('q0', SAMPLE_ANSWER, 3), 'q1');
    const t = settle(a.thread, a.id, { kind: 'limit', cap: 'shared', left: 3 });
    expect(t.turns).toHaveLength(1);
    expect(t.limit).toBe('shared');
    expect(askNextOf(t)).toEqual([]);
  });
});

describe('the demo adapter', () => {
  const body = { question: 'How is AKI staged?', visitor: 'v'.repeat(20), ip: '49.36.10.5' };
  it('is off with no key, and sends the key only on its own client', async () => {
    const make = vi.fn(() => ({ publicSite: { askDemo: async () => ({ state: 'notInNote', answer: null, notInNote, left: 1 }) } }));
    expect(await askDemoVia('https://api.test', null, make as never)(body)).toEqual({ kind: 'unavailable' });
    expect(make).not.toHaveBeenCalled();
    expect(await askDemoVia('https://api.test', 'k3y', make as never)(body)).toEqual({ kind: 'notInNote', notInNote, left: 1 });
    expect(make).toHaveBeenCalledWith(expect.objectContaining({ headers: { [WEBSITE_KEY_HEADER]: 'k3y' }, timeoutMs: 15_000 }));
  });
  it('turns a limit into whose share ran out, and every other failure into "can’t answer", never logging the question', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failWith = (e: unknown) => (() => ({ publicSite: { askDemo: async () => Promise.reject(e) } })) as never;
    const limit = new ApiCallError('DEMO_LIMIT', 'x', 429, null, [], null, 3600, 0, 'visitor');
    expect(await askDemoVia('https://a', 'k', failWith(limit))(body)).toEqual({ kind: 'limit', cap: 'visitor', left: 0 });
    for (const code of ['RATE_LIMITED', 'DEPENDENCY_UNAVAILABLE', 'TIMEOUT'] as const)
      expect(await askDemoVia('https://a', 'k', failWith(new ApiCallError(code, 'x', 503, null)))(body)).toEqual({ kind: 'unavailable' });
    expect(JSON.stringify(err.mock.calls)).not.toContain('AKI');
  });
});

describe('the site’s demo route', () => {
  const fake = (askDemo: PublicSource['askDemo']) => ({ askDemo }) as PublicSource;
  it('refuses a question that is not one, without calling the API', async () => {
    const call = vi.fn();
    expect((await askAnswer({ question: ' a ' }, { visitor: 'v'.repeat(16) }, fake(call))).status).toBe(400);
    expect((await askAnswer(null, { visitor: 'v'.repeat(16) }, fake(call))).status).toBe(400);
    expect(call).not.toHaveBeenCalled();
  });
  it('sends the trimmed question, the visitor and the address only when it has one', async () => {
    const call = vi.fn(async () => ({ kind: 'unavailable' as const }));
    await askAnswer({ question: '  Is it itchy? ', extra: 1 }, { visitor: 'v'.repeat(16) }, fake(call));
    expect(call).toHaveBeenLastCalledWith({ question: 'Is it itchy?', visitor: 'v'.repeat(16) });
    await askAnswer({ question: 'Is it itchy?' }, { visitor: 'v'.repeat(16), ip: '::1' }, fake(call));
    expect(call).toHaveBeenLastCalledWith({ question: 'Is it itchy?', visitor: 'v'.repeat(16), ip: '::1' });
  });
});

describe('who is asking', () => {
  it('reads the address only from the trusted header, never one the browser sets', () => {
    const h = new Headers({ 'x-forwarded-for': '1.2.3.4', 'x-real-ip': '49.36.10.5' });
    expect(clientIp(h, 'x-real-ip')).toBe('49.36.10.5');
    expect(clientIp(h, null)).toBeUndefined();
    expect(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4' }), 'x-real-ip')).toBeUndefined();
    expect(clientIp(new Headers({ 'x-real-ip': '1.2.3.4, 5.6.7.8' }), 'x-real-ip')).toBeUndefined();
  });
  it('makes a visitor id the API accepts, and keeps only one of that shape', () => {
    const v = newVisitor();
    expect(v).toMatch(/^[A-Za-z0-9_-]{16,64}$/);
    expect(newVisitor()).not.toBe(v);
    expect(visitorFrom(v)).toBe(v);
    expect(visitorFrom('short')).toBeNull();
    expect(visitorFrom('<script>alert(1)</script>xxxxxxxx')).toBeNull();
  });
});

describe('the browser’s demo client', () => {
  it('asks the site’s own route and gives up after 15 seconds', async () => {
    const f = vi.fn(async (_u: string, init: RequestInit) => new Promise<Response>((_r, reject) => init.signal!.addEventListener('abort', () => reject(new Error('aborted')))));
    vi.useFakeTimers();
    const p = askRx('q?', f as never);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await p).toEqual({ kind: 'unavailable' });
    expect(f.mock.calls[0]![0]).toBe('/ask-demo');
  });
  it('accepts only a reply of a known kind', async () => {
    expect(await askRx('q?', (async () => Response.json({ kind: 'hack' })) as never)).toEqual({ kind: 'unavailable' });
    expect(await askRx('q?', (async () => Response.json({ kind: 'limit', cap: 'visitor', left: 0 })) as never)).toEqual({ kind: 'limit', cap: 'visitor', left: 0 });
  });
});
