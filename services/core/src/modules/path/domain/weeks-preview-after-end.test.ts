import { describe, expect, it } from 'vitest';
import { NO_WEEKS, type StoredWeeks } from './weeks';
import { previewOf } from './weeks-preview';
import { ask, see, world } from './weeks-preview.fixture';

/** Days set after the last unread topic, and changes with nothing left to read: nothing moves, and Apply keeps them (D-75). */
describe('a change after the path’s end, or with nothing left to read', () => {
  it('days off after the path ends are already free, and Apply keeps them (D-75)', () => {
    const body = { days: [{ from: '2026-12-28', to: '2026-12-31', minutes: 0 as const }], first: null };
    const p = see(body);
    expect(p).toMatchObject({ changed: true, reason: null, moves: [], movesSummary: null, alternative: null, settings: { days: [{ from: '2026-12-28', to: '2026-12-31', minutes: 0 }] } });
    expect(p.line).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already free. Apply keeps them off if your path runs longer.');
    expect(p.effect).toMatchObject({ finishBefore: '2026-12-24', finishAfter: '2026-12-24' });
    expect(p.effect.tiles[0]).toEqual({ label: 'Path done', was: null, value: 'Thu 24 Dec', note: 'Unchanged' });
    // The last week that holds topics has one of them (weeks run from the day the plan began): its count stays, its set days differ.
    expect(p.afterWeeks.map((w) => [w.from, w.total])).toEqual([['2026-12-22', 6]]);
    expect(p.afterWeeks[0]!.set).toMatch(/off/);
    // One day: "is", "it". Before the preview there is no Apply to speak of.
    expect(see({ days: [{ date: '2026-12-28', minutes: 0 }], first: null }).line).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 Dec is already free. Apply keeps it off if your path runs longer.');
    const q2 = see(body, { step: 'minutes', days: [{ from: '2026-12-28', to: '2026-12-31' }] });
    expect(q2.variants![0]).toMatchObject({ minutes: 0, allowed: true, changed: true, line: 'You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already free.' });
    expect(see(body, { step: 'first' }).line).toBe('No change to the order. Your 4 days off stay as they are.');
    // The log can tell this case from any other change with no moves.
    expect(previewOf(ask(body), world())).toMatchObject({ ok: true, afterEnd: true });
    expect(previewOf(ask({ days: [{ date: '2026-12-28', minutes: 60 }], first: null }), world())).toMatchObject({ ok: true, afterEnd: false });
  });

  it('the day the path ends on is not free: a day off there moves its topics', () => {
    const last = see({ days: [{ date: '2026-12-24', minutes: 0 }], first: null });
    expect(last).toMatchObject({ changed: true, reason: null, effect: { finishBefore: '2026-12-24', finishAfter: '2026-12-25' } });
    expect(last.line).not.toMatch(/already free/);
    expect(see({ days: [{ date: '2026-12-25', minutes: 0 }], first: null }).line).toMatch(/so Fri 25 Dec is already free\. Apply keeps it off/);
  });

  it('only days off are "already free" there: a longer day, or one cleared, has the ordinary sentence', () => {
    const long = see({ days: [{ date: '2026-12-28', minutes: 60 }], first: null });
    expect(long).toMatchObject({ changed: true, reason: null, moves: [], settings: { days: [{ from: '2026-12-28', to: '2026-12-28', minutes: 60 }] } });
    expect(long.line).toBe('No new topic starts on that day. No topic moves, and you still finish before your first mock.');
    const keptOff: StoredWeeks = { ...NO_WEEKS, days: [{ date: '2026-12-28', minutes: 0 }], version: 1 };
    const cleared = see({ days: [], first: null }, {}, { kept: keptOff });
    expect(cleared).toMatchObject({ changed: true, reason: null, moves: [], settings: { days: [] } });
    expect(cleared.line).not.toMatch(/already free/);
    // One more day off next to a kept one: only the new day is named, and both are kept.
    const more = see({ days: [{ from: '2026-12-28', to: '2026-12-29', minutes: 0 }], first: null }, {}, { kept: keptOff });
    expect(more).toMatchObject({ changed: true, reason: null, settings: { days: [{ from: '2026-12-28', to: '2026-12-29', minutes: 0 }] } });
    expect(more.line).toBe('You finish all 48 by Thu 24 Dec, so Tue 29 Dec is already free. Apply keeps it off if your path runs longer.');
    // Asked again once kept: there is nothing to apply.
    expect(see({ days: [{ date: '2026-12-28', minutes: 0 }], first: null }, {}, { kept: keptOff })).toMatchObject({ changed: false, reason: 'same' });
    // A day off after the end with a day off before it moves topics: the ordinary preview.
    expect(see({ days: [{ date: '2026-12-15', minutes: 0 }, { date: '2026-12-28', minutes: 0 }], first: null }).line).not.toMatch(/already free/);
  });

  it('a path with no topics yet says so', () => {
    const none = see({ days: [{ date: '2026-12-15', minutes: 15 }], first: null }, { step: 'minutes', days: [{ date: '2026-12-15' }] }, { minutes: [], read: 0 });
    expect(none.variants![1]!.line).toBe('Your path has no topics yet, so there is nothing to move.');
    expect(none.effect).toMatchObject({ finishBefore: null, finishAfter: null, fits: null });
    // At the preview the change is still hers to keep: a day off, or any other.
    const empty = { minutes: [], read: 0 };
    expect(see({ days: [{ date: '2026-12-15', minutes: 0 }], first: null }, {}, empty)).toMatchObject({ changed: true, reason: null, line: 'Your path has no topics yet, so there is nothing to move. Apply keeps that day off.' });
    expect(see({ days: [{ date: '2026-12-15', minutes: 15 }], first: null }, {}, empty)).toMatchObject({ changed: true, line: 'Your path has no topics yet, so there is nothing to move. Apply keeps the change.' });
  });

  it('with everything read, days off are kept by Apply too', () => {
    const done = see({ days: [{ from: '2026-12-15', to: '2026-12-16', minutes: 0 }], first: null }, {}, { read: 48 });
    expect(done).toMatchObject({ changed: true, reason: null, moves: [], line: 'You have read all 48, so nothing is left to move. Apply keeps those days off.' });
    expect(see({ days: [{ date: '2026-12-15', minutes: 60 }], first: null }, {}, { read: 48 }).line).toBe('You have read all 48, so nothing is left to move. Apply keeps the change.');
  });
});
