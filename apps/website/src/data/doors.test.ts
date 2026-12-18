import { describe, expect, it } from 'vitest';
import { doorsOf, liveFact, orList, stageFrom } from './doors';
import { sigFor } from './plan-view';
import { PREVIEW } from './preview.fixture';

const OPTIONS = {
  ...PREVIEW.options,
  segments: [
    { id: 'mbbs', title: 'MBBS student', hasSpecialty: false, hasResidencyYear: false, examIds: ['mbbs-prof', 'neet-pg', 'usmle-step1'] },
    { id: 'pg', title: 'PG aspirant', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg', 'ini-cet'] },
    { id: 'resident', title: 'Resident', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam', 'neet-ss'] },
    { id: 'practice', title: 'Clinical practice', hasSpecialty: true, hasResidencyYear: false, examIds: ['plab2', 'unknown'] },
    { id: 'intern', title: 'Intern', hasSpecialty: false, hasResidencyYear: false, examIds: ['unknown'] },
  ],
  exams: [
    { id: 'mbbs-prof', name: 'MBBS university exam' }, { id: 'neet-pg', name: 'NEET PG' }, { id: 'usmle-step1', name: 'USMLE Step 1' },
    { id: 'ini-cet', name: 'INI-CET' }, { id: 'exit-exam', name: 'Exit exam' }, { id: 'neet-ss', name: 'NEET SS' }, { id: 'plab2', name: 'PLAB 2' },
  ],
} as typeof PREVIEW.options;

describe('the "Where you stand" doors', () => {
  const doors = doorsOf({ ...PREVIEW, options: OPTIONS });
  it('follow the boards’ order, and a stage with no named exam gets no door', () => {
    expect(doors.map((d) => d.id)).toEqual(['resident', 'pg', 'mbbs', 'practice']);
  });
  it('name the API’s exams and how each is paced', () => {
    expect(doors[0]).toMatchObject({ title: 'Resident', line: 'Exit exam or NEET SS, paced to your year of residency.', go: 'Plan my residency' });
    expect(doors[2]!.line).toBe('MBBS university exam, NEET PG or USMLE Step 1, to your exam date.');
    expect(doors[3]).toMatchObject({ line: 'PLAB 2, to your exam date.', go: 'Plan my reading' });
  });
  it('say notes are live only while they are', () => {
    expect(doors[0]!.live).toBe('Medicine notes live');
    expect(doorsOf({ ...PREVIEW, live: { count: 0, line: '' } })[0]!.live).toBeNull();
  });
  it('join a list as a sentence', () => {
    expect([orList([]), orList(['A']), orList(['A', 'B']), orList(['A', 'B', 'C'])]).toEqual(['', 'A', 'A or B', 'A, B or C']);
  });
});

describe('the glance strip and the address', () => {
  it('counts the live notes in Indian grouping', () => {
    expect(liveFact({ ...PREVIEW, live: { count: 1292, line: '' } })).toEqual({ value: '1,292', label: 'Medicine notes live' });
    expect(liveFact(null)).toBeNull();
  });
  it('takes only a stage the API offers', () => {
    expect(stageFrom('mbbs', PREVIEW)).toBe('mbbs');
    expect([stageFrom('nope', PREVIEW), stageFrom(['mbbs'], PREVIEW), stageFrom('mbbs', null)]).toEqual([null, null, null]);
  });
});

describe('the Rx slip’s Sig line', () => {
  const next = (day: string) => [{ title: 'GI bleeding: where from, how sick', day }];
  it('says the length and the next note by its short name and day', () => {
    expect(sigFor({ tonightMinutes: 12, upNext: next('Thu') })).toBe('one note tonight, 12 min. Then GI bleeding on Thursday.');
    expect(sigFor({ tonightMinutes: 12, upNext: next('21 Dec') })).toBe('one note tonight, 12 min. Then GI bleeding on 21 Dec.');
    expect(sigFor({ tonightMinutes: null, upNext: [] })).toBe('one note tonight.');
  });
  it('counts the notes laid tonight and names the first one after them (30 minutes and up)', () => {
    const upNext = [{ title: 'Community-acquired pneumonia', day: 'Tonight' }, { title: 'Infective endocarditis', day: 'Tue' }];
    expect(sigFor({ tonightMinutes: 12, upNext })).toBe('two notes tonight. Then Infective endocarditis on Tuesday.');
    expect(sigFor({ tonightMinutes: 12, upNext: upNext.slice(0, 1) })).toBe('two notes tonight.');
  });
});
