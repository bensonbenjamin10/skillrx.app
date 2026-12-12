import type { PathNote, PathPlan, PathWeek } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { countOf, dateRange, doneCopy, earlierLine, earlierTitle, hasParts, headerLine, leftoverLabel, leftoverLine, markOf, mockTitle, noteLabel, paceChip, partCount, stepsOf, titlesOf, weekLabel, weekLine, weekTitle } from './view';

const note = (over: Partial<PathNote> = {}): PathNote => ({
  slug: 'infective-endocarditis',
  title: 'Infective endocarditis',
  chapter: { number: 128, title: 'Infective endocarditis' },
  state: 'today',
  minutes: 12,
  minutesLeft: null,
  checks: 6,
  checksAnswered: 0,
  checksRight: 0,
  ...over,
});
const read = (slug: string, title: string) => note({ slug, title, state: 'read', checksAnswered: 6, checksRight: 5 });

const week = (n: number, when: PathWeek['when'], notes: PathNote[] = [], over: Partial<PathWeek> = {}): PathWeek => {
  const from = new Date(Date.UTC(2026, 11, 1 + (n - 1) * 7));
  const to = new Date(Date.UTC(2026, 11, 7 + (n - 1) * 7));
  return { week: n, from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), when, read: notes.filter((x) => x.state === 'read').length, total: notes.length, earlier: 0, notes, ...over };
};

const plan = (over: Partial<PathPlan> = {}): PathPlan => ({
  status: 'ready',
  date: '2026-12-09',
  exam: { id: 'md-exit', name: 'Exit exam', date: '2027-05-12', daysLeft: 154 },
  dailyMinutes: 30,
  onPace: true,
  behind: 0,
  topicsRead: 2,
  topicsTotal: 5,
  percent: 40,
  finishBy: '2026-12-21',
  firstMock: '2027-01-03',
  line: 'At 30 min a day you finish all 5 by 21 Dec, two weeks before your first mock.',
  week: 2,
  before: 0,
  weeks: [
    week(1, 'past', [read('fuo', 'Fever of unknown origin'), read('cap', 'Community-acquired pneumonia')]),
    week(2, 'here', [note(), note({ slug: 'aki', title: 'Acute kidney injury', state: 'continue', minutesLeft: 7 })]),
    week(3, 'ahead', [note({ slug: 'dka', title: 'Diabetic ketoacidosis', state: 'new' })]),
  ],
  parts: [
    { title: 'Infectious diseases', read: 1, total: 2 },
    { title: null, read: 1, total: 3 },
  ],
  ...over,
});

describe('the Path’s words', () => {
  it('says the exam and the days left under the title', () => {
    expect(headerLine(plan())).toBe('Exit exam, May 2027 · 154 days to go');
    expect(headerLine(plan({ exam: { id: 'x', name: 'Exit exam', date: '2026-12-10', daysLeft: 1 } }))).toBe('Exit exam, Dec 2026 · 1 day to go');
    expect(headerLine(plan({ exam: { id: 'x', name: 'Exit exam', date: '2026-12-09', daysLeft: 0 } }))).toBe('Exit exam, Dec 2026 · today');
    // A date that has passed is never "today" (the server floors the days left at 0).
    expect(headerLine(plan({ exam: { id: 'x', name: 'Exit exam', date: '2026-12-05', daysLeft: 0 } }))).toBe('Exit exam, Dec 2026 · was on 5 Dec');
  });

  it('counts the topics read, in the singular for a path of one', () => {
    expect(countOf(plan())).toEqual({ count: '2 of 5', words: 'topics read' });
    expect(countOf(plan({ topicsRead: 0, topicsTotal: 1 }))).toEqual({ count: '0 of 1', words: 'topic read' });
  });

  it('says the pace in Today’s words, and nothing on day one', () => {
    expect(paceChip(plan())).toEqual({ label: 'On pace', quiet: false });
    expect(paceChip(plan({ onPace: false, behind: 2 }))).toEqual({ label: 'Catching up', quiet: true });
    expect(paceChip(plan({ onPace: null }))).toBeNull();
    expect(paceChip(plan({ status: 'pathDone', onPace: true }))).toBeNull();
  });

  it('writes a week’s dates within a month and across its end', () => {
    expect(dateRange('2026-12-01', '2026-12-07')).toBe('1–7 Dec');
    expect(dateRange('2026-12-29', '2027-01-04')).toBe('29 Dec – 4 Jan');
    expect(weekTitle(week(2, 'here'))).toBe('Week 2 · 8–14 Dec');
  });

  it('names at most three topics and counts the rest', () => {
    const many = ['A', 'B', 'C', 'D', 'E'].map((t) => read(t.toLowerCase(), t));
    expect(titlesOf(many.slice(0, 3))).toBe('A, B, C');
    expect(titlesOf(many)).toBe('A, B, C and 2 more');
  });

  it('says what was read in a past week, what this week holds, and what is coming', () => {
    const [past, here, ahead] = plan().weeks;
    expect(weekLine(past!)).toBe('2 read · Fever of unknown origin, Community-acquired pneumonia');
    expect(weekLine(week(1, 'past'))).toBe('Nothing read');
    expect(weekLine(here!)).toBe('0 of 2 read');
    // Leftovers from earlier weeks are counted in the week's total and said in one line, not listed.
    expect(weekLine(week(3, 'here', [note()], { total: 5, earlier: 4 }))).toBe('0 of 5 read');
    // The counted line is a door to the Library; its two last words never part, and its name is the words on it.
    expect(leftoverLine(4)).toEqual({ count: '+4 more from earlier weeks, in ', door: 'the\u00A0Library' });
    expect(leftoverLabel(1)).toBe('+1 more from earlier weeks, in the Library');
    expect(leftoverLabel(48)).toBe('+48 more from earlier weeks, in the Library');
    expect(weekLine(ahead!)).toBe('1 topic · Diabetic ketoacidosis');
  });

  it('marks a week behind with nothing read as a dot, never the ring of a week to come', () => {
    expect(markOf({ kind: 'week', week: week(1, 'past') })).toBe('empty');
    expect(markOf({ kind: 'week', week: week(1, 'past', [note()], { read: 1, total: 1 }) })).toBe('read');
    expect(markOf({ kind: 'week', week: week(2, 'here') })).toBe('here');
    expect(markOf({ kind: 'week', week: week(3, 'ahead', [note()]) })).toBe('open');
    expect([markOf({ kind: 'earlier', from: 1, to: 4, read: 0, open: false }), markOf({ kind: 'earlier', from: 1, to: 4, read: 2, open: true })]).toEqual(['empty', 'read']);
    expect([markOf({ kind: 'before', read: 3 }), markOf({ kind: 'mock', date: '2027-01-03' })]).toEqual(['read', 'mock']);
  });

  it('reads a week and a note aloud as one sentence each', () => {
    expect(weekLabel(plan().weeks[1]!)).toBe('Week 2, 8–14 Dec, you are here. 0 of 2 read.');
    expect(weekLabel(plan().weeks[2]!)).toBe('Week 3, 15–21 Dec. 1 topic: Diabetic ketoacidosis.');
    expect(noteLabel(note())).toBe('Infective endocarditis. Today, about 12 min, 6 checks.');
    expect(noteLabel(note({ state: 'continue', minutesLeft: 7 }))).toBe('Infective endocarditis. Continue, 7 min left.');
  });

  it('names the first mock with its weekday', () => {
    expect(mockTitle('2027-01-03')).toBe('First mock · Sun 3 Jan');
  });

  it('counts a part, and shows the parts only once one is named', () => {
    expect(partCount({ title: 'Kidney', read: 0, total: 1 })).toBe('0 of 1 read');
    expect(hasParts(plan())).toBe(true);
    expect(hasParts(plan({ parts: [{ title: null, read: 2, total: 5 }] }))).toBe(false);
  });

  it('closes the path in the singular for a path of one note', () => {
    expect(doneCopy(plan({ topicsTotal: 5 })).title).toBe('All 5 notes read');
    expect(doneCopy(plan({ topicsTotal: 1 })).title).toBe('Your note is read');
  });
});

describe('the rail’s steps', () => {
  const kinds = (p: PathPlan, all = false) => stepsOf(p, all).map((s) => (s.kind === 'week' ? `week ${s.week.week}` : s.kind));

  it('lists the weeks in order and puts the first mock after the last of them', () => {
    expect(kinds(plan())).toEqual(['week 1', 'week 2', 'week 3', 'mock']);
  });

  it('puts the first mock between the weeks its date falls between', () => {
    expect(kinds(plan({ firstMock: '2026-12-14' }))).toEqual(['week 1', 'week 2', 'mock', 'week 3']);
    expect(kinds(plan({ firstMock: null }))).toEqual(['week 1', 'week 2', 'week 3']);
  });

  it('leads with what was read before this plan', () => {
    const steps = stepsOf(plan({ before: 3 }), false);
    expect(steps[0]).toEqual({ kind: 'before', read: 3 });
  });

  it('folds past weeks older than the last two into one step, until asked for them', () => {
    const weeks = [week(1, 'past', [read('a', 'A')]), week(2, 'past'), week(3, 'past', [read('b', 'B')]), week(4, 'past'), week(5, 'here', [note()])];
    const p = plan({ weeks, week: 5 });
    expect(kinds(p)).toEqual(['earlier', 'week 3', 'week 4', 'week 5', 'mock']);
    const fold = stepsOf(p, false)[0]!;
    expect(fold).toEqual({ kind: 'earlier', from: 1, to: 2, read: 1, open: false });
    expect(earlierTitle(fold as { from: number; to: number })).toBe('Weeks 1–2');
    expect(earlierLine(1)).toBe('1 topic read');
    expect(earlierLine(0)).toBe('Nothing read');
    // Opened, the fold stays as their heading (with Hide), so the way back is where the doctor's focus is.
    expect(kinds(p, true)).toEqual(['earlier', 'week 1', 'week 2', 'week 3', 'week 4', 'week 5', 'mock']);
    expect(stepsOf(p, true)[0]).toMatchObject({ kind: 'earlier', open: true });
  });

  it('does not fold a single older week', () => {
    const weeks = [week(1, 'past'), week(2, 'past'), week(3, 'past'), week(4, 'here', [note()])];
    expect(kinds(plan({ weeks, week: 4 }))).toEqual(['week 1', 'week 2', 'week 3', 'week 4', 'mock']);
  });
});
