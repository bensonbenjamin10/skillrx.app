import { describe, expect, it } from 'vitest';
import { NO_WEEKS, settingsOf, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';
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
const yours = (s: StoredWeeks, today = c.today, t = topics) => yourWeeksOf(settingsOf(s, { ...c, today }), s, t, today);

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
        { from: '2026-12-15', to: '2026-12-17', minutes: 15, label: 'Tue 15 to Thu 17 Dec', value: '15 min a day' },
        { from: '2026-12-18', to: '2026-12-18', minutes: 0, label: 'Fri 18 Dec', value: 'Off' },
      ],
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
