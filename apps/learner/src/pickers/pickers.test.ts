import { describe, expect, it } from 'vitest';
import { monthStops } from './months';
import { examChips, examGroups, matches, notesLabel, specialtyGroups, usualLabel, type PickExam, type PickSpecialty } from './shelves';

const sp = (id: string, name: string, group: PickSpecialty['group'], notes: number | null, names: string[] = []): PickSpecialty => ({ id, name, short: name, degree: group === 'surgical' ? 'MS' : 'MD', group, names, notes });
const ALL = [
  sp('gm', 'General Medicine', 'medical', 545, ['Internal medicine']),
  sp('og', 'Obstetrics & Gynaecology', 'surgical', 0, ['OBG', 'OBGYN', 'Gynecology']),
  sp('der', 'Dermatology', 'medical', 0, ['Skin']),
  sp('rad', 'Radiodiagnosis', 'diagnostic', 0, ['Radiology']),
];
const exam = (id: string, name: string, country: string): PickExam => ({ id, name, country, calendar: { kind: 'months', months: [5] }, announcedDate: null, when: '' });

describe('the pickers', () => {
  it('finds a specialty by the start of any word, and by the names doctors use', () => {
    expect(matches('gyn', 'Obstetrics & Gynaecology')).toBe(true);
    expect(matches('obg', 'Obstetrics & Gynaecology', 'OBG')).toBe(true);
    expect(matches('gen med', 'General Medicine')).toBe(true);
    expect(matches('icine', 'General Medicine')).toBe(false);
    expect(specialtyGroups(ALL, 'obg', null).flatMap((g) => g.items.map((s) => s.id))).toEqual(['og']);
    expect(specialtyGroups(ALL, 'zzz', null)).toEqual([]);
  });

  it('puts the ones with notes first, then the rest shelf by shelf', () => {
    expect(specialtyGroups(ALL, '', null).map((g) => [g.title, g.items.map((s) => s.id)])).toEqual([
      ['Notes ready', ['gm']],
      ['Medical', ['der']],
      ['Surgical', ['og']],
      ['Diagnostic and basic', ['rad']],
    ]);
    expect(specialtyGroups(ALL, '', 'diagnostic').map((g) => g.title)).toEqual(['Diagnostic and basic']);
  });

  it('says how many notes, and nothing when the server did not', () => {
    expect([545, 1, 0, null].map((notes) => notesLabel({ notes }))).toEqual(['545 notes', '1 note', 'On the way', '']);
  });

  it('shows a short list of exams whole, a long one as two, hers and the list', () => {
    expect(examChips(['a', 'b', 'c', 'd'], null)).toEqual(['a', 'b', 'c', 'd']);
    expect(examChips(['a', 'b', 'c', 'd', 'e'], 'a')).toEqual(['a', 'b']);
    expect(examChips(['a', 'b', 'c', 'd', 'e'], 'e')).toEqual(['a', 'b', 'e']);
    expect(examGroups([exam('neet', 'NEET PG', 'India'), exam('s1', 'USMLE Step 1', 'United States'), exam('ini', 'INI-CET', 'India')], 'ind').map((g) => [g.title, g.items.length])).toEqual([['India', 2]]);
  });

  it('gives one stop a month, the usual date in its own month, nothing in the past or past the limit', () => {
    const stops = monthStops('2026-12-25', '2028-01-10', '2027-05-20');
    expect(stops[0]).toEqual({ key: '2026-12', date: '2026-12-25' });
    expect(stops[1]).toEqual({ key: '2027-01', date: '2027-01-15' });
    expect(stops.find((s) => s.key === '2027-05')!.date).toBe('2027-05-20');
    expect(stops.at(-1)).toEqual({ key: '2028-01', date: '2028-01-10' });
    expect(stops).toHaveLength(14);
  });

  it('names the suggested month for what it is', () => {
    expect(usualLabel({ calendar: { kind: 'months', months: [5] }, announcedDate: null })).toBe('Usual');
    expect(usualLabel({ calendar: { kind: 'months', months: [5] }, announcedDate: '2027-05-02' })).toBe('Set');
    expect(usualLabel({ calendar: { kind: 'rolling', leadMonths: 9 }, announcedDate: null })).toBe('Rx’s pick');
  });
});
