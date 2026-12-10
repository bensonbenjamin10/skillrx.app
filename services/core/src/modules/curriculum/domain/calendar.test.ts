import { describe, expect, it } from 'vitest';
import { EXAMS, SEGMENTS, SPECIALTIES } from './catalogue';
import { usualDate } from './calendar';

const exam = (id: string) => EXAMS.find((e) => e.id === id)!;
const TODAY = '2026-12-10';

describe('usualDate', () => {
  it('a first-year resident aims at the exit exam two Mays ahead (board: May 2028, 17 months)', () => {
    expect(usualDate(exam('exit-exam'), TODAY, 1)).toBe('2028-05-15');
  });
  it('a resident in year 2 or 3 aims at the next May', () => {
    expect(usualDate(exam('exit-exam'), TODAY, 2)).toBe('2027-05-15');
    expect(usualDate(exam('exit-exam'), TODAY, 3)).toBe('2027-05-15');
  });
  it('takes the next listed month at least 30 days away', () => {
    expect(usualDate(exam('neet-ss'), TODAY, null)).toBe('2027-12-15'); // 15 Dec 2026 is 5 days away
    expect(usualDate(exam('ini-cet'), TODAY, null)).toBe('2027-05-15');
    expect(usualDate(exam('neet-pg'), TODAY, null)).toBe('2027-08-15');
  });
  it('a rolling exam is its lead time ahead', () => {
    expect(usualDate(exam('usmle-step1'), TODAY, null)).toBe('2027-09-15');
  });
  it('an announced date ahead wins; a passed one falls back to the calendar', () => {
    expect(usualDate({ ...exam('neet-pg'), announcedDate: '2027-07-04' }, TODAY, null)).toBe('2027-07-04');
    expect(usualDate({ ...exam('neet-pg'), announcedDate: '2026-08-01' }, TODAY, null)).toBe('2027-08-15');
  });
});

describe('catalogue', () => {
  it('every exam a stage offers exists, and every exam belongs to a stage', () => {
    const ids = new Set(EXAMS.map((e) => e.id));
    for (const s of SEGMENTS) for (const e of s.examIds) expect(ids.has(e)).toBe(true);
    const offered = new Set(SEGMENTS.flatMap((s) => s.examIds));
    for (const e of EXAMS) expect(offered.has(e.id)).toBe(true);
  });
  it('every exam has a usual date from any day of the year', () => {
    for (let d = 0; d < 366; d += 7) {
      const today = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
      for (const e of EXAMS) expect(usualDate(e, today, 1)).toMatch(/^\d{4}-\d{2}-15$/);
    }
  });
  it('specialty ids are unique', () => {
    expect(new Set(SPECIALTIES.map((s) => s.id)).size).toBe(SPECIALTIES.length);
  });
});
