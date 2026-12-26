import type { SegmentId } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { previewFor } from './preview';
import { applyUpdate, type CatalogueView } from './profile';
import { choiceOf, dayLabel, DEFAULT_CHOICE, examPhrase, examWhen, liveLine, spanOf, toExamLine, wordsOf, type PlanWords } from './public-preview';

const SEGS = {
  mbbs: { title: 'MBBS student', hasSpecialty: false, hasResidencyYear: false, examIds: ['mbbs-prof', 'neet-pg'] },
  pg: { title: 'PG aspirant', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg', 'ini-cet'] },
  resident: { title: 'Resident', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam', 'neet-ss'] },
  practice: { title: 'Clinical practice', hasSpecialty: true, hasResidencyYear: false, examIds: ['plab2', 'neet-ss'] },
};
const NAMES: Record<string, string> = { 'mbbs-prof': 'MBBS university exam', 'neet-pg': 'NEET PG', 'ini-cet': 'INI-CET', 'exit-exam': 'Exit exam', 'neet-ss': 'NEET SS', plab2: 'PLAB 2' };
const cat: CatalogueView = {
  segment: (id: SegmentId) => SEGS[id] ?? null,
  stageOpen: () => true,
  specialtyExists: (id) => ['general-medicine', 'general-surgery'].includes(id),
  examName: (id) => NAMES[id] ?? null,
  usualDate: (examId, _today, year) => (!NAMES[examId] ? null : examId === 'exit-exam' ? (year === 1 ? '2028-05-15' : '2027-05-15') : '2027-08-15'),
  defaultSpecialtyId: 'general-medicine',
};
const TODAY = '2026-12-13'; // a Sunday
const NOW = new Date('2026-12-13T10:00:00Z');
const at = (segment: string, specialtyId = '-', residencyYear = '-', examId = '-', minutes = '-') => ({ segment, specialtyId, residencyYear, examId, minutes });
/** The goal a choice makes, through onboarding's own rules; the refusal's words when it makes none. */
const goal = (p: ReturnType<typeof at>) => {
  const c = choiceOf(p, cat);
  if (!c.ok) return c.message;
  const u = applyUpdate(null, c.body, cat, TODAY, NOW);
  return u.ok ? u.state : u.message;
};

describe('choiceOf: the five places of the path, as the save onboarding would make', () => {
  it('the site\'s first plan is a first-year resident on the pilot subject, 15 minutes, the exit exam', () => {
    expect(goal(DEFAULT_CHOICE)).toMatchObject({ segment: 'resident', specialtyId: 'general-medicine', residencyYear: 1, examId: 'exit-exam', targetDate: '2028-05-15', dailyMinutes: 15 });
  });

  it.each(Object.keys(SEGS))('a stage alone (%s) makes a whole goal: each default depends on the stage', (segment) => {
    const g = goal(at(segment));
    const stage = SEGS[segment as SegmentId];
    expect(g).toMatchObject({ segment, examId: stage.examIds[0], dailyMinutes: 15, residencyYear: stage.hasResidencyYear ? 1 : null, specialtyId: stage.hasSpecialty ? 'general-medicine' : null });
    expect((g as { completedAt: Date | null }).completedAt).toEqual(NOW);
  });

  it('takes what is given', () => {
    expect(goal(at('resident', 'general-surgery', '3', 'neet-ss', '45'))).toMatchObject({ specialtyId: 'general-surgery', residencyYear: 3, examId: 'neet-ss', targetDate: '2027-08-15', dailyMinutes: 45 });
    expect(goal(at('resident', '-', '2'))).toMatchObject({ residencyYear: 2, targetDate: '2027-05-15' });
  });

  it('refuses what onboarding refuses, in its words', () => {
    expect(goal(at('intern'))).toBe('Unknown stage "intern".');
    expect(goal(at('mbbs', 'general-medicine'))).toBe("A specialty doesn't apply to MBBS student.");
    expect(goal(at('pg', '-', '2'))).toBe('A year of residency applies only to residents, not to PG aspirant.');
    expect(goal(at('resident', 'cardiology'))).toBe('Unknown specialty "cardiology".');
    expect(goal(at('resident', '-', '-', 'neet-pg'))).toBe('NEET PG is not an exam for Resident.');
    expect(goal(at('resident', '-', '-', 'fmge'))).toBe('Unknown exam "fmge".');
  });

  it('refuses a year or a daily time that is not on offer', () => {
    for (const year of ['0', '4', '01', 'x']) expect(goal(at('resident', '-', year))).toBe('A year of residency is 1, 2 or 3.');
    for (const minutes of ['20', '0', '015', '15m', '90']) expect(goal(at('resident', '-', '-', '-', minutes))).toBe('The daily time is one of 15, 30, 45, 60 minutes.');
  });
});

const exit = { name: 'Exit exam', kind: 'months' as const, announced: false };
const base = (over: Partial<PlanWords> = {}): PlanWords => ({
  today: TODAY,
  stage: { title: 'Resident' },
  subject: 'Medicine',
  residencyYear: 1,
  exam: exit,
  targetDate: '2028-05-15',
  dailyMinutes: 15,
  preview: previewFor(TODAY, '2028-05-15', 15, 5100, true),
  queue: [
    { title: 'Fever of unknown origin', minutes: 12, day: 0 },
    { title: 'Community-acquired pneumonia', minutes: 14, day: 1 },
    { title: 'Infective endocarditis', minutes: 15, day: 2 },
    { title: 'Acute kidney injury', minutes: 13, day: 3 },
    { title: 'Diabetic ketoacidosis', minutes: 14, day: 4 },
  ],
  ...over,
});

describe('wordsOf: the plan card', () => {
  it('the approved board\'s example, word for word (the site\'s stored plan, seen on 13 Dec 2026)', () => {
    expect(wordsOf(base())).toEqual({
      summary: 'Resident · Medicine · 1st year · 15 min',
      headline: '17 months',
      toExam: 'to your exit exam, usually May 2028',
      facts: [
        { label: 'Once through Medicine', value: 'by Nov 2027' },
        { label: 'First mock', value: 'Sun 3 Jan' },
      ],
      tonight: { title: 'Fever of unknown origin', minutes: 12 },
      upNext: [
        { title: 'Community-acquired pneumonia', date: '2026-12-14', day: 'Mon' },
        { title: 'Infective endocarditis', date: '2026-12-15', day: 'Tue' },
        { title: 'Acute kidney injury', date: '2026-12-16', day: 'Wed' },
      ],
      live: { count: 5, line: '5 Medicine notes are live now. Your plan uses the full course.' },
    });
  });

  it('a stage without a year leaves no empty place in the summary', () => {
    expect(wordsOf(base({ stage: { title: 'MBBS student' }, residencyYear: null, dailyMinutes: 30 })).summary).toBe('MBBS student · Medicine · 30 min');
    expect(wordsOf(base({ residencyYear: 3 })).summary).toBe('Resident · Medicine · 3rd year · 15 min');
  });

  it('says how many times through, from the rounds that fit', () => {
    const fact = (minutes: 15 | 30 | 45 | 60, pass = 5100) => wordsOf(base({ preview: previewFor(TODAY, '2028-05-15', minutes, pass, true) })).facts[0];
    expect(fact(30)).toEqual({ label: 'Twice through Medicine', value: 'by Nov 2027' });
    expect(fact(45)).toEqual({ label: 'Three times through Medicine', value: 'by Nov 2027' });
    expect(fact(60, 300)?.label).toBe(`${Math.floor((427 * 60) / 300)} times through Medicine`);
    // Not even one round fits: one pass ends after the exam, and the card says so in the app's words.
    expect(fact(15, 50_000)).toEqual({ label: 'Once through Medicine', value: 'Not before the exam' });
  });

  it('the first mock is never after the exam: close to it, it is half-way there', () => {
    // The exam is 20 days away: the first Sunday three weeks out (3 Jan) would come after it.
    const p = previewFor(TODAY, '2027-01-02', 15, 5100, true);
    expect(wordsOf(base({ preview: p, targetDate: '2027-01-02' })).facts[1]).toEqual({ label: 'First mock', value: 'Wed 23 Dec' });
  });

  it('nothing published: no topic tonight, none next, and the line says the notes are being written', () => {
    expect(wordsOf(base({ queue: [] }))).toMatchObject({ tonight: null, upNext: [], live: { count: 0, line: 'Medicine notes are being written. Your plan uses the full course.' } });
  });

  it('a second topic that still fits today reads "Tonight"; from a week on, the date; days need not follow one another', () => {
    const queue = [
      { title: 'A', minutes: 6, day: 0 },
      { title: 'B', minutes: 7, day: 0 },
      { title: 'C', minutes: 40, day: 1 },
      { title: 'D', minutes: 10, day: 8 },
      { title: 'E', minutes: 10, day: 9 },
    ];
    expect(wordsOf(base({ queue })).upNext).toEqual([
      { title: 'B', date: '2026-12-13', day: 'Tonight' },
      { title: 'C', date: '2026-12-14', day: 'Mon' },
      { title: 'D', date: '2026-12-21', day: '21 Dec' },
    ]);
  });
});

describe('the words, one rule each', () => {
  it('the span: months from two up, then weeks, then days, each in the singular at one', () => {
    expect(spanOf({ monthsLeft: 17, daysLeft: 519 })).toBe('17 months');
    expect(spanOf({ monthsLeft: 2, daysLeft: 61 })).toBe('2 months');
    expect(spanOf({ monthsLeft: 1, daysLeft: 45 })).toBe('6 weeks');
    expect(spanOf({ monthsLeft: 0, daysLeft: 14 })).toBe('2 weeks');
    expect(spanOf({ monthsLeft: 0, daysLeft: 13 })).toBe('13 days');
    expect(spanOf({ monthsLeft: 0, daysLeft: 1 })).toBe('1 day');
  });

  it('every exam of the catalogue reads as a doctor would say it', () => {
    const said = ['MBBS university exam', 'NEET PG', 'INI-CET', 'NEET SS', 'Exit exam', 'USMLE Step 1', 'USMLE Step 2 CK', 'USMLE Step 3', 'PLAB 1', 'PLAB 2', 'AMC MCQ', 'AMC clinical'].map(examPhrase);
    expect(said).toEqual(['your MBBS university exam', 'NEET PG', 'INI-CET', 'NEET SS', 'your exit exam', 'USMLE Step 1', 'USMLE Step 2 CK', 'USMLE Step 3', 'PLAB 1', 'PLAB 2', 'AMC MCQ', 'AMC clinical']);
  });

  it('the exam line: a usual month, a rolling exam, an announced date', () => {
    expect(toExamLine({ name: 'NEET PG', kind: 'months', announced: false }, '2027-08-15')).toBe('to NEET PG, usually Aug 2027');
    expect(toExamLine({ name: 'USMLE Step 1', kind: 'rolling', announced: false }, '2027-09-15')).toBe('to USMLE Step 1, if you sit it in Sep 2027');
    expect(toExamLine({ name: 'NEET PG', kind: 'months', announced: true }, '2027-08-12')).toBe('to NEET PG on 12 Aug 2027');
    expect(toExamLine({ name: 'USMLE Step 1', kind: 'rolling', announced: true }, '2027-09-02')).toBe('to USMLE Step 1 on 2 Sep 2027');
  });

  it('a day: tonight, the six days after by name, then the date', () => {
    expect([0, 1, 6, 7, 20].map((d) => dayLabel(TODAY, d))).toEqual(['Tonight', 'Mon', 'Sat', '20 Dec', '2 Jan']);
  });

  it('the live line: one note, many, the whole course live, none', () => {
    expect(liveLine('Medicine', 1, true)).toBe('1 Medicine note is live now. Your plan uses the full course.');
    expect(liveLine('Surgery', 312, false)).toBe('312 Surgery notes are live now.');
    expect(liveLine('Surgery', 0, true)).toBe('Surgery notes are being written. Your plan uses the full course.');
  });
});

describe('the opening (ADR-0034)', () => {
  it('an exam\'s month in words', () => {
    expect(examWhen({ kind: 'months', months: [5] }, null)).toBe('usually held in May');
    expect(examWhen({ kind: 'months', months: [6, 12] }, null)).toBe('usually held in June or December');
    expect(examWhen({ kind: 'months', months: [1, 6, 11] }, null)).toBe('usually held in January, June or November');
    expect(examWhen({ kind: 'rolling', leadMonths: 10 }, null)).toBe('booked any time');
    expect(examWhen({ kind: 'months', months: [8] }, '2027-08-12')).toBe('announced for Aug 2027');
  });

  it('a date she changed is said as hers, never as the usual month', () => {
    expect(toExamLine({ ...exit, changed: true }, '2027-03-15')).toBe('to your exit exam, Mar 2027 (you changed it)');
  });
});
