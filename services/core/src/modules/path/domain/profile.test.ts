import type { SegmentId } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { applyUpdate, current, EMPTY_PROFILE, EXAM_DATE_PASSED, stepOf, type CatalogueView, type ProfileState } from './profile';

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
  // A fake calendar that shows its inputs: exam and year.
  usualDate: (examId, _today, year) => (!NAMES[examId] ? null : examId === 'exit-exam' ? `2028-05-1${year ?? 0}` : '2027-08-15'),
  defaultSpecialtyId: 'general-medicine',
};
const TODAY = '2026-12-10';
const NOW = new Date('2026-12-10T10:00:00Z');
const apply = (cur: ProfileState | null, body: Parameters<typeof applyUpdate>[1]) => applyUpdate(cur, body, cat, TODAY, NOW);
const ok = (r: ReturnType<typeof apply>): ProfileState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};

describe('applyUpdate', () => {
  it('a resident in year 1 gets the default specialty, the exit exam, its usual date and 30 minutes', () => {
    const s = ok(apply(null, { segment: 'resident', residencyYear: 1 }));
    expect(s).toMatchObject({ segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDate: '2028-05-11', targetDateSetBy: 'calendar', dailyMinutes: 30, completedAt: null });
    expect(stepOf(s)).toBe('goal');
  });
  it('a resident must say their year', () => {
    expect(apply(null, { segment: 'resident' })).toEqual({ ok: false, message: 'Choose your year of residency.' });
  });
  it('nothing but the stage can be saved first', () => {
    expect(apply(null, { dailyMinutes: 45 }).ok).toBe(false);
  });
  it('a new year moves a usual date, but never a date the doctor set', () => {
    const s = ok(apply(null, { segment: 'resident', residencyYear: 1 }));
    expect(ok(apply(s, { residencyYear: 2 })).targetDate).toBe('2028-05-12');
    const mine = ok(apply(s, { targetDate: '2028-04-01' }));
    expect(mine.targetDateSetBy).toBe('doctor');
    expect(ok(apply(mine, { residencyYear: 3 })).targetDate).toBe('2028-04-01');
  });
  it('a new exam brings its own usual date', () => {
    const s = ok(apply(ok(apply(null, { segment: 'resident', residencyYear: 1 })), { targetDate: '2028-04-01' }));
    expect(ok(apply(s, { examId: 'neet-ss' }))).toMatchObject({ examId: 'neet-ss', targetDate: '2027-08-15', targetDateSetBy: 'calendar' });
  });
  it('refuses an exam that is not for the stage, an unknown exam and a specialty for a student', () => {
    const s = ok(apply(null, { segment: 'mbbs' }));
    expect(apply(s, { examId: 'neet-ss' })).toEqual({ ok: false, message: 'NEET SS is not an exam for MBBS student.' });
    expect(apply(s, { examId: 'nope' }).ok).toBe(false);
    expect(apply(s, { specialtyId: 'general-medicine' }).ok).toBe(false);
    expect(apply(s, { residencyYear: 2 }).ok).toBe(false);
  });
  it('refuses a past or far-off date', () => {
    const s = ok(apply(null, { segment: 'pg' }));
    expect(apply(s, { targetDate: TODAY }).ok).toBe(false);
    expect(apply(s, { targetDate: '2040-01-01' }).ok).toBe(false);
  });
  it('switching stage drops what no longer applies and keeps what does', () => {
    const res = ok(apply(null, { segment: 'resident', residencyYear: 2, specialtyId: 'general-surgery' }));
    const pg = ok(apply(res, { segment: 'pg' }));
    expect(pg).toMatchObject({ residencyYear: null, specialtyId: null, examId: 'neet-pg', targetDateSetBy: 'calendar' });
    const ss = ok(apply(ok(apply(res, { examId: 'neet-ss', targetDate: '2027-12-01' })), { segment: 'practice' }));
    expect(ss).toMatchObject({ specialtyId: 'general-surgery', examId: 'neet-ss', targetDate: '2027-12-01', targetDateSetBy: 'doctor' });
  });
  it('completes once, and later edits keep the completion time', () => {
    const s = ok(apply(ok(apply(null, { segment: 'pg' })), { dailyMinutes: 45, complete: true }));
    expect(s.completedAt).toEqual(NOW);
    expect(stepOf(s)).toBe('done');
    const later = applyUpdate(s, { dailyMinutes: 15 }, cat, TODAY, new Date('2027-01-01T00:00:00Z'));
    expect(later.ok && later.state.completedAt).toEqual(NOW);
  });
  it('a specialty stage cannot clear its specialty', () => {
    const s = ok(apply(null, { segment: 'practice' }));
    expect(apply(s, { specialtyId: null })).toEqual({ ok: false, message: 'Choose your specialty.' });
  });
});

describe('an exam date that has passed', () => {
  const pg: ProfileState = { ...EMPTY_PROFILE, segment: 'pg', examId: 'neet-pg', dailyMinutes: 30, targetDate: '2026-12-01' };
  it("Rx's calendar date moves to the next sitting, on read and on save", () => {
    const stale = { ...pg, targetDateSetBy: 'calendar' as const };
    expect(current(stale, cat, TODAY)).toMatchObject({ targetDate: '2027-08-15', targetDateSetBy: 'calendar' });
    const done = ok(apply(stale, { complete: true }));
    expect(done).toMatchObject({ targetDate: '2027-08-15', targetDateSetBy: 'calendar', completedAt: NOW });
  });
  it("Rx's date on the day itself has passed too; one still ahead is kept", () => {
    expect(current({ ...pg, targetDate: TODAY, targetDateSetBy: 'calendar' }, cat, TODAY).targetDate).toBe('2027-08-15');
    expect(current({ ...pg, targetDate: '2026-12-11', targetDateSetBy: 'calendar' }, cat, TODAY).targetDate).toBe('2026-12-11');
  });
  it("the doctor's own date is kept, and complete refuses it until they choose a new one", () => {
    const mine = { ...pg, targetDateSetBy: 'doctor' as const };
    expect(current(mine, cat, TODAY).targetDate).toBe('2026-12-01');
    expect(apply(mine, { complete: true })).toEqual({ ok: false, message: EXAM_DATE_PASSED });
    expect(EXAM_DATE_PASSED).toBe('Your exam date has passed; choose a new one.');
    expect(ok(apply(mine, { dailyMinutes: 45 })).targetDate).toBe('2026-12-01');
    expect(ok(apply(mine, { targetDate: '2027-06-15', complete: true })).completedAt).toEqual(NOW);
  });
});

describe('a finished profile', () => {
  const done: ProfileState = { ...EMPTY_PROFILE, segment: 'practice', specialtyId: 'general-medicine', examId: 'plab2', targetDate: '2027-08-15', targetDateSetBy: 'calendar', dailyMinutes: 30, completedAt: new Date('2026-12-01T00:00:00Z') };
  it('every save is checked as complete is: a half-made goal or a passed date is refused, a whole one kept finished', () => {
    const retired = { ...done, examId: 'gone' };
    expect(apply(retired, { dailyMinutes: 45 })).toEqual({ ok: false, message: 'Finish your goal and daily time first.' });
    const mine = { ...done, targetDate: '2026-12-01', targetDateSetBy: 'doctor' as const };
    expect(apply(mine, { dailyMinutes: 45 })).toEqual({ ok: false, message: EXAM_DATE_PASSED });
    expect(ok(apply(done, { dailyMinutes: 45 }))).toMatchObject({ dailyMinutes: 45, completedAt: done.completedAt });
  });
});

describe('a stored answer the catalogue no longer knows', () => {
  it('an unknown stage counts as no stage, and a save that names a stage starts again', () => {
    const old = { ...EMPTY_PROFILE, segment: 'intern' as SegmentId, examId: 'neet-pg', targetDate: '2027-08-15', targetDateSetBy: 'calendar' as const, dailyMinutes: 45 as const };
    const s = current(old, cat, TODAY);
    expect(s).toMatchObject({ segment: null, examId: null, targetDate: null, dailyMinutes: 45 });
    expect(stepOf(s)).toBe('stage');
    expect(apply(old, { dailyMinutes: 15 })).toEqual({ ok: false, message: 'Choose where you stand first.' });
    expect(ok(apply(old, { segment: 'pg' }))).toMatchObject({ segment: 'pg', examId: 'neet-pg', targetDate: '2027-08-15' });
  });
  it('an unknown exam or specialty is unset, and complete asks for it', () => {
    const old: ProfileState = { ...EMPTY_PROFILE, segment: 'practice', specialtyId: 'retired', examId: 'gone', targetDate: '2027-01-15', targetDateSetBy: 'calendar', dailyMinutes: 30 };
    expect(current(old, cat, TODAY)).toMatchObject({ specialtyId: null, examId: null, targetDate: null, targetDateSetBy: null });
    expect(apply(old, { complete: true })).toEqual({ ok: false, message: 'Finish your goal and daily time first.' });
    expect(ok(apply(old, { examId: 'plab2', specialtyId: 'general-surgery' }))).toMatchObject({ examId: 'plab2', targetDate: '2027-08-15', specialtyId: 'general-surgery' });
  });
});
