import { describe, expect, it } from 'vitest';
import { NO_WEEKS, settingsOf, type FreeLimit, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';
import { dayWord, minutesNote, optionsOf, runWord, yourWeeksOf } from './weeks-view';

// The boards' doctor: on Sat 12 Dec she set Neurology first, Tue 15 to Thu 17 Dec at 15 min, and Fri 18 Dec off.
const c: WeeksContext = { today: '2026-12-12', start: '2026-12-01', exam: '2027-05-15', dailyMinutes: 30, limit: 30 };
const topics: PathTopic[] = [
  { slug: 'fuo', title: 'Fever of unknown origin', part: 'Infectious diseases', unread: true },
  { slug: 'stroke', title: 'Stroke', part: 'Neurology', unread: true },
  { slug: 'epilepsy', title: 'Epilepsy', part: 'Neurology', unread: true },
  { slug: 'aki', title: 'Acute kidney injury', part: 'Kidney', unread: true },
  { slug: 'ckd', title: 'Chronic kidney disease', part: 'Kidney', unread: false },
  { slug: 'gout', title: 'Gout', part: null, unread: true },
];
const hers: StoredWeeks = {
  ...NO_WEEKS,
  days: [
    { date: '2026-12-15', minutes: 15 },
    { date: '2026-12-16', minutes: 15 },
    { date: '2026-12-17', minutes: 15 },
    { date: '2026-12-18', minutes: 0 },
  ],
  firsts: [{ from: '2026-12-13', first: { kind: 'part', title: 'Neurology' } }],
  version: 1,
};
const yours = (s: StoredWeeks, today = c.today, t = topics, free: FreeLimit | null = null, dailyMinutes = c.dailyMinutes) =>
  yourWeeksOf(settingsOf(s, { ...c, today, dailyMinutes }), s, t, { today, dailyMinutes, free });

describe('dates as a doctor reads them', () => {
  it('weekday, day, month, no year; a run names its month once when it stays in one', () => {
    expect(dayWord('2026-12-18')).toBe('Fri 18 Dec');
    expect(runWord({ from: '2026-12-18', to: '2026-12-18' })).toBe('Fri 18 Dec');
    expect(runWord({ from: '2026-12-15', to: '2026-12-17' })).toBe('Tue 15 to Thu 17 Dec');
    expect(runWord({ from: '2026-12-30', to: '2027-01-02' })).toBe('Wed 30 Dec to Sat 2 Jan');
  });
});

describe('Your weeks, as the Path and Me show it', () => {
  it('is the boards’ rows: what is first above the days, each with its own words', () => {
    expect(yours(hers)).toEqual({
      line: 'Your weeks: 15 min on Tue 15 to Thu 17 Dec, off on Fri 18 Dec and 1 more',
      rows: [
        { from: '2026-12-15', to: '2026-12-17', minutes: 15, label: 'Tue 15 to Thu 17 Dec', value: '15 min a day', cut: false, note: null },
        { from: '2026-12-18', to: '2026-12-18', minutes: 0, label: 'Fri 18 Dec', value: 'Off', cut: false, note: null },
      ],
      note: null,
      first: { label: 'Neurology', from: '2026-12-13', line: 'Read first, from Sun 13 Dec' },
    });
  });
  it('the Path’s sentence: the days alone, what is first alone, one short day', () => {
    expect(yours({ ...hers, firsts: [] })!.line).toBe('Your weeks: 15 min on Tue 15 to Thu 17 Dec, off on Fri 18 Dec');
    expect(yours({ ...hers, days: [] })!.line).toBe('Your weeks: Neurology first');
    const one = yours({ ...hers, firsts: [], days: [{ date: '2026-12-20', minutes: 45 }] })!;
    expect([one.line, one.rows[0]!.value]).toEqual(['Your weeks: 45 min on Sun 20 Dec', '45 min']);
  });
  it('says the day "first" starts only while that day is ahead', () => {
    expect(yours(hers, '2026-12-13')!.first).toEqual({ label: 'Neurology', from: '2026-12-13', line: 'Read first' });
  });
  it('the days move out as they pass: tomorrow on only', () => {
    expect(yours(hers, '2026-12-16')!.rows.map((r) => `${r.label}: ${r.value}`)).toEqual(['Thu 17 Dec: 15 min', 'Fri 18 Dec: Off']);
    expect(yours({ ...hers, firsts: [] }, '2026-12-18')).toBeNull();
  });
  it('the row for what is first goes by itself once nothing unread is left in it, or it left the map', () => {
    const read = topics.map((t) => (t.part === 'Neurology' ? { ...t, unread: false } : t));
    expect(yours(hers, c.today, read)!.first).toBeNull();
    expect(yours({ ...hers, days: [] }, c.today, read)).toBeNull();
    expect(yours({ ...hers, days: [], firsts: [{ from: '2026-12-13', first: { kind: 'topic', slug: 'withdrawn' } }] })).toBeNull();
    // A cleared choice shows nothing; a topic shows its title.
    expect(yours({ ...hers, days: [], firsts: [...hers.firsts, { from: '2026-12-13', first: null }] })).toBeNull();
    expect(yours({ ...hers, days: [], firsts: [{ from: '2026-12-13', first: { kind: 'topic', slug: 'aki' } }] })!.line).toBe('Your weeks: Acute kidney injury first');
  });
  it('nothing set is nothing shown', () => {
    expect(yours(NO_WEEKS)).toBeNull();
  });
});

describe('a day set longer than free reading allows (set on a subscription that then ended)', () => {
  // The boards' doctor again: 30 min a day, 15 free minutes, so her limit is her daily time.
  const free: FreeLimit = { limit: 30, freeMinutesPerDay: 15 };
  const sunday = { date: '2026-12-20', minutes: 60 };
  const cut = (s: StoredWeeks, f: FreeLimit | null = free, daily = 30) => yours(s, c.today, topics, f, daily);
  it('Me keeps what she set and adds what it is for now; the card’s foot says why, once', () => {
    const w = cut({ ...hers, days: [...hers.days, sunday] })!;
    expect(w.rows.at(-1)).toEqual({ from: '2026-12-20', to: '2026-12-20', minutes: 60, label: 'Sun 20 Dec', value: '60 min', cut: true, note: '30 min for now.' });
    expect(w.rows.slice(0, 2).map((r) => [r.cut, r.note])).toEqual([[false, null], [false, null]]);
    expect(w.note).toBe('45 and 60 min need a subscription.');
  });
  it('the Path says only what will happen: a day laid at the daily time is not named and not counted', () => {
    expect(cut({ ...hers, days: [...hers.days, sunday] })!.line).toBe('Your weeks: 15 min on Tue 15 to Thu 17 Dec, off on Fri 18 Dec and 1 more');
    expect(cut({ ...hers, firsts: [], days: [...hers.days, sunday] })!.line).toBe('Your weeks: 15 min on Tue 15 to Thu 17 Dec, off on Fri 18 Dec');
    expect(cut({ ...hers, days: [sunday] })!.line).toBe('Your weeks: Neurology first');
  });
  it('with nothing left to name there is no sentence, and Me still has the row', () => {
    const w = cut({ ...hers, firsts: [], days: [sunday] })!;
    expect([w.line, w.rows.map((r) => r.note), w.note]).toEqual([null, ['30 min for now.'], '45 and 60 min need a subscription.']);
  });
  it('a run gets its line once; two rows cut each have theirs; on a 45 min daily time only 60 is cut', () => {
    const run = cut({ ...hers, firsts: [], days: [{ date: '2026-12-20', minutes: 45 }, { date: '2026-12-21', minutes: 45 }, { date: '2026-12-23', minutes: 60 }] })!;
    expect(run.rows.map((r) => `${r.label}: ${r.value}, ${r.note}`)).toEqual(['Sun 20 to Mon 21 Dec: 45 min a day, 30 min for now.', 'Wed 23 Dec: 60 min, 30 min for now.']);
    expect(run.line).toBeNull();
    const at45 = cut({ ...hers, firsts: [], days: [{ date: '2026-12-20', minutes: 30 }, { date: '2026-12-21', minutes: 60 }] }, { limit: 45, freeMinutesPerDay: 15 }, 45)!;
    expect(at45.rows.map((r) => [r.value, r.cut, r.note])).toEqual([['30 min', false, null], ['60 min', true, '45 min for now.']]);
    expect([at45.line, at45.note]).toEqual(['Your weeks: 30 min on Sun 20 Dec', '60 min needs a subscription.']);
  });
  it('she subscribes again, or billing could not say: every row is plain and the sentence names what she set', () => {
    const w = cut({ ...hers, firsts: [], days: [sunday] }, null)!;
    expect(w).toMatchObject({ line: 'Your weeks: 60 min on Sun 20 Dec', rows: [{ cut: false, note: null }], note: null });
  });
  it('a day ahead that Today already laid (her time zone moved back) is never cut: its minutes are the day’s for good', () => {
    const w = cut({ ...hers, firsts: [], days: [{ date: '2026-12-13', minutes: 60, laid: true }, sunday] })!;
    expect(w.rows.map((r) => `${r.label}: ${r.value}, ${r.cut}, ${r.note}`)).toEqual(['Sun 13 Dec: 60 min, false, null', 'Sun 20 Dec: 60 min, true, 30 min for now.']);
    expect(w.line).toBe('Your weeks: 60 min on Sun 13 Dec');
    // A run with one day still to be laid is cut as a whole: what will happen to it is not yet fixed.
    const run = cut({ ...hers, firsts: [], days: [{ date: '2026-12-13', minutes: 60, laid: true }, { date: '2026-12-14', minutes: 60 }] })!;
    expect([run.rows.map((r) => r.cut), run.line]).toEqual([[true], null]);
  });
  it('free reading longer than her daily time (30 free, 15 a day): the sentence names the minutes the day is laid at', () => {
    const generous: FreeLimit = { limit: 30, freeMinutesPerDay: 30 };
    const w = cut({ ...hers, firsts: [], days: [{ date: '2026-12-19', minutes: 45 }, sunday, { date: '2026-12-21', minutes: 30 }] }, generous, 15)!;
    // Three rows as she set them; laid, they are one run of 30 min days.
    expect(w.rows.map((r) => `${r.value}, ${r.note}`)).toEqual(['45 min, 30 min for now.', '60 min, 30 min for now.', '30 min, null']);
    expect([w.line, w.note]).toEqual(['Your weeks: 30 min on Sat 19 to Mon 21 Dec', '45 and 60 min need a subscription.']);
    expect(cut({ ...hers, firsts: [], days: [sunday] }, { limit: 15, freeMinutesPerDay: 0 }, 15)!.note).toBe('Reading more needs a subscription.');
  });
});

describe('what the guided questions offer', () => {
  const options = (over: Partial<WeeksContext> = {}, free = 15) =>
    optionsOf({ context: { ...c, ...over }, dailyMinutes: 30, freeMinutesPerDay: free, firstMock: '2026-12-27', topics, tasterSlug: 'fuo' });
  it('the days from tomorrow, the choices with what free reading allows, and the one line under them', () => {
    const o = options();
    expect(o).toMatchObject({ today: '2026-12-12', from: '2026-12-13', to: '2027-03-14', exam: '2027-05-15', firstMock: '2026-12-27', dailyMinutes: 30 });
    expect(o.minutes).toEqual([
      { minutes: 0, allowed: true },
      { minutes: 15, allowed: true },
      { minutes: 30, allowed: true },
      { minutes: 45, allowed: false },
      { minutes: 60, allowed: false },
    ]);
    expect(o.note).toBe('45 and 60 min need a subscription.');
  });
  it('a subscriber is offered every choice and no line', () => {
    const o = options({ limit: null });
    expect([o.minutes.every((m) => m.allowed), o.note]).toEqual([true, null]);
  });
  it('the line names what is off: one choice, three, and none when free reading is switched to nothing', () => {
    expect(minutesNote(45, 15)).toBe('60 min needs a subscription.');
    expect(minutesNote(15, 15)).toBe('30, 45 and 60 min need a subscription.');
    expect(minutesNote(60, 15)).toBeNull();
    expect(minutesNote(30, 0)).toBe('Reading more needs a subscription.');
    expect(minutesNote(60, 0)).toBeNull();
  });
  it('the parts and topics still unread, in the order given, without the taster', () => {
    const o = options();
    expect(o.parts).toEqual([{ title: 'Neurology', unread: 2 }, { title: 'Kidney', unread: 1 }]);
    expect(o.topics).toEqual([
      { slug: 'stroke', title: 'Stroke', part: 'Neurology' },
      { slug: 'epilepsy', title: 'Epilepsy', part: 'Neurology' },
      { slug: 'aki', title: 'Acute kidney injury', part: 'Kidney' },
      { slug: 'gout', title: 'Gout', part: null },
    ]);
  });
  it('lists at most 600 topics', () => {
    const many = Array.from({ length: 700 }, (_, n) => ({ slug: `t${n}`, title: `T ${n}`, part: 'Big', unread: true }));
    const o = optionsOf({ context: c, dailyMinutes: 30, freeMinutesPerDay: 15, firstMock: null, topics: many, tasterSlug: null });
    expect([o.topics.length, o.parts]).toEqual([600, [{ title: 'Big', unread: 700 }]]);
  });
});
