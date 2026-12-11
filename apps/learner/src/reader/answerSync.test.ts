import { ApiCallError } from '@skillrx/api-client';
import type { AttemptResponse, PostAttemptBody } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { answerSync, type Outcome } from './answerSync';
import { parseWaiting, serializeWaiting, WAITING_CAP, withWaiting, withoutWaiting, type Waiting } from './waiting';

const w = (n: number, slug = 'heart-failure'): Waiting => ({
  slug,
  phase: 'note',
  questionId: `q-${n}`,
  attemptId: `00000000-0000-4000-8000-00000000000${n}`,
  chosen: 'A',
  confidence: 'sure',
  answeredAt: '2026-12-10T08:00:00.000Z',
});
const graded: AttemptResponse = {
  attempt: { questionId: 'q-1', phase: 'note', chosen: 'A', confidence: 'sure', correct: true, answeredAt: '2026-12-10T08:00:00.000Z' },
  correctOption: 'A',
  marks: [],
  misses: 0,
} as unknown as AttemptResponse;
const err = (code: string, status: number) => new ApiCallError(code as never, code, status, null);

/** The reader's answers as `useAnswers` keeps them, driven by a fake client. */
function harness(post: (slug: string, body: PostAttemptBody) => Promise<AttemptResponse>) {
  const state = new Map<string, Outcome | 'sending'>();
  const kept = new Set<string>();
  const limit = vi.fn();
  const postSpy = vi.fn(post);
  const sync = answerSync({
    post: postSpy,
    sending: (x) => state.set(x.questionId, 'sending'),
    settled: (x, o) => state.set(x.questionId, o),
    keep: (x) => kept.add(x.attemptId),
    release: (x) => kept.delete(x.attemptId),
    limit,
  });
  return { sync, state, kept, limit, postSpy };
}

describe('answers waiting on the device (useAnswers retryAll)', () => {
  it('resends each waiting answer once, with its original attempt id and answered time', async () => {
    const h = harness(async () => graded);
    await Promise.all([h.sync.resendAll([w(1), w(2)]), h.sync.resendAll([w(1), w(2)])]);
    expect(h.postSpy).toHaveBeenCalledTimes(2);
    expect(h.postSpy.mock.calls.map(([s, b]) => [s, b.attemptId, b.answeredAt])).toEqual([
      ['heart-failure', w(1).attemptId, w(1).answeredAt],
      ['heart-failure', w(2).attemptId, w(2).answeredAt],
    ]);
    expect([...h.state.values()]).toEqual(['done', 'done']);
    expect(h.kept.size).toBe(0);
  });

  it('stops at the first limit refusal and shows the limit once', async () => {
    const h = harness(async () => Promise.reject(err('METER_LIMIT', 402)));
    await h.sync.resendAll([w(1), w(2), w(3)]);
    expect(h.postSpy).toHaveBeenCalledTimes(1);
    expect(h.limit).toHaveBeenCalledTimes(1);
    expect(h.state.get('q-1')).toBe('limit');
    expect(h.state.has('q-2')).toBe(false);
  });

  it('leaves an answer whose topic is gone failed, lets it go, and never resends it by itself', async () => {
    const h = harness(async () => Promise.reject(err('NOT_FOUND', 404)));
    h.kept.add(w(1).attemptId);
    await h.sync.resendAll([w(1)]);
    await h.sync.resendAll([w(1)]);
    expect(h.postSpy).toHaveBeenCalledTimes(1);
    expect(h.state.get('q-1')).toBe('gone');
    expect(h.kept.size).toBe(0);
    expect(h.limit).not.toHaveBeenCalled();
  });

  it('keeps an answer that got no answer, for the next sync', async () => {
    const h = harness(async () => Promise.reject(err('NETWORK', 0)));
    await h.sync.resendAll([w(1)]);
    expect(h.state.get('q-1')).toBe('failed');
    expect(h.kept.has(w(1).attemptId)).toBe(true);
  });
});

describe('the waiting queue', () => {
  it('is capped, replaces a newer pick of the same question, and is only read back for its doctor', () => {
    let q: Waiting[] = [];
    for (let i = 1; i <= WAITING_CAP + 2; i++) q = withWaiting(q, { ...w(i % 10), questionId: `q-${i}` });
    expect(q).toHaveLength(WAITING_CAP);
    expect(q[0]!.questionId).toBe('q-3');
    q = withWaiting(q, { ...w(5), questionId: 'q-10', chosen: 'B' });
    expect(q.filter((x) => x.questionId === 'q-10')).toEqual([expect.objectContaining({ chosen: 'B' })]);
    q = withoutWaiting(q, { slug: 'heart-failure', phase: 'note', questionId: 'q-10' });
    expect(q).toHaveLength(WAITING_CAP - 1);
    const raw = serializeWaiting('doc-1', q);
    expect(raw.length).toBeLessThan(2048);
    expect(parseWaiting(raw, 'doc-1')).toEqual(q);
    expect(parseWaiting(raw, 'doc-2')).toEqual([]);
    expect(parseWaiting('{not json', 'doc-1')).toEqual([]);
  });
});
