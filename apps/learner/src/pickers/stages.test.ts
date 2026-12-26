import type { PublicPreviewOptions } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { roleLine } from '../me/page/model';
import { earlierLine } from '../switch/model';
import { choicesFor, isClosed, withClosed } from './stages';

const stage = (id: 'mbbs' | 'pg' | 'resident', examIds: string[]) => ({ id, title: id, subtitle: '', hasSpecialty: false, hasResidencyYear: false, examIds });
const exam = (id: string) => ({ id, name: id, calendar: { kind: 'months' as const, months: [5] }, announcedDate: null, when: '', country: 'India' });
const options: PublicPreviewOptions = {
  segments: [stage('resident', ['exit-exam'])],
  specialties: [],
  exams: [exam('exit-exam')],
  dailyMinutes: [15],
  closed: { segments: [stage('mbbs', ['mbbs-prof', 'neet-pg']), stage('pg', ['neet-pg', 'ini-cet'])], exams: [exam('mbbs-prof'), exam('neet-pg'), exam('ini-cet')] },
};
const ids = (o: PublicPreviewOptions) => [o.segments.map((s) => s.id), o.exams.map((e) => e.id)];

describe('closed stages (ADR-0050)', () => {
  it('a doctor on an open stage, or on none, is offered the open ones only', () => {
    expect(choicesFor(options, 'resident')).toBe(options);
    expect(choicesFor(options, null)).toBe(options);
  });
  it('a doctor already on a closed stage keeps it and its exams, and no other closed one', () => {
    expect(ids(choicesFor(options, 'pg'))).toEqual([['pg', 'resident'], ['neet-pg', 'ini-cet', 'exit-exam']]);
  });
  it('tells a closed stage from an open one, and from none', () => {
    expect([isClosed(options, 'pg'), isClosed(options, 'resident'), isClosed(options, null)]).toEqual([true, false, false]);
  });
  it('Me and the earlier goal still name a closed stage and its exam', () => {
    const pg = { segment: 'pg' as const, residencyYear: null, specialtyId: null, examId: 'neet-pg', targetDate: '2027-08-15', dailyMinutes: 30 as const };
    expect(roleLine(withClosed(options), pg)).toBe('pg');
    expect(earlierLine(withClosed(options), { changedAt: '2026-12-26T06:00:00.000Z', from: pg, to: { ...pg, segment: 'resident' }, topicsFinished: 0 })).toMatch(/^Earlier: pg, neet-pg · Aug 2027/);
  });
  it('every stage and exam has its name for a saved goal; a server before the field changes nothing', () => {
    expect(ids(withClosed(options))).toEqual([['mbbs', 'pg', 'resident'], ['mbbs-prof', 'neet-pg', 'ini-cet', 'exit-exam']]);
    const { closed: _closed, ...before } = options;
    expect(withClosed(before)).toBe(before);
    expect(choicesFor(before, 'pg')).toBe(before);
  });
});
