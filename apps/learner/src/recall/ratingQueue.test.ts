import { ApiCallError } from '@skillrx/api-client';
import type { RecallAnswerResponse } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { isFinal, ratingQueue, type RatingOutcome } from './ratingQueue';
import type { KeptRating } from './ratings';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const k = (n: number): KeptRating => ({ sessionId: id(1), cardId: id(100 + n), rating: 'gotIt', answerId: id(500 + n) });
const ok = (again = false) => ({ answer: {}, dueOn: '2026-12-14', again, remaining: 0, recorded: true }) as unknown as RecallAnswerResponse;
const err = (code: string, status: number) => new ApiCallError(code as never, code, status, null);

function harness(post: (k: KeptRating) => Promise<RecallAnswerResponse>, initial: KeptRating[] = []) {
  const saved: KeptRating[][] = [];
  const outcomes: Array<[string, RatingOutcome['kind']]> = [];
  const postSpy = vi.fn(post);
  const q = ratingQueue({ post: postSpy, save: (i) => saved.push(i), settled: (x, o) => outcomes.push([x.answerId, o.kind]) }, initial);
  return { q, saved, outcomes, postSpy };
}

describe('the line of recall ratings', () => {
  it('sends in the order given, keeps each on the device until the server answers, then lets it go', async () => {
    const h = harness(async () => ok());
    await h.q.add(k(1));
    await h.q.add(k(2));
    expect(h.postSpy.mock.calls.map(([x]) => x.answerId)).toEqual([id(501), id(502)]);
    expect(h.saved[0]).toEqual([k(1)]); // kept before it was sent
    expect(h.saved.at(-1)).toEqual([]);
    expect(h.q.waiting()).toBe(0);
  });

  it('offline: the first with no answer stops the line; back online, all go in order with their own ids, once', async () => {
    let online = false;
    const h = harness(async () => {
      if (!online) throw err('NETWORK', 0);
      return ok();
    });
    await h.q.add(k(1));
    await h.q.add(k(2));
    expect(h.q.items()).toEqual([k(1), k(2)]);
    expect(h.outcomes.every(([, o]) => o === 'waiting')).toBe(true);
    online = true;
    await h.q.pump();
    expect(h.q.waiting()).toBe(0);
    expect(h.outcomes.filter(([, o]) => o === 'done').map(([a]) => a)).toEqual([id(501), id(502)]);
  });

  it('a refusal that sending again cannot fix is let go and the line moves on; a server failure waits', async () => {
    const h = harness(async (x) => {
      if (x.answerId === id(501)) throw err('CONFLICT', 409);
      if (x.answerId === id(502)) throw err('INTERNAL', 500);
      return ok();
    });
    await h.q.add(k(1));
    await h.q.add(k(2));
    expect(h.outcomes).toEqual([[id(501), 'gone'], [id(502), 'waiting']]);
    expect(h.q.items()).toEqual([k(2)]);
    expect([isFinal(err('CARD_HELD_BACK', 409)), isFinal(err('NOT_FOUND', 404)), isFinal(err('UNAUTHENTICATED', 401)), isFinal(err('RATE_LIMITED', 429)), isFinal(new Error('x'))]).toEqual([true, true, false, false, false]);
  });

  it('ratings found on the device later join behind, once each; two pumps at once send each rating once', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const h = harness(async () => {
      await gate;
      return ok();
    }, [k(1)]);
    h.q.merge([k(1), k(2)]);
    expect(h.q.items()).toEqual([k(1), k(2)]);
    const a = h.q.pump();
    const b = h.q.pump();
    release();
    await Promise.all([a, b]);
    expect(h.postSpy).toHaveBeenCalledTimes(2);
  });
});
