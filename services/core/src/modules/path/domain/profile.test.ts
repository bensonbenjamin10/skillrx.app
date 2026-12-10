import type { SegmentId } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { applyUpdate, stepOf, type CatalogueView, type ProfileState } from './profile';

const SEGS = {
  mbbs: { title: 'MBBS student', hasSpecialty: false, hasResidencyYear: false, examIds: ['mbbs-prof', 'neet-pg'] },
  pg: { title: 'PG aspirant', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg', 'ini-cet'] },
  resident: { title: 'Resident', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam', 'neet-ss'] },
  practice: { title: 'Clinical practice', hasSpecialty: true, hasResidencyYear: false, examIds: ['plab2', 'neet-ss'] },
};
const NAMES: Record<string, string> = { 'mbbs-prof': 'MBBS university exam', 'neet-pg': 'NEET PG', 'ini-cet': 'INI-CET', 'exit-exam': 'Exit exam', 'neet-ss': 'NEET SS', plab2: 'PLAB 2' };
const cat: CatalogueView = {
  segment: (id: SegmentId) => SEGS[id],
  specialtyExists: (id) => ['general-medicine', 'general-surgery'].includes(id),
  examName: (id) => NAMES[id] ?? null,
  // A fake calendar that shows its inputs: exam and year.
  usualDate: (examId, _today, year) => (examId === 'exit-exam' ? `2028-05-1${year ?? 0}` : '2027-08-15'),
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
