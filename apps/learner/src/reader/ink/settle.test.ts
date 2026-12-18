import { describe, expect, it } from 'vitest';
import { decodeInk } from './engine';
import { isStale, retriesLoad, settleBody, settleTaken, shownKey, withoutErased } from './settle';
import { TABLET, stroke } from './testInk';

const ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

describe('Delete and Keep it', () => {
  it('send one change: the note, the version on screen, step 1, and the strokes in erase or keep only', () => {
    expect(settleBody('fuo', 4, [ID], 'erase')).toEqual({ topic: 'fuo', version: 4, step: 1, erase: [ID] });
    expect(settleBody('fuo', 4, [ID], 'keep')).toEqual({ topic: 'fuo', version: 4, step: 1, keep: [ID] });
  });

  it('count as done only when nothing was dropped (M2)', () => {
    expect(settleTaken({ dropped: [] })).toBe(true);
    for (const why of ['place', 'noteChanged', 'notFound', 'invalid'] as const) expect(settleTaken({ dropped: [{ id: ID, why }] })).toBe(false);
    expect(settleTaken({ dropped: [{ id: ID, why: 'already' }] })).toBe(true);
  });
});

describe('loading the list', () => {
  it('asks again after a failure, but never for a note that is not live (404)', () => {
    expect(retriesLoad('NETWORK')).toBe(true);
    expect(retriesLoad('NOT_FOUND')).toBe(false);
  });

  it('is stale when judged on another version than the one on screen', () => {
    expect(isStale(5, 4)).toBe(true);
    expect(isStale(4, 4)).toBe(false);
  });

  it('takes an erased stroke off the screen at once', () => {
    const [a, b] = [stroke(), stroke()];
    expect(withoutErased(decodeInk([a, b], [TABLET]).lines, [a.id]).map((l) => l.id)).toEqual([b.id]);
  });

  it('holds her place only when what is on screen changes, never for an empty or unchanged answer (N4)', () => {
    const [a, b] = [stroke(), stroke({ block: 'b-b' })];
    const lines = decodeInk([a, b], [TABLET]).lines;
    // No ink, before or after, judged on any version: nothing changes on screen.
    expect(shownKey(null, false)).toBe('');
    expect(shownKey([], true)).toBe('');
    // The same strokes in another order: the same cards.
    expect(shownKey(lines, false)).toBe(shownKey([...lines].reverse(), false));
    // A stroke added or erased, one that no longer fits, or the list going stale: the cards change.
    expect(shownKey(lines, false)).not.toBe(shownKey(lines.slice(1), false));
    expect(shownKey(lines, false)).not.toBe(shownKey(decodeInk([{ ...a, fits: false }, b], [TABLET]).lines, false));
    expect(shownKey(lines, false)).not.toBe(shownKey(lines, true));
  });
});
