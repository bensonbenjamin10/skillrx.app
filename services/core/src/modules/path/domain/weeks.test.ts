import type { WeeksSettingsBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import {
  afterSwitch,
  choicesOf,
  daysAfter,
  daysClearLeaves,
  decideWrite,
  firstsAfter,
  firstToday,
  freeLimit,
  freeOf,
  laidMinutes,
  minutesByDate,
  NO_WEEKS,
  offDates,
  runsOf,
  setAhead,
  settingsOf,
  standingOf,
  windowOf,
  withDailyWas,
  withToday,
  type PathTopic,
  type StoredWeeks,
  type WeeksContext,
} from './weeks';

// Sat 12 Dec 2026 is today; the plan began on 1 Dec and the exam is in May.
const c: WeeksContext = { today: '2026-12-12', start: '2026-12-01', exam: '2027-05-15', dailyMinutes: 30, limit: null };
const free: WeeksContext = { ...c, limit: 30 };
const kept = (over: Partial<StoredWeeks> = {}): StoredWeeks => ({ ...NO_WEEKS, ...over });
const topics: PathTopic[] = [
  { slug: 'stroke', title: 'Stroke', part: 'Neurology', unread: true },
  { slug: 'epilepsy', title: 'Epilepsy', part: 'Neurology', unread: false },
  { slug: 'aki', title: 'Acute kidney injury', part: 'Kidney', unread: true },
  { slug: 'gout', title: 'Gout', part: null, unread: false },
];
const body = (days: WeeksSettingsBody['days'], first: WeeksSettingsBody['first'] = null): WeeksSettingsBody => ({ days, first });
const ok = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => {
  expect(r.ok, JSON.stringify(r)).toBe(true);
  return r as Extract<T, { ok: true }>;
};

describe('the days that can be set', () => {
  it('run from tomorrow to 92 days ahead, and never past the exam', () => {
    expect(windowOf(c)).toEqual({ from: '2026-12-13', to: '2027-03-14' });
    expect(windowOf({ today: '2026-12-12', exam: '2026-12-20' })).toEqual({ from: '2026-12-13', to: '2026-12-20' });
    // The day before the exam: tomorrow is the exam day, the only day left.
    expect(windowOf({ today: '2026-12-19', exam: '2026-12-20' })).toEqual({ from: '2026-12-20', to: '2026-12-20' });
    // On the exam day none is left: the window is empty (`to` before `from`).
    expect(windowOf({ today: '2026-12-20', exam: '2026-12-20' })).toEqual({ from: '2026-12-21', to: '2026-12-20' });
  });
  it('a doctor on free reading may raise a day to their daily time, or to the free time when that is longer', () => {
    expect([freeLimit(15, 30), freeLimit(15, 15), freeLimit(30, 15), freeLimit(0, 45)]).toEqual([30, 15, 30, 45]);
  });
});

describe('a write of the days', () => {
  it('keeps one entry a date, in date order, from single dates and ranges said in any order', () => {
    const r = ok(daysAfter(kept(), [{ date: '2026-12-18', minutes: 0 }, { from: '2026-12-15', to: '2026-12-17', minutes: 15 }], c));
    expect(r.days).toEqual([
      { date: '2026-12-15', minutes: 15 },
      { date: '2026-12-16', minutes: 15 },
      { date: '2026-12-17', minutes: 15 },
      { date: '2026-12-18', minutes: 0 },
    ]);
    expect(r.skipped).toEqual([]);
  });
  it('says the whole of it: a date left out is cleared', () => {
    const before = kept({ days: [{ date: '2026-12-15', minutes: 15 }, { date: '2026-12-18', minutes: 0 }] });
    expect(ok(daysAfter(before, [{ date: '2026-12-18', minutes: 0 }], c)).days).toEqual([{ date: '2026-12-18', minutes: 0 }]);
    expect(ok(daysAfter(before, [], c)).days).toEqual([]);
  });
  it('leaves today and the days gone by as they are kept, whatever the body says, and names them', () => {
    const before = kept({ days: [{ date: '2026-12-10', minutes: 0 }, { date: '2026-12-12', minutes: 15 }, { date: '2026-12-14', minutes: 45 }] });
    const r = ok(daysAfter(before, [{ from: '2026-12-11', to: '2026-12-13', minutes: 60 }], c));
    expect(r.days).toEqual([{ date: '2026-12-10', minutes: 0 }, { date: '2026-12-12', minutes: 15 }, { date: '2026-12-13', minutes: 60 }]);
    expect(r.skipped).toEqual(['2026-12-11', '2026-12-12']);
    // A range from long ago is looked at a month back and no further.
    expect(ok(daysAfter(kept(), [{ from: '2020-01-01', to: '2026-12-13', minutes: 0 }], c)).skipped).toHaveLength(32);
  });
  it('does not keep a day set to the daily time: it is an ordinary day, and saying so clears it', () => {
    const before = kept({ days: [{ date: '2026-12-15', minutes: 15 }] });
    expect(ok(daysAfter(before, [{ date: '2026-12-15', minutes: 30 }, { date: '2026-12-16', minutes: 30 }], c)).days).toEqual([]);
  });
  it('refuses a date said twice, and a date after the last day that can be set', () => {
    expect(daysAfter(kept(), [{ date: '2026-12-15', minutes: 15 }, { from: '2026-12-14', to: '2026-12-16', minutes: 0 }], c)).toMatchObject({ ok: false, refusal: { code: 'VALIDATION_FAILED' } });
    expect(daysAfter(kept(), [{ date: '2027-03-14', minutes: 0 }], c).ok).toBe(true);
    expect(daysAfter(kept(), [{ date: '2027-03-15', minutes: 0 }], c)).toMatchObject({ ok: false, refusal: { code: 'VALIDATION_FAILED', message: expect.stringContaining('2027-03-14') } });
    expect(daysAfter(kept(), [{ from: '2026-12-13', to: '2099-01-01', minutes: 0 }], c).ok).toBe(false);
    // The exam ends the window: the exam day can be set, the day after cannot.
    const soon = { ...c, exam: '2026-12-20' };
    expect(daysAfter(kept(), [{ date: '2026-12-20', minutes: 0 }], soon).ok).toBe(true);
    expect(daysAfter(kept(), [{ date: '2026-12-21', minutes: 0 }], soon).ok).toBe(false);
  });
  it('on free reading: a day may be lowered or set off, and raised to the limit, never above it', () => {
    expect(daysAfter(kept(), [{ date: '2026-12-15', minutes: 0 }, { date: '2026-12-16', minutes: 15 }], free).ok).toBe(true);
    expect(daysAfter(kept(), [{ date: '2026-12-15', minutes: 45 }], free)).toMatchObject({ ok: false, refusal: { code: 'NEEDS_SUBSCRIPTION' } });
    expect(daysAfter(kept(), [{ date: '2026-12-15', minutes: 60 }], { ...c, dailyMinutes: 15, limit: 15 })).toMatchObject({ ok: false, refusal: { code: 'NEEDS_SUBSCRIPTION' } });
    // A doctor whose daily time is 15 with 30 free minutes may set 30.
    expect(ok(daysAfter(kept(), [{ date: '2026-12-15', minutes: 30 }], { ...c, dailyMinutes: 15, limit: 30 })).days).toEqual([{ date: '2026-12-15', minutes: 30 }]);
  });
  it('on free reading: a long day set while on a plan may stay or come down when a row is changed, and may not be raised again', () => {
    const before = kept({ days: [{ date: '2026-12-15', minutes: 45 }, { date: '2026-12-18', minutes: 0 }] });
    expect(ok(daysAfter(before, [{ date: '2026-12-15', minutes: 45 }], free)).days).toEqual([{ date: '2026-12-15', minutes: 45 }]);
    expect(daysAfter(before, [{ date: '2026-12-15', minutes: 60 }], free)).toMatchObject({ ok: false, refusal: { code: 'NEEDS_SUBSCRIPTION' } });
    expect(daysAfter(before, [{ date: '2026-12-15', minutes: 45 }, { date: '2026-12-16', minutes: 45 }], free).ok).toBe(false);
    const long = kept({ days: [{ date: '2026-12-15', minutes: 60 }] });
    expect(ok(daysAfter(long, [{ date: '2026-12-15', minutes: 45 }], free)).days).toEqual([{ date: '2026-12-15', minutes: 45 }]);
  });
  it('on free reading: Undo puts back a long day the last write took away, on that date and no higher', () => {
    const cleared = kept({ previous: { days: [{ from: '2026-12-15', to: '2026-12-16', minutes: 45 }], first: null } });
    expect(ok(daysAfter(cleared, [{ from: '2026-12-15', to: '2026-12-16', minutes: 45 }], free)).days).toEqual([{ date: '2026-12-15', minutes: 45 }, { date: '2026-12-16', minutes: 45 }]);
    expect(daysAfter(cleared, [{ date: '2026-12-15', minutes: 60 }], free).ok).toBe(false);
    expect(daysAfter(cleared, [{ date: '2026-12-17', minutes: 45 }], free).ok).toBe(false);
  });
  it('keeps the days gone by from the plan’s start on, and a year at least: a day the plan still judges is never dropped', () => {
    const before = kept({ days: [{ date: '2025-11-01', minutes: 0 }, { date: '2025-12-10', minutes: 0 }, { date: '2025-12-11', minutes: 0 }, { date: '2026-11-01', minutes: 0 }] });
    expect(ok(daysAfter(before, [], c)).days).toEqual([{ date: '2025-12-11', minutes: 0 }, { date: '2026-11-01', minutes: 0 }]);
    // A plan that began on 1 Oct 2025 still reads its day off of 1 Nov 2025.
    expect(ok(daysAfter(before, [], { ...c, start: '2025-10-01' })).days).toEqual(before.days);
  });
});

describe('the settings as the app is given them', () => {
  it('are runs of the same minutes on days that follow one another, from tomorrow on', () => {
    const s = kept({
      days: [
        { date: '2026-12-11', minutes: 0 },
        { date: '2026-12-12', minutes: 15 },
        { date: '2026-12-15', minutes: 15 },
        { date: '2026-12-16', minutes: 15 },
        { date: '2026-12-17', minutes: 0 },
        { date: '2026-12-19', minutes: 0 },
      ],
      firsts: [{ from: '2026-12-10', first: { kind: 'part', title: 'Neurology' } }],
    });
    expect(settingsOf(s, c)).toEqual({
      days: [
        { from: '2026-12-15', to: '2026-12-16', minutes: 15 },
        { from: '2026-12-17', to: '2026-12-17', minutes: 0 },
        { from: '2026-12-19', to: '2026-12-19', minutes: 0 },
      ],
      first: { kind: 'part', title: 'Neurology' },
    });
    expect(runsOf([])).toEqual([]);
  });
  it('leave out a kept day that now equals the daily time, and one after the exam', () => {
    const s = kept({ days: [{ date: '2026-12-15', minutes: 45 }, { date: '2026-12-25', minutes: 0 }] });
    expect(settingsOf(s, { ...c, dailyMinutes: 45 }).days).toEqual([{ from: '2026-12-25', to: '2026-12-25', minutes: 0 }]);
    expect(settingsOf(s, { ...c, exam: '2026-12-20' }).days).toEqual([{ from: '2026-12-15', to: '2026-12-15', minutes: 45 }]);
  });
  it('can be sent back as they are: the same settings come out', () => {
    const s = kept({ days: [{ date: '2026-12-15', minutes: 15 }, { date: '2026-12-16', minutes: 15 }, { date: '2026-12-18', minutes: 0 }] });
    const sent = settingsOf(s, c);
    expect(settingsOf({ ...s, days: ok(daysAfter(s, sent.days, c)).days }, c)).toEqual(sent);
  });
});

describe('what is first', () => {
  const neuro = { kind: 'part', title: 'Neurology' } as const;
  const stroke = { kind: 'topic', slug: 'stroke' } as const;
  it('counts from tomorrow, so what is laid on today keeps its place', () => {
    expect(firstsAfter(kept(), neuro, c.today, c.start)).toEqual([{ from: '2026-12-13', first: neuro }]);
  });
  it('is kept with every earlier choice: a day gone by is judged in the order it had', () => {
    const s = kept({ firsts: [{ from: '2026-12-05', first: neuro }] });
    expect(firstsAfter(s, stroke, c.today, c.start)).toEqual([{ from: '2026-12-05', first: neuro }, { from: '2026-12-13', first: stroke }]);
    expect(firstsAfter(s, null, c.today, c.start)).toEqual([{ from: '2026-12-05', first: neuro }, { from: '2026-12-13', first: null }]);
  });
  it('is unchanged by a write that says the same', () => {
    const s = kept({ firsts: [{ from: '2026-12-05', first: neuro }] });
    expect(firstsAfter(s, { kind: 'part', title: 'Neurology' }, c.today, c.start)).toBe(s.firsts);
    expect(firstsAfter(kept(), null, c.today, c.start)).toEqual([]);
  });
  it('a second choice on the same day replaces the first, and going back to what it was leaves no trace', () => {
    const s = kept({ firsts: [{ from: '2026-12-05', first: neuro }, { from: '2026-12-13', first: stroke }] });
    expect(firstsAfter(s, null, c.today, c.start)).toEqual([{ from: '2026-12-05', first: neuro }, { from: '2026-12-13', first: null }]);
    expect(firstsAfter(s, neuro, c.today, c.start)).toEqual([{ from: '2026-12-05', first: neuro }]);
  });
  it('drops the choices that ended before the plan in force began, and keeps the one in force on its first day', () => {
    const s = kept({ firsts: [{ from: '2026-11-01', first: neuro }, { from: '2026-11-20', first: null }, { from: '2026-12-01', first: stroke }, { from: '2026-12-05', first: neuro }] });
    expect(firstsAfter(s, null, c.today, c.start)).toEqual([{ from: '2026-12-01', first: stroke }, { from: '2026-12-05', first: neuro }, { from: '2026-12-13', first: null }]);
    // However many there are since: every day of the plan keeps the order it had.
    const many = kept({ firsts: Array.from({ length: 300 }, (_, n) => ({ from: '2026-12-05', first: n % 2 ? neuro : stroke })) });
    expect(firstsAfter(many, null, c.today, c.start)).toHaveLength(301);
  });
  it('stands for its topics in the live map: a topic, or every topic of a part', () => {
    expect(standingOf(stroke, topics)).toEqual({ label: 'Stroke', slugs: new Set(['stroke']), unread: 1 });
    expect(standingOf(neuro, topics)).toEqual({ label: 'Neurology', slugs: new Set(['stroke', 'epilepsy']), unread: 1 });
    expect(standingOf({ kind: 'topic', slug: 'epilepsy' }, topics)?.unread).toBe(0);
    expect(standingOf({ kind: 'topic', slug: 'withdrawn' }, topics)).toBeNull();
    expect(standingOf({ kind: 'part', title: 'Cardiology' }, topics)).toBeNull();
  });
  it('is in force from its date: today’s reason names it only once it counts, and never one that left the map', () => {
    const s = kept({ firsts: [{ from: '2026-12-05', first: neuro }, { from: '2026-12-13', first: stroke }] });
    expect(firstToday(s, topics, '2026-12-12')).toEqual({ label: 'Neurology', kind: 'part', slugs: new Set(['stroke', 'epilepsy']) });
    expect(firstToday(s, topics, '2026-12-13')).toEqual({ label: 'Stroke', kind: 'topic', slugs: new Set(['stroke']) });
    expect(firstToday(s, topics, '2026-12-04')).toBeNull();
    expect(firstToday(kept({ firsts: [{ from: '2026-12-05', first: neuro }, { from: '2026-12-10', first: null }] }), topics, '2026-12-12')).toBeNull();
    expect(firstToday(kept({ firsts: [{ from: '2026-12-05', first: { kind: 'part', title: 'Cardiology' } }] }), topics, '2026-12-12')).toBeNull();
  });
  it('reaches the planner as the topics chosen from each date; one no longer in the map chooses nothing', () => {
    const firsts = [{ from: '2026-12-05', first: neuro }, { from: '2026-12-09', first: null }, { from: '2026-12-13', first: { kind: 'topic', slug: 'withdrawn' } as const }];
    expect(choicesOf(firsts, topics)).toEqual([
      { from: '2026-12-05', slugs: new Set(['stroke', 'epilepsy']) },
      { from: '2026-12-09', slugs: new Set() },
      { from: '2026-12-13', slugs: new Set() },
    ]);
  });
});

describe('a switch of goal, and a change of the daily time', () => {
  it('a switch keeps the days up to the new exam, drops what was first from today on, and moves the version', () => {
    const s = kept({
      days: [{ date: '2026-12-15', minutes: 15 }, { date: '2027-02-01', minutes: 0 }],
      firsts: [{ from: '2026-12-05', first: { kind: 'part', title: 'Neurology' } }, { from: '2026-12-13', first: { kind: 'topic', slug: 'stroke' } }],
      previous: { days: [], first: null },
      version: 4,
    });
    expect(afterSwitch(s, '2026-12-12', '2027-01-10')).toEqual({
      ...s,
      days: [{ date: '2026-12-15', minutes: 15 }],
      firsts: [{ from: '2026-12-05', first: { kind: 'part', title: 'Neurology' } }, { from: '2026-12-12', first: null }],
      previous: null,
      version: 5,
    });
    // Nothing was first: nothing is added.
    expect(afterSwitch(kept({ version: 1 }), '2026-12-12', '2027-01-10')).toEqual(kept({ version: 2 }));
  });
  it('the daily time is recorded as it was for the days before the change, once a day', () => {
    const once = withDailyWas(kept(), '2026-12-12', 30);
    expect(once.dailyHistory).toEqual([{ until: '2026-12-12', minutes: 30 }]);
    // 30 → 45 → 60 on the same day: the days before it held 30.
    expect(withDailyWas(once, '2026-12-12', 45)).toBe(once);
    expect(withDailyWas(once, '2026-12-20', 45).dailyHistory).toEqual([{ until: '2026-12-12', minutes: 30 }, { until: '2026-12-20', minutes: 45 }]);
  });
});

describe('the minutes of each day, as the planner takes them', () => {
  const at = c;
  it('are the set days from the plan’s start to the exam, and nothing else when the daily time never changed', () => {
    const s = kept({ days: [{ date: '2026-11-20', minutes: 0 }, { date: '2026-12-05', minutes: 0 }, { date: '2026-12-15', minutes: 15 }, { date: '2027-06-01', minutes: 0 }] });
    expect([...minutesByDate(s, at).set]).toEqual([['2026-12-05', 0], ['2026-12-15', 15]]);
    expect(minutesByDate(kept(), at)).toEqual({ set: new Map(), pin: null });
  });
  it('hold the daily time as it was on each day gone by, and a set day over it', () => {
    // 15 min until 4 Dec, 45 until 8 Dec, 30 since.
    const s = kept({ dailyHistory: [{ until: '2026-12-04', minutes: 15 }, { until: '2026-12-08', minutes: 45 }], days: [{ date: '2026-12-02', minutes: 0 }] });
    const { set } = minutesByDate(s, at);
    expect(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08', '2026-12-11', '2026-12-12'].map((d) => set.get(d))).toEqual([15, 0, 15, 45, 45, undefined, undefined, undefined]);
    // A change made before the plan started says nothing of this plan's days.
    expect(minutesByDate(kept({ dailyHistory: [{ until: '2026-12-01', minutes: 15 }] }), at).set.size).toBe(0);
  });
  it('cut a day from today on to the doctor’s limit, never a laid day gone by, and say what today is laid at', () => {
    const s = kept({ days: [{ date: '2026-12-10', minutes: 60, laid: true }, { date: '2026-12-12', minutes: 60 }, { date: '2026-12-13', minutes: 45 }, { date: '2026-12-14', minutes: 15 }, { date: '2026-12-15', minutes: 0 }] });
    const cut = minutesByDate(s, { ...at, limit: 30 });
    expect([...cut.set]).toEqual([['2026-12-10', 60], ['2026-12-12', 30], ['2026-12-13', 30], ['2026-12-14', 15], ['2026-12-15', 0]]);
    expect(cut.pin).toBe(30);
    // With no limit today is laid, and kept, at its full minutes.
    expect(minutesByDate(s, at)).toMatchObject({ pin: 60 });
    // Only a later day is long: nothing is to be kept for today. Nor for a short day or a day off today.
    expect(minutesByDate(kept({ days: [{ date: '2026-12-13', minutes: 45 }] }), { ...at, limit: 30 }).pin).toBeNull();
    expect(minutesByDate(kept({ days: [{ date: '2026-12-12', minutes: 15 }] }), { ...at, limit: 30 }).pin).toBeNull();
    expect(minutesByDate(kept({ days: [{ date: '2026-12-12', minutes: 0 }] }), at).pin).toBeNull();
  });
  it('today, once laid, stays at those minutes whatever the limit becomes', () => {
    const s = withToday(kept({ days: [{ date: '2026-12-10', minutes: 0 }, { date: '2026-12-12', minutes: 60 }, { date: '2026-12-13', minutes: 45 }] }), '2026-12-12', 30);
    expect(s.days).toEqual([{ date: '2026-12-10', minutes: 0 }, { date: '2026-12-12', minutes: 30, laid: true }, { date: '2026-12-13', minutes: 45 }]);
    expect(minutesByDate(s, at)).toMatchObject({ pin: null });
    expect(minutesByDate(s, at).set.get('2026-12-12')).toBe(30);
    expect(minutesByDate(s, at).set.get('2026-12-13')).toBe(45);
    // Laid at 60 while on a plan; the plan lapses at noon: the day stays 60.
    const full = withToday(kept({ days: [{ date: '2026-12-12', minutes: 60 }] }), '2026-12-12', 60);
    expect(minutesByDate(full, { ...at, limit: 30 })).toEqual({ set: new Map([['2026-12-12', 60]]), pin: null });
  });
  it('a longer day gone by that no screen laid asked for an ordinary day: it is never judged at minutes Today did not show', () => {
    // Set to 60 while on a plan; the plan lapsed and she did not open the app on 8 Dec.
    const s = kept({ days: [{ date: '2026-12-08', minutes: 60 }, { date: '2026-12-09', minutes: 60, laid: true }, { date: '2026-12-10', minutes: 15 }, { date: '2026-12-11', minutes: 30 }] });
    expect([...minutesByDate(s, at).set]).toEqual([['2026-12-09', 60], ['2026-12-10', 15], ['2026-12-11', 30]]);
    // "Longer" is against the daily time as it was on that day: it was 60 until 10 Dec, so 8 Dec at 45 was a short
    // day and counts as set; 9 Dec, set to nothing, holds the 60 of then.
    const was = kept({ dailyHistory: [{ until: '2026-12-10', minutes: 60 }], days: [{ date: '2026-12-08', minutes: 45 }] });
    expect(['2026-12-08', '2026-12-09', '2026-12-10'].map((d) => minutesByDate(was, at).set.get(d))).toEqual([45, 60, undefined]);
  });
  it('a day of other minutes between today and the finish changes when the plan ends; one after it, or gone by, does not', () => {
    const s = kept({ days: [{ date: '2026-12-10', minutes: 0 }, { date: '2026-12-20', minutes: 15 }, { date: '2026-12-22', minutes: 30 }] });
    expect([setAhead(s, c, '2026-12-19'), setAhead(s, c, '2026-12-20'), setAhead(s, { ...c, today: '2026-12-21' }, '2026-12-30')]).toEqual([false, true, false]);
    expect(setAhead(kept({ days: [{ date: '2026-12-12', minutes: 0 }] }), c, '2026-12-12')).toBe(true);
  });
  it('a day cut to the daily time is an ordinary day: it does not change when the plan ends; cut to more than that, it does', () => {
    const s = kept({ days: [{ date: '2026-12-20', minutes: 60 }] });
    expect([setAhead(s, c, '2026-12-30'), setAhead(s, free, '2026-12-30'), setAhead(s, { ...free, dailyMinutes: 15 }, '2026-12-30')]).toEqual([true, false, true]);
    // Today, laid at 60 before the plan lapsed, still counts at 60.
    expect(setAhead(withToday(kept({ days: [{ date: '2026-12-12', minutes: 60 }] }), '2026-12-12', 60), free, '2026-12-12')).toBe(true);
  });
  it('a day is cut by its state: longer than the limit, not laid, and a limit holds', () => {
    expect([laidMinutes({ date: '2026-12-20', minutes: 60 }, 30), laidMinutes({ date: '2026-12-20', minutes: 30 }, 30), laidMinutes({ date: '2026-12-20', minutes: 60 }, null)]).toEqual([30, 30, 60]);
    expect(laidMinutes({ date: '2026-12-12', minutes: 60, laid: true }, 30)).toBe(60);
    expect([freeOf({ limit: null, freeMinutesPerDay: 15 }), freeOf({ limit: 30, freeMinutesPerDay: 0 })]).toEqual([null, { limit: 30, freeMinutesPerDay: 0 }]);
  });
  it('Clear leaves the days cut to the daily time, and only those: the Path’s sentence does not count them', () => {
    const s = kept({ days: [{ date: '2026-12-12', minutes: 60 }, { date: '2026-12-15', minutes: 15 }, { date: '2026-12-20', minutes: 60 }, { date: '2026-12-21', minutes: 60 }, { date: '2026-12-23', minutes: 45 }, { date: '2026-12-24', minutes: 0 }] });
    expect(daysClearLeaves(s, free)).toEqual([{ from: '2026-12-20', to: '2026-12-21', minutes: 60 }, { from: '2026-12-23', to: '2026-12-23', minutes: 45 }]);
    // On a plan nothing is cut, so Clear takes every day. With free reading above the daily time a cut day is still
    // named by the sentence (at its laid minutes), so Clear takes it with the rest.
    expect(daysClearLeaves(s, c)).toEqual([]);
    expect(daysClearLeaves(s, { ...free, dailyMinutes: 15 })).toEqual([]);
    // A day ahead that is laid already is not cut, so Clear takes it.
    expect(daysClearLeaves(kept({ days: [{ date: '2026-12-13', minutes: 60, laid: true }, { date: '2026-12-20', minutes: 60 }] }), free)).toEqual([{ from: '2026-12-20', to: '2026-12-20', minutes: 60 }]);
  });
  it('the days set off are the week’s rest marks, gone by or ahead', () => {
    expect(offDates(kept({ days: [{ date: '2026-12-10', minutes: 0 }, { date: '2026-12-12', minutes: 15 }, { date: '2026-12-18', minutes: 0 }] }))).toEqual(new Set(['2026-12-10', '2026-12-18']));
  });
});

describe('deciding a write', () => {
  const stroke = { kind: 'topic', slug: 'stroke' } as const;
  const some = kept({ days: [{ date: '2026-12-15', minutes: 15 }], version: 3, previous: { days: [], first: null } });
  it('applies it: the version moves by one and the settings before it are kept for Undo', () => {
    const r = ok(decideWrite(some, { settings: body([{ date: '2026-12-18', minutes: 0 }], stroke), version: 3 }, c, topics));
    expect(r.write).toMatchObject({ version: 4, previous: { days: [{ from: '2026-12-15', to: '2026-12-15', minutes: 15 }], first: null } });
    expect(r.settings).toEqual({ days: [{ from: '2026-12-18', to: '2026-12-18', minutes: 0 }], first: stroke });
    expect(r.previous).toEqual({ days: [{ from: '2026-12-15', to: '2026-12-15', minutes: 15 }], first: null });
    // Undo: the settings as they were, with the new version.
    const undone = ok(decideWrite(r.write!, { settings: r.previous, version: 4 }, c, topics));
    expect(undone.settings).toEqual(r.previous);
    expect(undone.write).toMatchObject({ version: 5, firsts: [] });
  });
  it('refuses a write shown an older version, and one from the future', () => {
    for (const version of [0, 1, 4, 9]) expect(decideWrite(some, { settings: body([]), version }, c, topics)).toMatchObject({ ok: false, code: 'PLAN_CHANGED' });
    // Even when it says what is kept now: only the write that made this version (shown the one before) is taken as sent again.
    for (const version of [0, 1, 4, 9]) expect(decideWrite(some, { settings: body([{ date: '2026-12-15', minutes: 15 }]), version }, c, topics)).toMatchObject({ ok: false, code: 'PLAN_CHANGED' });
  });
  it('answers the write that made this version, sent again, with the same settings and writes nothing', () => {
    const first = ok(decideWrite(some, { settings: body([{ date: '2026-12-18', minutes: 0 }]), version: 3 }, c, topics));
    const again = ok(decideWrite(first.write!, { settings: body([{ date: '2026-12-18', minutes: 0 }]), version: 3 }, c, topics));
    expect(again.write).toBeNull();
    expect([again.settings, again.previous, again.kept.version]).toEqual([first.settings, first.previous, 4]);
    // The same version with another body is not that write.
    expect(decideWrite(first.write!, { settings: body([{ date: '2026-12-19', minutes: 0 }]), version: 3 }, c, topics)).toMatchObject({ ok: false, code: 'PLAN_CHANGED' });
    expect(decideWrite(first.write!, { settings: body([{ date: '2026-12-18', minutes: 0 }], stroke), version: 3 }, c, topics)).toMatchObject({ ok: false, code: 'PLAN_CHANGED' });
  });
  it('a write that changes nothing keeps nothing, and the version stays', () => {
    const r = ok(decideWrite(some, { settings: body([{ date: '2026-12-15', minutes: 15 }, { date: '2026-12-16', minutes: 30 }]), version: 3 }, c, topics));
    expect([r.write, r.kept.version]).toEqual([null, 3]);
  });
  it('refuses a new first that is read, or no longer in the map; the one already chosen is not asked again', () => {
    expect(decideWrite(some, { settings: body([], { kind: 'topic', slug: 'epilepsy' }), version: 3 }, c, topics)).toMatchObject({ ok: false, code: 'WEEKS_STALE' });
    expect(decideWrite(some, { settings: body([], { kind: 'part', title: 'Cardiology' }), version: 3 }, c, topics)).toMatchObject({ ok: false, code: 'WEEKS_STALE' });
    expect(decideWrite(some, { settings: body([], { kind: 'topic', slug: 'gone' }), version: 3 }, c, topics)).toMatchObject({ ok: false, code: 'WEEKS_STALE' });
    // Epilepsy was chosen while unread and has been read since: a write of the days alone still goes through.
    const chosen = kept({ firsts: [{ from: '2026-12-05', first: { kind: 'topic', slug: 'epilepsy' } }], version: 1 });
    expect(decideWrite(chosen, { settings: body([{ date: '2026-12-18', minutes: 0 }], { kind: 'topic', slug: 'epilepsy' }), version: 1 }, c, topics).ok).toBe(true);
  });
  it('Undo always goes through: the first the last write took away comes back though it was read since, and so does a long day on free reading', () => {
    const changed = kept({ firsts: [{ from: '2026-12-05', first: stroke }], previous: { days: [{ from: '2026-12-15', to: '2026-12-15', minutes: 60 }], first: { kind: 'topic', slug: 'epilepsy' } }, version: 2 });
    const undone = ok(decideWrite(changed, { settings: changed.previous!, version: 2 }, free, topics));
    expect(undone.settings).toEqual(changed.previous);
    expect(undone.write).toMatchObject({ version: 3 });
  });
  it('a write drops the daily times recorded before the plan in force began; no day of it reads them', () => {
    const old = kept({ dailyHistory: [{ until: '2026-11-20', minutes: 15 }, { until: '2026-12-01', minutes: 45 }, { until: '2026-12-08', minutes: 60 }] });
    expect(ok(decideWrite(old, { settings: body([{ date: '2026-12-18', minutes: 0 }]), version: 0 }, c, topics)).write!.dailyHistory).toEqual([{ until: '2026-12-08', minutes: 60 }]);
  });
  it('passes on the refusals of the days, and writes nothing then', () => {
    expect(decideWrite(some, { settings: body([{ date: '2026-12-15', minutes: 60 }]), version: 3 }, free, topics)).toMatchObject({ ok: false, code: 'NEEDS_SUBSCRIPTION' });
    expect(decideWrite(some, { settings: body([{ date: '2027-04-01', minutes: 0 }]), version: 3 }, c, topics)).toMatchObject({ ok: false, code: 'VALIDATION_FAILED' });
  });
  it('names the body’s dates that had begun or passed, and applies the rest', () => {
    const r = ok(decideWrite(some, { settings: body([{ from: '2026-12-12', to: '2026-12-13', minutes: 0 }]), version: 3 }, c, topics));
    expect(r.skipped).toEqual(['2026-12-12']);
    expect(r.settings.days).toEqual([{ from: '2026-12-13', to: '2026-12-13', minutes: 0 }]);
  });
});
