import { describe, expect, it } from 'vitest';
import { anchorOf, asEntries, dayWords, daysGrid, datesOf, findFirst, sameFirst, tooManyDays, weeksAvailable } from './flow';

const options = { today: '2026-12-12', from: '2026-12-13', to: '2027-03-14', firstMock: '2026-12-27' };

describe('question 1, the days', () => {
  it('lays the plan’s own weeks, numbered as the Path numbers them', () => {
    const anchor = anchorOf([{ week: 1, from: '2026-12-01', to: '2026-12-07' }, { week: 2, from: '2026-12-08', to: '2026-12-14' }], '2026-12-12');
    expect(anchor).toEqual({ from: '2026-12-08', week: 2 });
    const [w2, w3] = daysGrid(options, 2, anchor);
    expect(w2!.title).toBe('Week 2 · 8–14 Dec');
    expect(w2!.cells[0]).toBeNull();
    expect(w2!.cells[4]).toMatchObject({ date: '2026-12-12', weekday: 'Today', today: true });
    expect(w3!.title).toBe('Week 3 · 15–21 Dec');
    expect(w3!.cells[0]).toMatchObject({ weekday: 'Tue', day: 15, month: 'Dec' });
  });

  it('runs Monday to Sunday, unnumbered, with no plan week to go by', () => {
    const [w2, w3, w4] = daysGrid(options, 3, null);
    expect(w2!.title).toBe('7–13 Dec');
    expect(w2!.cells.slice(0, 5)).toEqual([null, null, null, null, null]);
    expect(w2!.cells[5]).toMatchObject({ date: '2026-12-12', weekday: 'Today', day: 12, today: true, open: false });
    expect(w2!.cells[6]).toMatchObject({ date: '2026-12-13', weekday: 'Sun', open: true });
    expect(w3!.title).toBe('14–20 Dec');
    expect(w4!.cells.find((c) => c?.mock)?.date).toBe('2026-12-27');
  });

  it('names a week across two months, and stops at the last day that can be set', () => {
    const rows = daysGrid({ ...options, to: '2027-01-03' }, 9, null);
    expect(rows.at(-1)!.title).toBe('28 Dec–3 Jan');
    expect(rows).toHaveLength(4);
    expect(weeksAvailable({ today: '2026-12-12', to: '2027-01-03' })).toBe(4);
  });

  it('sends touching days as one range', () => {
    expect(asEntries(['2026-12-17', '2026-12-15', '2026-12-16', '2026-12-20'])).toEqual([{ from: '2026-12-15', to: '2026-12-17' }, { date: '2026-12-20' }]);
    expect(asEntries(['2026-12-31', '2027-01-01'])).toEqual([{ from: '2026-12-31', to: '2027-01-01' }]);
    expect(datesOf({ from: '2026-12-30', to: '2027-01-01' })).toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
    expect(tooManyDays(['2026-12-15', '2026-12-17', '2026-12-19'], 2)).toBe(true);
    expect(tooManyDays(['2026-12-15', '2026-12-16', '2026-12-17'], 2)).toBe(false);
    expect(dayWords('2026-12-27')).toBe('Sun 27 Dec');
  });
});

describe('question 3, anything first', () => {
  const o = { parts: [{ title: 'Neurology', unread: 6 }, { title: 'GI', unread: 3 }], topics: [{ slug: 'stroke', title: 'Stroke', part: 'Neurology' }, { slug: 'giant-cell', title: 'Giant cell arteritis', part: null }] };
  it('finds parts and topics by what she typed', () => {
    expect(findFirst(o, ' gi ')).toEqual({ parts: [{ title: 'GI', unread: 3 }], topics: [{ slug: 'giant-cell', title: 'Giant cell arteritis', part: null }] });
    expect(findFirst(o, '')).toEqual({ parts: [], topics: [] });
  });
  it('compares picks', () => {
    expect(sameFirst(null, null)).toBe(true);
    expect(sameFirst({ kind: 'part', title: 'GI' }, { kind: 'part', title: 'GI' })).toBe(true);
    expect(sameFirst({ kind: 'part', title: 'GI' }, { kind: 'topic', slug: 'gi' })).toBe(false);
  });
});
