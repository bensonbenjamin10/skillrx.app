import { ApiCallError } from '@skillrx/api-client';
import type { InkChangeBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { made, NO_STEPS, redo, undo, type LocalChange } from '../pen/steps';
import { parseBody, parseIndex, queueFrom, serializeBody, serializeIndex, shelfChanges } from './kept';
import { failureOf, judgeAnswer, MAX_TRIES, waitMs } from './policy';
import { batchOf, EMPTY_QUEUE, enqueue, newSends, unsendable, waitingFor, without, wireOf, type Send } from './queue';

const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const S = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const erase = (ids: string[], topic = 'fuo'): InkChangeBody => ({ topic, version: 2, step: 1, erase: ids });
const send = (id: string, step: number, applied = true, topic = 'fuo'): Send => ({ id, topic, step, applied });
const local = (id: string): LocalChange => ({ id, step: 1, applied: true, body: erase([S]), lines: [] });

describe('the queue', () => {
  it('keeps sends in the order made, one body per change, and sends a Redo exactly as first made with its step', () => {
    let q = enqueue(EMPTY_QUEUE, send(A, 1), erase([S]));
    q = enqueue(q, send(B, 1, true, 'other'), erase([S], 'other'));
    expect(q.sends.map((s) => s.id)).toEqual([A, B]);
    q = enqueue(q, send(A, 3), erase([S]));
    expect(wireOf(q, q.sends[0]!)).toEqual({ ...erase([S]), step: 3 });
    expect(waitingFor(q, 'fuo')).toBe(1);
  });

  it('a later step of a waiting change takes its place; one on its way is followed, never replaced', () => {
    let q = enqueue(EMPTY_QUEUE, send(A, 1), erase([S]));
    q = enqueue(q, send(B, 1), erase([S]));
    const undone = enqueue(q, send(A, 2, false), undefined);
    expect(undone.sends).toEqual([send(A, 2, false), send(B, 1)]);
    expect(undone.bodies.has(A)).toBe(false);
    expect(wireOf(undone, undone.sends[0]!)).toEqual({ topic: 'fuo', step: 2, applied: false });
    const flying = enqueue(q, send(A, 2, false), undefined, new Set([q.sends[0]!]));
    expect(flying.sends.map((s) => s.step)).toEqual([1, 1, 2]);
    expect(enqueue(q, send(A, 1), erase([S]))).toBe(q);
  });

  it('an applied send with no body is not queued; one whose body was lost is unsendable', () => {
    expect(enqueue(EMPTY_QUEUE, send(A, 1), undefined)).toBe(EMPTY_QUEUE);
    expect(unsendable({ sends: [send(A, 1)], bodies: new Map() })).toEqual([send(A, 1)]);
  });

  it('a sync carries at most 100 changes and stays inside the body limit', () => {
    let q = EMPTY_QUEUE;
    for (let i = 0; i < 120; i++) q = enqueue(q, send(`${String(i).padStart(8, '0')}-aaaa-4aaa-8aaa-aaaaaaaaaaaa`, 1), erase([S]));
    expect(batchOf(q).sends).toHaveLength(100);
    expect(batchOf(q, 100, 400).sends.length).toBeLessThan(5);
    expect(batchOf(q, 100, 1).sends).toHaveLength(1);
    expect(without(q, batchOf(q).sends).sends).toHaveLength(20);
  });

  it('step assignment: each new step of a change in the store is handed once', () => {
    let s = made(made(NO_STEPS, local(A)), local(B));
    const known = new Map<string, number>();
    const hand = () => newSends(s, known).map(({ send: x }) => (known.set(x.id, x.step), [x.id, x.step, x.applied]));
    expect(hand()).toEqual([[A, 1, true], [B, 1, true]]);
    expect(hand()).toEqual([]);
    s = undo(s);
    expect(hand()).toEqual([[B, 2, false]]);
    s = redo(s);
    expect(hand()).toEqual([[B, 3, true]]);
  });
});

describe('retries and answers', () => {
  it('again on no answer, 408, 429 and 5xx; final on any other 4xx', () => {
    expect(failureOf(new ApiCallError('NETWORK', 'x', 0, null))).toBe('again');
    expect(failureOf(new ApiCallError('RATE_LIMITED', 'x', 429, null))).toBe('again');
    expect(failureOf(new ApiCallError('INTERNAL', 'x', 503, null))).toBe('again');
    expect(failureOf(new ApiCallError('UNAUTHENTICATED', 'x', 401, null))).toBe('again');
    expect(failureOf(new ApiCallError('CONFLICT', 'x', 409, null))).toBe('final');
    expect(failureOf(new ApiCallError('VALIDATION_FAILED', 'x', 400, null))).toBe('final');
    expect([1, 2, 3, 4, 5, 9].map((n) => waitMs(n))).toEqual([1000, 2000, 4000, 8000, 16000, 30000]);
    expect(waitMs(1, new ApiCallError('RATE_LIMITED', 'x', 429, null, [], null, 60))).toBe(60000);
    expect(MAX_TRIES).toBe(5);
  });

  it('drops per id: added strokes not kept stop showing, `gone` hides, `already` is taken, a dropped erase or keep changes nothing', () => {
    const body = { topic: 'fuo', version: 2, step: 1, add: [{ id: A }, { id: B }], erase: [S] } as unknown as InkChangeBody;
    expect(judgeAnswer(body, { dropped: [{ id: A, why: 'limit' }, { id: B, why: 'already' }, { id: S, why: 'notFound' }] })).toEqual({ refused: [A], full: true, taken: false, why: { limit: 1, already: 1, notFound: 1 } });
    expect(judgeAnswer(null, { dropped: [{ id: S, why: 'gone' }] }).refused).toEqual([S]);
    expect(judgeAnswer(body, { dropped: [{ id: B, why: 'already' }] }).taken).toBe(true);
    expect(judgeAnswer(erase([S]), { dropped: [{ id: S, why: 'place' }] }).refused).toEqual([]);
  });
});

describe('kept on the device', () => {
  const D = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  it('reads back what it wrote for the same doctor only; bad entries are skipped', () => {
    const raw = serializeIndex(D, [send(A, 1), send(B, 2, false)]);
    expect(parseIndex(raw, D)).toEqual([send(A, 1), send(B, 2, false)]);
    expect(parseIndex(raw, A)).toEqual([]);
    expect(parseIndex('{"doctorId":"' + D + '","sends":[{"id":"x"},' + JSON.stringify(send(A, 1)) + ']}', D)).toEqual([send(A, 1)]);
    expect(parseIndex('nope', D)).toEqual([]);
    expect(parseBody(serializeBody(erase([S])))).toEqual(erase([S]));
    expect(parseBody('{"topic":"fuo"}')).toBeNull();
  });

  it('writes only the bodies that are new, and deletes the ones no longer needed', () => {
    const one = queueFrom([send(A, 1)], new Map([[A, erase([S])]]));
    const two = enqueue(enqueue(one, send(B, 1), erase([S])), send(A, 2, false), undefined);
    expect(shelfChanges(one, two)).toEqual({ put: [[B, erase([S])]], drop: [A] });
  });
});
