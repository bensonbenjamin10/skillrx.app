import { ApiCallError } from '@skillrx/api-client';
import type { RecallAnswerResponse } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { isFinal, MAX_TRIES, ratingQueue, type DropCode, type RatingOutcome } from './ratingQueue';
import { KEPT_CAP } from './ratings';
import type { KeptRating } from './ratings';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const k = (n: number): KeptRating => ({ sessionId: id(1), cardId: id(100 + n), rating: 'gotIt', answerId: id(500 + n) });
const ok = (again = false) => ({ answer: {}, dueOn: '2026-12-14', again, remaining: 0, recorded: true }) as unknown as RecallAnswerResponse;
const err = (code: string, status: number) => new ApiCallError(code as never, code, status, null);

function harness(post: (k: KeptRating) => Promise<RecallAnswerResponse>, initial: KeptRating[] = []) {
  const saved: KeptRating[][] = [];
  const outcomes: Array<[string, RatingOutcome['kind']]> = [];
  const drops: Array<[string, DropCode]> = [];
  const postSpy = vi.fn(post);
  const q = ratingQueue({ post: postSpy, save: (i) => saved.push(i), settled: (x, o) => outcomes.push([x.answerId, o.kind]), dropped: (x, c) => drops.push([x.answerId, c]) }, initial);
  return { q, saved, outcomes, postSpy, drops };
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

  it('a rating the server keeps failing is let go after a few tries, with a typed code; offline never counts', async () => {
    let offline = true;
    const h = harness(async (x) => {
      if (offline) throw err('NETWORK', 0);
      if (x.answerId === id(501)) throw err('INTERNAL', 500);
      return ok();
    });
    await h.q.add(k(1));
    await h.q.add(k(2));
    for (let i = 0; i < 10; i++) await h.q.pump(); // offline: kept, however often it is tried
    expect(h.q.waiting()).toBe(2);
    offline = false;
    for (let i = 0; i < MAX_TRIES - 1; i++) await h.q.pump();
    expect(h.q.waiting()).toBe(2); // still trying
    await h.q.pump();
    expect(h.drops).toEqual([[id(501), 'RECALL_RATING_GAVE_UP']]);
    expect(h.outcomes.filter(([, o]) => o !== 'waiting')).toEqual([[id(501), 'gone'], [id(502), 'done']]);
    expect(h.q.waiting()).toBe(0);
  });

  it('SkillRx answering 503 (or 502, 504, 429) for good: the rating is kept however often it is resent, and goes once it is answered', async () => {
    let down = true;
    const h = harness(async () => {
      if (down) throw err('DEPENDENCY_UNAVAILABLE', 503);
      return ok();
    });
    await h.q.add(k(1));
    await h.q.add(k(2));
    // Every timer resend of a long outage (far more than MAX_TRIES of them): nothing is let go.
    for (let i = 0; i < MAX_TRIES * 20; i++) await h.q.pump();
    for (const s of [502, 504, 429, 408]) {
      down = false;
      const once = harness(async () => {
        throw err('X', s);
      });
      await once.q.add(k(9));
      for (let i = 0; i < MAX_TRIES * 3; i++) await once.q.pump();
      expect([s, once.q.waiting(), once.drops]).toEqual([s, 1, []]);
      down = true;
    }
    expect(h.q.waiting()).toBe(2);
    expect(h.drops).toEqual([]);
    expect(h.outcomes.every(([, o]) => o === 'waiting')).toBe(true);
    down = false;
    await h.q.pump();
    expect(h.q.waiting()).toBe(0);
    expect(h.outcomes.filter(([, o]) => o === 'done').map(([a]) => a)).toEqual([id(501), id(502)]);
  });

  it('a rating that cannot be sent at all (not a call failure) is let go at once and the line moves on', async () => {
    const h = harness(async (x) => {
      if (x.answerId === id(501)) throw new TypeError('bad');
      return ok();
    });
    await h.q.add(k(1));
    await h.q.add(k(2));
    expect(h.drops).toEqual([[id(501), 'RECALL_RATING_UNSENDABLE']]);
    expect(h.q.waiting()).toBe(0);
  });

  it('past the cap the oldest waiting rating goes, and says so', async () => {
    const h = harness(async () => {
      throw err('NETWORK', 0);
    });
    for (let i = 1; i <= KEPT_CAP + 1; i++) await h.q.add(k(i));
    expect(h.q.waiting()).toBe(KEPT_CAP);
    expect(h.drops).toEqual([[id(501), 'RECALL_RATING_OVER_CAP']]);
  });

  it('signed out: the line stops; a send in flight writes nothing back to the device', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const h = harness(async () => {
      await gate;
      return ok();
    });
    const sending = h.q.add(k(1));
    const before = h.saved.length;
    h.q.dispose();
    release();
    await sending;
    await h.q.add(k(2));
    expect(h.saved.length).toBe(before);
    expect(h.postSpy).toHaveBeenCalledTimes(1);
  });
});
