import type { OnboardingOptions, PathProfile, SwitchPreviewResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { changeLines, earlierLine, goalLine, needsYear, NO_CHANGE, shownGoal, stageDetail, withExam, withMinutes, withStage } from './model';

const options: OnboardingOptions = {
  segments: [
    { id: 'pg', title: 'PG aspirant', subtitle: 'NEET PG', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg'] },
    { id: 'resident', title: 'Resident', subtitle: 'Learn your specialty', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam'] },
  ],
  specialties: [{ id: 'general-medicine', name: 'General Medicine', degree: 'MD', textbook: "Harrison’s 21e" }],
  exams: [
    { id: 'neet-pg', name: 'NEET PG', segments: ['pg'], calendar: { kind: 'months', months: [8] }, status: 'usual', announcedDate: null },
    { id: 'exit-exam', name: 'Exit exam', segments: ['resident'], calendar: { kind: 'months', months: [5] }, status: 'usual', announcedDate: null },
  ],
  dailyMinutes: [15, 30, 45, 60],
};
const preview = (daysLeft: number) => ({ monthsLeft: 1, daysLeft, rounds: 1, pathDoneBy: '2027-04-01', firstMock: '2027-01-03', roundsByMinutes: [], provisional: true });
const saved = {
  segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDate: '2028-05-15', targetDateSetBy: 'calendar',
  dailyMinutes: 30, textbook: "Harrison’s 21e", step: 'done', completedAt: '2026-12-01T00:00:00.000Z', preview: preview(521), reminder: null, timezone: 'Asia/Kolkata',
} as PathProfile;

describe('the switch sheet', () => {
  it('a new stage starts the goal over but keeps a daily time already picked; the saved stage again is no change', () => {
    expect(withStage({ examId: 'exit-exam', dailyMinutes: 45 }, saved, 'pg', null, false)).toEqual({ segment: 'pg', residencyYear: null, dailyMinutes: 45 });
    expect(withStage({ segment: 'pg' }, saved, 'resident', 1, true)).toEqual({});
    expect(withStage({}, saved, 'resident', 2, true)).toEqual({ segment: 'resident', residencyYear: 2 });
  });
  it('a new exam drops a date picked for the old one; a resident switching in waits for their year', () => {
    expect(withExam({ segment: 'pg', targetDate: '2027-08-01' }, 'neet-pg')).toEqual({ segment: 'pg', examId: 'neet-pg' });
    expect(withMinutes({}, 60)).toEqual({ dailyMinutes: 60 });
    expect(needsYear(options, { segment: 'resident', residencyYear: null })).toBe(true);
    expect(needsYear(options, { segment: 'pg', residencyYear: null })).toBe(false);
  });
  it('names the goal as the board does', () => {
    expect(goalLine(options, saved)).toBe('MD General Medicine exit exam · May 2028');
    expect(goalLine(options, { segment: 'pg', specialtyId: null, examId: 'neet-pg', targetDate: '2027-08-18' })).toBe('NEET PG · Aug 2027');
    expect(stageDetail(options, saved)).toBe('MD General Medicine · Year 1');
  });
  it('says what the switch changes from the server’s preview, and what stays', () => {
    const p = {
      profile: { ...saved, segment: 'pg', residencyYear: null, specialtyId: null, examId: 'neet-pg', targetDate: '2027-08-18', dailyMinutes: 45, preview: preview(250) },
      changed: true,
      restarts: true,
      today: { status: 'ready', session: { topic: { title: 'Community-acquired pneumonia', minutes: 13 } }, next: null },
      topicsKept: 1,
      topicsElsewhere: 0,
    } as unknown as SwitchPreviewResponse;
    expect(changeLines(saved, p)).toEqual([
      'Weeks left: 35 (was 74)',
      'Daily time: 45 min (was 30 min)',
      'Today: Community-acquired pneumonia, about 13 min',
      'Your plan starts again from today.',
      'Your 1 finished topic stays finished; your reading and cards always stay.',
    ]);
    // Only the new path's topics count on it; the rest stay in the doctor's history.
    expect(changeLines(saved, { ...p, topicsKept: 2, topicsElsewhere: 1 }).at(-1)).toBe('Your 2 finished topics stay finished, and 1 more stays in your history; your reading and cards always stay.');
    expect(changeLines(saved, { ...p, topicsKept: 0, topicsElsewhere: 3 }).at(-1)).toBe('Your 3 finished topics stay in your history; your reading and cards always stay.');
    expect(changeLines(saved, { ...p, topicsKept: 0, topicsElsewhere: 0 }).at(-1)).toBe('Your reading and cards always stay.');
    expect(NO_CHANGE).toMatch(/^Pick a new stage or goal/);
  });
  it('a day set off, or a day already done, is not called today’s topic: the topic the plan picks up with is named as next', () => {
    const off = { status: 'dayOff', session: null, next: { title: 'Infective endocarditis', minutes: 18 } };
    const p = { profile: { ...saved, dailyMinutes: 45 }, changed: true, restarts: false, today: off, topicsKept: 0, topicsElsewhere: 0 } as unknown as SwitchPreviewResponse;
    expect(changeLines(saved, p)).toContain('Today: a day off, as you planned. Next: Infective endocarditis, about 18 min');
    expect(changeLines(saved, { ...p, today: { ...off, next: null } } as unknown as SwitchPreviewResponse)).toContain('Today: a day off, as you planned.');
    expect(changeLines(saved, { ...p, today: { ...off, status: 'doneToday' } } as unknown as SwitchPreviewResponse)).toContain('Today: all done. Next: Infective endocarditis, about 18 min');
  });
  it('a daily time change alone does not say the plan starts again', () => {
    const p = { profile: { ...saved, dailyMinutes: 45 }, changed: true, restarts: false, today: null, topicsKept: 1, topicsElsewhere: 0 } as unknown as SwitchPreviewResponse;
    const lines = changeLines(saved, p);
    expect(lines).toContain('Same plan, same start: only the daily time changes.');
    expect(lines.join(' ')).not.toMatch(/starts again/);
  });
  it('keeps the earlier goal in view, with its daily time when that changed too', () => {
    const line = earlierLine(options, { changedAt: '2026-12-11T06:00:00.000Z', from: saved, to: { ...saved, segment: 'pg' }, topicsFinished: 1 });
    expect(line).toBe('Earlier: Resident, MD General Medicine exit exam · May 2028 · 1 topic finished · changed 11 Dec');
    const faster = earlierLine(options, { changedAt: '2026-12-11T06:00:00.000Z', from: saved, to: { ...saved, segment: 'pg', dailyMinutes: 45 }, topicsFinished: 1 });
    expect(faster).toBe('Earlier: Resident, MD General Medicine exit exam · May 2028 · 30 min a day · 1 topic finished · changed 11 Dec');
  });
  it('keeps the goal rows while a preview loads or after it is refused, so the doctor can fix the field', () => {
    const pg = { ...saved, segment: 'pg', residencyYear: null, specialtyId: null, examId: 'neet-pg' } as PathProfile;
    const ready = { state: 'ready', data: { profile: pg } } as unknown as Parameters<typeof shownGoal>[1];
    expect(shownGoal({}, { state: 'none' }, pg, saved)).toBe(saved);
    expect(shownGoal({ segment: 'pg' }, ready, null, saved)).toBe(pg);
    expect(shownGoal({ segment: 'pg', targetDate: '2026-01-01' }, { state: 'error', message: 'The exam date must be in the future.' }, pg, saved)).toBe(pg);
    expect(shownGoal({ segment: 'pg' }, { state: 'loading' }, pg, saved)).toBe(pg);
    // A stage change refused before any answer: the saved goal's rows stay, never none.
    expect(shownGoal({ segment: 'pg' }, { state: 'error', message: 'Your exam date has passed; choose a new one.' }, null, saved)).toBe(saved);
  });
});
