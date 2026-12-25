import type { Today, WeekNote } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { dayList, dayPages, daySaid, openingDay } from './days';

const n = (slug: string): WeekNote => ({ slug, title: slug, minutes: 10 });
// Friday 25 Dec 2026: Monday read, Tuesday studied only, Wednesday off, Thursday missed.
const today = (p: object = {}, week: object = {}) =>
  ({
    date: '2026-12-25',
    session: { topic: { ...n('s') } },
    week: { streak: 1, days: ['21', '22', '23', '24', '25', '26', '27'].map((d) => ({ date: `2026-12-${d}`, active: d === '21' || d === '22', off: d === '23', before: false })) },
    thisWeek: { read: 1, total: 6, done: [{ on: '2026-12-21', notes: [n('a')] }], today: [], next: { on: '2026-12-26', notes: [n('b'), n('c')] }, rest: [], line: null, weeksLine: null, weeksVersion: 0, ...week },
    ...p,
  }) as unknown as Today;

describe('the week as pages (ADR-0045)', () => {
  it('each day holds what was read on it and what the plan lays on it; today’s own note counts', () => {
    const d = dayPages(today());
    expect(d.map((x) => [x.read.length, x.left.length])).toEqual([[1, 0], [0, 0], [0, 0], [0, 0], [0, 1], [0, 2], [0, 0]]);
    expect(d.map(daySaid)).toEqual([
      'Monday: studied, 1 note read', 'Tuesday: studied', 'Wednesday: day off', 'Thursday: not yet', 'Friday: today, 1 note to read', 'Saturday: not yet, 2 notes to read', 'Sunday: not yet',
    ]);
  });
  it('opens on what is left today, else on the next day that holds something, even next week', () => {
    expect([openingDay(today()), dayList(today(), null)?.head]).toEqual(['2026-12-26', 'Tomorrow']);
    const more = today({}, { today: [n('d')] });
    expect([openingDay(more), dayList(more, null)]).toEqual(['2026-12-25', { head: 'Later today', read: [], left: [n('d')], none: null }]);
    expect(dayList(today({}, { next: { on: '2027-01-04', notes: [n('e')] } }), null)?.head).toBe('Mon 4 Jan');
    expect(dayList(today({}, { next: null }), null)).toBeNull();
  });
  it('a picked day lists its notes, or says why it has none', () => {
    const t = today();
    expect(dayList(t, '2026-12-21')).toMatchObject({ head: 'Monday', read: [n('a')], none: null });
    expect(dayList(t, '2026-12-25')).toMatchObject({ head: 'Today', left: [n('s')] });
    expect(['22', '23', '24', '27'].map((d) => dayList(t, `2026-12-${d}`)?.none)).toEqual(['You studied, and finished no note.', 'A day off, as you planned.', 'Nothing was read.', 'No note is set for this day.']);
  });
  it('an API a version behind sends no read notes: the days still show', () => {
    expect(dayPages(today({}, { done: undefined }))[0]!.read).toEqual([]);
  });
});
