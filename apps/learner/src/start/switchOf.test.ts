import { describe, expect, it } from 'vitest';
import { switchOf } from './switchOf';

const base = { segment: null, specialtyId: null, residencyYear: null, examId: null, date: null, minutes: 30, name: '', awaitingChoice: true } as const;

describe('switchOf', () => {
  it('sends only the answers she gave, and her daily time', () => {
    expect(switchOf({ ...base, segment: 'pg', minutes: 45 })).toEqual({ segment: 'pg', dailyMinutes: 45 });
  });
  it('carries a resident’s year, specialty, exam and a date she set', () => {
    expect(switchOf({ ...base, segment: 'resident', residencyYear: 2, specialtyId: 'general-medicine', examId: 'exit-exam', date: '2028-03-01' })).toEqual({
      segment: 'resident',
      residencyYear: 2,
      specialtyId: 'general-medicine',
      examId: 'exit-exam',
      targetDate: '2028-03-01',
      dailyMinutes: 30,
    });
  });
});
