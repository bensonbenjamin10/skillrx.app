import { describe, expect, it } from 'vitest';
import { choiceOf, liveNotes, paramsFor, previewPath, readySpecialties } from './plan-view';
import { PREVIEW } from './preview.fixture';

describe('the planner\'s choices', () => {
  const resident = { segment: 'resident', specialtyId: 'general-medicine', residencyYear: 2, examId: 'exit-md' };
  it('sends "-" for an answer the stage does not ask for, and for an exam that is not its own', () => {
    expect(paramsFor(resident, PREVIEW.options)).toEqual({ segment: 'resident', specialtyId: 'general-medicine', residencyYear: '2', examId: 'exit-md', minutes: '15' });
    expect(paramsFor({ ...resident, segment: 'mbbs' }, PREVIEW.options)).toEqual({ segment: 'mbbs', specialtyId: '-', residencyYear: '-', examId: '-', minutes: '15' });
    expect(previewPath({ segment: 'mbbs', specialtyId: '-', residencyYear: '-', examId: 'neet-pg', minutes: '15' })).toBe('/plan-preview/mbbs/-/-/neet-pg/15');
    expect(choiceOf(PREVIEW)).toEqual({ ...resident, residencyYear: 1 });
  });
  it('counts the live notes, and says nothing when one count is missing', () => {
    expect(liveNotes(PREVIEW)).toBe(5);
    expect(readySpecialties(PREVIEW).map((s) => s.id)).toEqual(['general-medicine']);
    const [first, ...rest] = PREVIEW.options.specialties;
    expect(liveNotes({ ...PREVIEW, options: { ...PREVIEW.options, specialties: [{ ...first!, notes: null }, ...rest] } })).toBeNull();
    expect(liveNotes(null)).toBeNull();
  });
});
