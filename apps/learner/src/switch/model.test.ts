import type { PathProfile, PublicPreviewOptions, SwitchPreviewResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { changePairs, earlierLine, goalLine, keptLine, shownGoal, stillNeeds, withDate, withExam, withMinutes, withSpecialty, withStage, withYear } from './model';

const exam = (id: string, name: string, month: number) => ({ id, name, calendar: { kind: 'months' as const, months: [month] }, announcedDate: null, when: '', country: 'India' });
const options: PublicPreviewOptions = {
  segments: [
    { id: 'pg', title: 'PG aspirant', subtitle: 'NEET PG', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg'] },
    { id: 'resident', title: 'Resident', subtitle: 'Learn your specialty', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam'] },
    { id: 'practice', title: 'Clinical practice', subtitle: 'Stay sharp', hasSpecialty: true, hasResidencyYear: false, examIds: ['neet-ss'] },
  ],
  specialties: [{ id: 'general-medicine', name: 'General Medicine', short: 'Medicine', degree: 'MD', group: 'medical', names: [], notes: 545 }],
  exams: [exam('neet-pg', 'NEET PG', 8), exam('exit-exam', 'Exit exam', 5), exam('neet-ss', 'NEET SS', 3)],
  dailyMinutes: [15, 30, 45, 60],
};
const [pg, resident, practice] = options.segments as [PublicPreviewOptions['segments'][number], PublicPreviewOptions['segments'][number], PublicPreviewOptions['segments'][number]];
const preview = (daysLeft: number) => ({ monthsLeft: 1, daysLeft, rounds: 1, pathDoneBy: '2027-04-01', firstMock: '2027-01-03', roundsByMinutes: [], provisional: true });
const saved = {
  segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDate: '2028-05-15', targetDateSetBy: 'calendar',
  dailyMinutes: 30, textbook: "Harrison’s 21e", step: 'done', completedAt: '2026-12-01T00:00:00.000Z', preview: preview(521), reminder: null, timezone: 'Asia/Kolkata',
} as PathProfile;
const change = (over: object) => ({ profile: saved, changed: true, restarts: true, today: { status: 'ready', finishBy: '2027-08-10' }, topicsKept: 0, topicsElsewhere: 0, ...over }) as unknown as SwitchPreviewResponse;

describe('Change my goal', () => {
  it('a new stage starts the goal over but keeps a daily time already picked; the saved stage again is no change', () => {
    expect(withStage({ examId: 'exit-exam', dailyMinutes: 45 }, saved, pg)).toEqual({ segment: 'pg', residencyYear: null, dailyMinutes: 45 });
    expect(withStage({ segment: 'pg', dailyMinutes: 45 }, saved, resident)).toEqual({ dailyMinutes: 45 });
    // The stage already chosen, tapped again, undoes nothing.
    expect(withStage({ residencyYear: 2 }, saved, resident)).toEqual({ residencyYear: 2 });
  });
  it('a specialty she has named comes along to a stage that has one', () => {
    expect(withStage({}, saved, practice)).toEqual({ segment: 'practice', residencyYear: null, specialtyId: 'general-medicine' });
    expect(withStage({}, { ...saved, segment: 'pg', specialtyId: null }, practice)).toEqual({ segment: 'practice', residencyYear: null });
  });
  it('never chooses a specialty or a year for her', () => {
    expect(stillNeeds(options.segments, { segment: 'resident', residencyYear: null })).toBe('specialty');
    expect(stillNeeds(options.segments, { segment: 'resident', residencyYear: null, specialtyId: 'general-medicine' })).toBe('year');
    expect(stillNeeds(options.segments, { segment: 'pg', residencyYear: null })).toBeNull();
    expect(stillNeeds(options.segments, { dailyMinutes: 45 })).toBeNull();
  });
  it('a new exam or year drops a date picked for the old one; a date can go back to the usual', () => {
    expect(withExam({ segment: 'pg', targetDate: '2027-08-01' }, 'neet-pg')).toEqual({ segment: 'pg', examId: 'neet-pg' });
    expect(withYear({ targetDate: '2027-08-01', examId: 'neet-ss' }, 2)).toEqual({ examId: 'neet-ss', residencyYear: 2 });
    expect(withDate({ examId: 'neet-ss', targetDate: '2027-08-01' }, null)).toEqual({ examId: 'neet-ss' });
    expect(withDate({}, '2027-08-01')).toEqual({ targetDate: '2027-08-01' });
    expect(withMinutes(withSpecialty({}, 'general-medicine'), 60)).toEqual({ specialtyId: 'general-medicine', dailyMinutes: 60 });
  });
  it('names a goal in one line', () => {
    expect(goalLine(options, saved)).toBe('MD General Medicine exit exam · May 2028');
    expect(goalLine(options, { segment: 'pg', specialtyId: null, examId: 'neet-pg', targetDate: '2027-08-18' })).toBe('NEET PG · Aug 2027');
  });
  it('shows old and new from the server’s two plans, and the old only where it differs', () => {
    expect(changePairs(saved, '2027-11-20', change({ profile: { ...saved, preview: preview(250) } }))).toEqual([
      { label: 'Weeks left', was: '74', now: '35' },
      { label: 'Notes done by', was: 'Nov 2027', now: 'Aug 2027' },
    ]);
    expect(changePairs(saved, '2027-08-01', change({}))).toEqual([
      { label: 'Weeks left', was: null, now: '74' },
      { label: 'Notes done by', was: null, now: 'Aug 2027' },
    ]);
    // Nothing published for the new goal yet: said, never a made-up month. Nothing left to read: no line.
    expect(changePairs(saved, '2027-11-20', change({ today: { status: 'noTopics', finishBy: null } }))[1]).toEqual({ label: 'Notes done by', was: 'Nov 2027', now: 'On the way' });
    expect(changePairs(saved, null, change({ today: { status: 'pathDone', finishBy: null } }))).toHaveLength(1);
  });
  it('says what stays, whatever path it counts on', () => {
    expect(keptLine({ topicsKept: 40, topicsElsewhere: 1 })).toBe('Your 41 finished notes, cards and answers stay.');
    expect(keptLine({ topicsKept: 1, topicsElsewhere: 0 })).toBe('Your 1 finished note, cards and answers stay.');
    expect(keptLine({ topicsKept: 0, topicsElsewhere: 0 })).toBe('Your reading, cards and answers stay.');
  });
  it('keeps the earlier goal in view, with its daily time when that changed too', () => {
    const line = earlierLine(options, { changedAt: '2026-12-11T06:00:00.000Z', from: saved, to: { ...saved, segment: 'pg' }, topicsFinished: 1 });
    expect(line).toBe('Earlier: Resident, MD General Medicine exit exam · May 2028 · 1 note finished · changed 11 Dec');
    const faster = earlierLine(options, { changedAt: '2026-12-11T06:00:00.000Z', from: saved, to: { ...saved, segment: 'pg', dailyMinutes: 45 }, topicsFinished: 2 });
    expect(faster).toBe('Earlier: Resident, MD General Medicine exit exam · May 2028 · 30 min a day · 2 notes finished · changed 11 Dec');
  });
  it('keeps the choices while a preview loads or after it is refused, so the doctor can fix one', () => {
    const to = { ...saved, segment: 'pg', residencyYear: null, specialtyId: null, examId: 'neet-pg' } as PathProfile;
    const ready = { state: 'ready', data: { profile: to } } as unknown as Parameters<typeof shownGoal>[1];
    expect(shownGoal({}, { state: 'none' }, to, saved)).toBe(saved);
    expect(shownGoal({ segment: 'pg' }, ready, null, saved)).toBe(to);
    expect(shownGoal({ segment: 'pg', targetDate: '2026-01-01' }, { state: 'error', message: 'The exam date must be in the future.' }, to, saved)).toBe(to);
    expect(shownGoal({ segment: 'pg' }, { state: 'loading' }, to, saved)).toBe(to);
    // A stage change refused before any answer: the saved goal's choices stay, never none.
    expect(shownGoal({ segment: 'pg' }, { state: 'error', message: 'Your exam date has passed; choose a new one.' }, null, saved)).toBe(saved);
  });
});
