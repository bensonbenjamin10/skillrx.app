import type { NotificationSettings, PathNote, PathPlan, PublicPreviewOptions } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { initials, noticesValue, orderParts, partGroups, partsOf, roleLine, trackOf, weekSaid, weekTiles, weeksValue } from './model';

const options = {
  segments: [
    { id: 'mbbs', title: 'MBBS student', hasSpecialty: false },
    { id: 'resident', title: 'Resident', hasSpecialty: true },
    { id: 'practice', title: 'Practising doctor', hasSpecialty: true },
  ],
  specialties: [{ id: 'gm', name: 'General Medicine', degree: 'MD' }],
} as unknown as PublicPreviewOptions;

const plan = (p: Partial<PathPlan> = {}): PathPlan => ({
  status: 'ready', date: '2026-12-25', exam: { id: 'exit', name: 'Exit exam', date: '2028-05-15', daysLeft: 507 }, dailyMinutes: 45, onPace: true, behind: 0,
  topicsRead: 41, topicsTotal: 545, percent: 7, finishBy: '2027-11-12', firstMock: null, line: 'At 45 min a day you finish all 545 by Fri 12 Nov 2027.', week: 4, before: 0, weeks: [], yourWeeks: null,
  parts: [{ title: 'Cardiology', read: 14, total: 78 }, { title: 'Endocrinology', read: 0, total: 46 }, { title: 'Nephrology', read: 4, total: 8 }], ...p,
});

describe('who she is', () => {
  it('names the stage with its year and specialty', () => {
    expect(roleLine(options, { segment: 'resident', residencyYear: 1, specialtyId: 'gm' })).toBe('First-year resident, MD General Medicine');
    expect(roleLine(options, { segment: 'practice', residencyYear: null, specialtyId: 'gm' })).toBe('Practising doctor, General Medicine');
    expect(roleLine(options, { segment: 'mbbs', residencyYear: null, specialtyId: null })).toBe('MBBS student');
    expect(roleLine(options, { segment: null, residencyYear: null, specialtyId: null })).toBeNull();
  });
  it('takes her initials from her names, never from a title', () => {
    expect([initials('Dr Priya Nair'), initials('priya'), initials('Dr.'), initials(null)]).toEqual(['PN', 'P', '', '']);
  });
});

describe('where the plan stands', () => {
  it('is on track while the finish comes before the exam, and says the server’s line', () => {
    const t = trackOf(plan());
    expect(t).toMatchObject({ title: 'On track', late: false, line: 'At 45 min a day you finish all 545 by Fri 12 Nov 2027.' });
    expect(t.at).toBeCloseTo(322 / 507, 2);
    expect(t.ends.map((e) => e.value)).toEqual(['41 of 545', 'May 2028', '507 days']);
  });
  it('keeps amber for a finish that misses the exam', () => {
    expect(trackOf(plan({ onPace: false, behind: 3 }))).toMatchObject({ title: 'A little behind', late: false });
    expect(trackOf(plan({ finishBy: '2028-06-01' }))).toMatchObject({ title: 'Behind', late: true, at: 1 });
  });
  it('says so when no notes are out yet, and when all are read', () => {
    expect(trackOf(plan({ status: 'noTopics', topicsTotal: 0, topicsRead: 0, finishBy: null, line: null }))).toMatchObject({ title: 'Starting soon', at: null });
    expect(trackOf(plan({ status: 'pathDone', finishBy: null, line: null }))).toMatchObject({ title: 'All read', at: 1 });
  });
  it('holds on the day of the exam', () => {
    expect(trackOf(plan({ date: '2028-05-15', finishBy: '2028-05-15', exam: { id: 'exit', name: 'Exit exam', date: '2028-05-15', daysLeft: 0 } }))).toMatchObject({ late: false, at: 1 });
  });
  it('says a date gone by is past, never that the exam is today', () => {
    const t = trackOf(plan({ date: '2028-05-18', finishBy: '2028-06-01', exam: { id: 'exit', name: 'Exit exam', date: '2028-05-15', daysLeft: 0 } }));
    expect(t.title).toBe('Exam date passed');
    expect(t.line).toContain('15 May');
    expect(t.ends.map((e) => e.label)).toEqual(['Read', 'Exit exam']);
  });
});

describe('this week', () => {
  const days = ['21', '22', '23', '24', '25', '26', '27'].map((d) => ({ date: `2026-12-${d}`, active: ['21', '22', '24', '25'].includes(d), off: d === '23' }));
  const note = (slug: string, readOn: string | null) => ({ slug, readOn }) as PathNote;
  const weeks = [{ notes: [note('a', '2026-12-21'), note('b', '2026-12-24')] }, { notes: [note('c', '2026-12-24'), note('d', null)] }] as unknown as PathPlan['weeks'];
  const tiles = weekTiles({ date: '2026-12-25', week: { days, streak: 2 } }, { weeks });
  it('ticks the days she studied and counts the notes read on each, across two weeks of the plan', () => {
    expect(tiles.map((t) => [t.day, t.done, t.read, t.off, t.today])).toEqual([
      ['Mon', true, 1, false, false], ['Tue', true, 0, false, false], ['Wed', false, 0, true, false], ['Thu', true, 2, false, false], ['Fri', true, 0, false, true], ['Sat', false, 0, false, false], ['Sun', false, 0, false, false],
    ]);
    expect(weekSaid(tiles)).toBe('3 notes read this week. You studied on Monday, Tuesday, Thursday and Friday.');
  });
  it('says so when nothing is read yet', () => {
    expect(weekSaid(tiles.map((t) => ({ ...t, done: false, read: 0 })))).toBe('Nothing read yet this week.');
  });
});

describe('the book by part', () => {
  const parts = partsOf(plan());
  it('puts the furthest first, the least read first, or goes by name', () => {
    expect(orderParts(parts, 'furthest').map((p) => p.title)).toEqual(['Nephrology', 'Cardiology', 'Endocrinology']);
    expect(orderParts(parts, 'least').map((p) => p.title)).toEqual(['Endocrinology', 'Cardiology', 'Nephrology']);
    expect(orderParts(parts, 'name').map((p) => p.title)).toEqual(['Cardiology', 'Endocrinology', 'Nephrology']);
  });
  it('keeps started and not started apart, and finds a part by its name', () => {
    expect(partGroups(parts, '', 'furthest').map((g) => [g.title, g.items.length])).toEqual([['Started', 2], ['Not started', 1]]);
    expect(partGroups(parts, 'card', 'name')).toEqual([{ title: '', items: [parts[0]] }]);
    expect(partGroups(parts, 'skin', 'least')).toEqual([]);
  });
  it('names the chapters that sit in no part', () => {
    expect(partsOf(plan({ parts: [{ title: 'Cardiology', read: 0, total: 1 }, { title: null, read: 0, total: 2 }] })).map((p) => p.title)).toEqual(['Cardiology', 'Other chapters']);
  });
});

describe('what the settings are set to', () => {
  const n = (p: Partial<NotificationSettings>): NotificationSettings => ({ reminder: null, comeback: true, wins: true, pausedUntil: null, whatsappStopped: false, ...p });
  const now = new Date('2026-12-25T10:00:00Z');
  const reminder = { time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false };
  it('says the reminder’s time, that it is paused, or off', () => {
    expect(noticesValue(n({ reminder }), now)).toBe('9\u00a0pm daily');
    expect(noticesValue(n({ reminder, pausedUntil: '2026-12-26T10:00:00Z' }), now)).toBe('Paused');
    expect(noticesValue(n({ reminder, pausedUntil: '2026-12-24T10:00:00Z' }), now)).toBe('9\u00a0pm daily');
    expect([noticesValue(n({}), now), noticesValue(null, now)]).toEqual(['Reminder off', null]);
  });
  it('counts the changes set for the weeks ahead', () => {
    const row = { label: 'x', value: 'Off', cut: false, note: null, from: '2026-12-26', to: '2026-12-26', minutes: 0 };
    expect(weeksValue(plan())).toBe('No changes');
    expect(weeksValue(plan({ yourWeeks: { line: null, rows: [row], note: null, first: null, version: 1 } as PathPlan['yourWeeks'] }))).toBe('1 change');
  });
});
