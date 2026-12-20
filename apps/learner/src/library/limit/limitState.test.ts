import type { Meter } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { heldMeter, keepDay, keepMeter, knownDay } from '../../meter/lastMeter';
import { LIMIT_HOLD_MS, RESET_GRACE_MS, type LimitDay } from '../../meter/limitView';
import { focusState, gateMove, holdsForLimit, roundState, seedState, shownLimit, type LimitState } from './limitState';

const now = Date.parse('2026-12-16T20:00:00Z');
const reset = '2026-12-16T22:30:00Z';
const limit = { state: 'limit', allowanceSeconds: 900, remainingSeconds: 0, resetsAt: reset } as Meter;
const free = { state: 'free', allowanceSeconds: 900, remainingSeconds: 600, resetsAt: reset } as Meter;
const day: LimitDay = { due: 8 };
/** Billing's word from the Library's rows (R1-186): the taster `fuo` is not metered; anything else is. */
const metered = (slug: string) => slug !== 'fuo';
const ready = (meter: Meter | null, d: LimitDay = day): LimitState => ({ phase: 'ready', meter, day: d });

describe('the notes list’s first frame (review H2)', () => {
  it('draws at once from a shared meter that holds, with the count at the limit', () => {
    expect(seedState(limit, day)).toEqual(ready(limit));
    expect(seedState(free, null)).toEqual({ phase: 'ready', meter: free, day: null });
  });
  it('holds its skeleton with no meter, or a limit without the count', () => {
    expect(seedState(null, day).phase).toBe('unknown');
    expect(seedState(limit, null).phase).toBe('unknown');
    expect(shownLimit(seedState(limit, null))).toBeNull();
  });
  it('back in focus: a meter that holds is drawn at once; otherwise what was drawn stays and taps wait', () => {
    expect(focusState(ready(free), limit, day)).toEqual(ready(limit));
    expect(focusState(ready(free), null, day)).toEqual({ ...ready(free), phase: 'holding' });
    expect(focusState(seedState(null, null), null, null).phase).toBe('unknown');
  });
});

describe('one round of reads: the meter and Today together (review H2)', () => {
  const unknown = seedState(null, null);
  it('the meter at the limit waits for Today, then draws chips and the panel at once', () => {
    expect(roundState(unknown, { meter: limit, capped: false }, now)).toBeNull();
    expect(roundState(unknown, { meter: limit, day, capped: false }, now)).toEqual(ready(limit));
  });
  it('Today first changes nothing until the meter answers', () => {
    expect(roundState(unknown, { day, capped: false }, now)).toBeNull();
  });
  it('a meter with free reading left draws without waiting for Today', () => {
    expect(roundState(unknown, { meter: free, capped: false }, now)).toEqual({ phase: 'ready', meter: free, day: null });
  });
  it('a failed Today at the limit counts no cards', () => {
    expect(roundState(unknown, { meter: limit, day: 'failed', capped: false }, now)).toEqual(ready(limit, { due: 0 }));
  });
  it('a meter that could not be read first changes nothing: the list as it is', () => {
    expect(roundState(unknown, { meter: 'failed', day, capped: false }, now)).toEqual({ phase: 'ready', meter: null, day });
  });
  it('a failed re-read keeps a known limit whose reset is ahead (L2), but not one past it', () => {
    expect(roundState(ready(limit), { meter: 'failed', day, capped: false }, now)?.meter).toBe(limit);
    expect(roundState(ready(limit), { meter: 'failed', day, capped: false }, Date.parse(reset) + 1)?.meter).toBeNull();
  });
  it(`after ${LIMIT_HOLD_MS} ms the list draws what it knows and frees the taps`, () => {
    expect(roundState(unknown, { capped: true }, now)).toEqual({ phase: 'ready', meter: null, day: null });
    expect(roundState({ ...ready(limit), phase: 'holding' }, { capped: true }, now)).toEqual(ready(limit));
    expect(roundState(unknown, { meter: limit, capped: true }, now)).toEqual(ready(limit, { due: 0 }));
    expect(roundState(ready(limit), { capped: true }, now)).toBeNull();
  });
  it('the count is read fresh each focus (M4): Recall goes once the cards are done', () => {
    expect(roundState(ready(limit), { meter: limit, day: { due: 0 }, capped: false }, now)).toEqual(ready(limit, { due: 0 }));
  });
});

describe('a tap on a note (rule 3, the gate)', () => {
  it('waits while the list is not known: never the note first', () => {
    expect(gateMove(seedState(null, null), 'mitral', now)).toBe('hold');
    expect(gateMove({ ...ready(limit), phase: 'holding' }, 'mitral', now)).toBe('hold');
  });
  it('at the limit opens the limit sheet for a metered note, and a note billing does not meter opens (R1-186)', () => {
    expect(gateMove(ready(limit), 'mitral', now, true, metered)).toBe('limit');
    expect(gateMove(ready(limit), 'fuo', now, true, metered)).toBe('open');
  });
  it('at the limit a note no Library row has named is held: the app never promises free reading', () => {
    expect(gateMove(ready(limit), 'not-loaded', now, true, metered)).toBe('limit');
    expect(gateMove(ready(limit), 'fuo', now)).toBe('limit');
  });
  it('a plan holder: no note is metered and the meter is not at the limit, so nothing is held', () => {
    const plan = { ...limit, state: 'unlimited' } as Meter;
    expect(gateMove(ready(plan), 'mitral', now, true, () => false)).toBe('open');
    expect(gateMove(ready(plan), 'not-loaded', now, true, metered)).toBe('open');
  });
  it('opens the note with free reading left, a plan, or a meter not known', () => {
    expect(gateMove(ready(free), 'mitral', now)).toBe('open');
    expect(gateMove(ready({ ...limit, state: 'unlimited' }), 'mitral', now)).toBe('open');
    expect(gateMove(ready(null), 'mitral', now)).toBe('open');
  });
  it('just past the reset the note opens; later, a limit the server still says holds (clock skew, L1)', () => {
    const at = Date.parse(reset);
    expect(gateMove(ready(limit), 'mitral', at + 1_000)).toBe('open');
    expect(gateMove(ready(limit), 'mitral', at + RESET_GRACE_MS + 1)).toBe('limit');
  });
});

describe('a tap at the limit waits for the plans read ahead (R1-179 follow-up)', () => {
  it('holds a held note until the plans are back, then opens the limit sheet', () => {
    const s = { phase: 'ready', meter: limit, day } as LimitState;
    expect(gateMove(s, 'dka', now, false)).toBe('hold');
    expect(gateMove(s, 'dka', now, true)).toBe('limit');
  });
  it('never holds a note that opens: one not metered, free reading, or just past the reset', () => {
    expect(gateMove({ phase: 'ready', meter: limit, day } as LimitState, 'fuo', now, false, metered)).toBe('open');
    expect(gateMove({ phase: 'ready', meter: free, day: null } as LimitState, 'dka', now, false)).toBe('open');
    expect(gateMove({ phase: 'ready', meter: limit, day } as LimitState, 'dka', Date.parse(reset) + 1000, false)).toBe('open');
  });
});

describe('a part opened again draws its kept page only when the limit is known (RCA build 4, review HIGH-1)', () => {
  const who = 'doc-high1';
  const opened = Date.parse('2026-12-16T19:00:00Z');
  /** The frames a part shows from its first frame on: what it draws, and the limit above its rows. */
  const frame = (s: LimitState) => (holdsForLimit(true, s.phase !== 'unknown') ? 'shapes' : `rows, limit ${shownLimit(s) ? 'on' : 'off'}`);

  it('a kept part whose meter has expired holds its shapes, then draws once with the limit: nothing drawn and then moved', () => {
    // The short meter: lastFive with 1 s left, read 5 s before the part is opened again.
    keepMeter(who, { state: 'lastFive', allowanceSeconds: 900, remainingSeconds: 1, resetsAt: reset } as Meter, opened);
    keepDay(who, day);
    const first = seedState(heldMeter(who, opened + 5000), knownDay(who));
    // The meter answers "limit".
    const next = roundState(first, { meter: limit, day, capped: false }, opened + 5600);
    expect(next).not.toBeNull();
    expect([frame(first), frame(next as LimitState)]).toEqual(['shapes', 'rows, limit on']);
  });

  it('on a weak line the hold runs out and the rows draw with what is known; the reader holds the limit', () => {
    const first = seedState(null, day);
    const capped = roundState(first, { capped: true }, now + LIMIT_HOLD_MS) as LimitState;
    expect([frame(first), frame(capped)]).toEqual(['shapes', 'rows, limit off']);
  });

  it('a kept part whose meter still holds draws at once, with its limit (or none) in the first frame', () => {
    keepMeter(who, free, opened);
    expect(frame(seedState(heldMeter(who, opened + 5000), knownDay(who)))).toBe('rows, limit off');
    keepMeter(who, limit, opened);
    expect(frame(seedState(heldMeter(who, opened + 5000), knownDay(who)))).toBe('rows, limit on');
  });

  it('holds only a ready page while the limit is unknown', () => {
    expect(holdsForLimit(true, false)).toBe(true);
    expect(holdsForLimit(true, true)).toBe(false);
    // Nothing loaded yet: the load's own shapes, not the limit's.
    expect(holdsForLimit(false, false)).toBe(false);
  });

  it('a tap before the meter answers waits for it', () => {
    expect(gateMove(seedState(null, null), 'aki', now)).toBe('hold');
  });
});
