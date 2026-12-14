import type { PathWeek, WeeksPreview } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { shortDay, weekPreview } from './railPreview';
import { weekLine } from './view';

const week = (n: number, from: string, to: string, when: PathWeek['when'] = 'ahead'): PathWeek => ({ week: n, from, to, when, read: 0, total: 14, notes: [], set: null });
const move = (slug: string, from: string, was: string, now: string) => ({ slug, title: slug, from, to: from, was, now });
const preview = (over: Partial<WeeksPreview> = {}): WeeksPreview =>
  ({
    changed: true,
    moves: [move('a', '2026-12-15', 'Tue 15 Dec', 'Wed 16 Dec'), move('b', '2026-12-16', 'Wed 16 Dec', 'Thu 17 Dec'), move('c', '2026-12-16', 'Wed 16 Dec', 'Fri 18 Dec'), move('d', '2026-12-17', 'Thu 17 Dec', 'Sat 19 Dec')],
    movesSummary: { count: 19, minShiftDays: 1, maxShiftDays: 2, line: '19 topics move a day or two', rest: '16 later topics move a day or two', more: null },
    afterWeeks: [{ week: 3, from: '2026-12-15', to: '2026-12-21', total: 11, set: '15 min on Tue 15 to Thu 17 Dec' }, { week: 4, from: '2026-12-22', to: '2026-12-28', total: 9, set: null }],
    ...over,
  }) as WeeksPreview;

describe('weekPreview', () => {
  it('gives the week the first move leaves its new count, set days and first three moves', () => {
    const w = weekPreview(preview(), week(3, '2026-12-15', '2026-12-21'));
    expect(w?.line).toBe('Would be 11 topics · 15 min on Tue 15 to Thu 17 Dec');
    expect(w?.moves.map((m) => `${m.was}→${m.now}`)).toEqual(['Tue 15→Wed 16', 'Wed 16→Thu 17', 'Wed 16→Fri 18']);
    expect(w?.rest).toBe('16 later topics move a day or two');
  });
  it('gives a later changed week its count only', () => {
    expect(weekPreview(preview(), week(4, '2026-12-22', '2026-12-28'))).toEqual({ line: 'Would be 9 topics', moves: [], rest: null });
  });
  it('leaves alone a week the preview does not change, a past week, and a preview that changes nothing', () => {
    expect(weekPreview(preview(), week(5, '2026-12-29', '2027-01-04'))).toBeNull();
    expect(weekPreview(preview(), week(3, '2026-12-15', '2026-12-21', 'past'))).toBeNull();
    expect(weekPreview(preview({ changed: false }), week(3, '2026-12-15', '2026-12-21'))).toBeNull();
    expect(weekPreview(null, week(3, '2026-12-15', '2026-12-21'))).toBeNull();
  });
  it('shortens a day to its weekday and date', () => expect(shortDay('Sat 26 Dec')).toBe('Sat 26'));
});

describe('weekLine with set days', () => {
  it('says the set days in place of the titles once applied (board PlanAppliedPhone)', () => {
    expect(weekLine({ ...week(3, '2026-12-15', '2026-12-21'), total: 11, set: '15 min on Tue 15 to Thu 17 Dec' })).toBe('11 topics · 15 min on Tue 15 to Thu 17 Dec');
  });
  it('drops the dot when a week has no titles to name', () => expect(weekLine(week(5, '2026-12-29', '2027-01-04'))).toBe('14 topics'));
});
