import type { PublicPathPreview } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { closedSpecialty, footFor, paramsFor, previewPath, toPlanView } from './plan-view';
import { PREVIEW } from './preview.fixture';

describe('the plan card helpers', () => {
  it('passes the server words through, tonight as its title', () => {
    expect(toPlanView(PREVIEW)).toMatchObject({ summary: PREVIEW.summary, tonight: 'Fever of unknown origin', live: PREVIEW.live.line });
    expect(toPlanView({ ...PREVIEW, tonight: null }).tonight).toBeNull();
  });

  it('sends "-" for an answer the stage does not ask for, and always the stage\'s own exam', () => {
    expect(paramsFor({ segment: 'resident', specialtyId: 'general-medicine', residencyYear: 2, minutes: 30 }, PREVIEW.options)).toEqual({
      segment: 'resident', specialtyId: 'general-medicine', residencyYear: '2', examId: '-', minutes: '30',
    });
    expect(paramsFor({ segment: 'mbbs', specialtyId: 'general-medicine', residencyYear: 2, minutes: 15 }, PREVIEW.options)).toEqual({
      segment: 'mbbs', specialtyId: '-', residencyYear: '-', examId: '-', minutes: '15',
    });
    expect(previewPath({ segment: 'mbbs', specialtyId: '-', residencyYear: '-', examId: '-', minutes: '15' })).toBe('/plan-preview/mbbs/-/-/-/15');
  });

  it('words the foot by the free minutes (approved 13 Dec)', () => {
    expect(footFor(15, 15)).toBe('Free. No card. Sign in with a WhatsApp code.');
    expect(footFor(45, 15)).toBe('Free for 15 minutes a day. No card.');
    expect(footFor(45, null)).toBe('Free. No card. Sign in with a WhatsApp code.');
  });

  it('calls a specialty with no live notes "not open yet", and names the open one', () => {
    const surgery: PublicPathPreview = { ...PREVIEW, chosen: { ...PREVIEW.chosen, specialtyId: 'general-surgery' }, live: { count: 0, line: 'x' }, tonight: null };
    expect(closedSpecialty(PREVIEW, surgery)).toMatchObject({ picked: { id: 'general-surgery' }, open: { id: 'general-medicine' } });
    expect(closedSpecialty(PREVIEW, PREVIEW)).toBeNull();
    expect(closedSpecialty({ ...PREVIEW, live: { count: 0, line: 'x' } }, surgery)).toBeNull(); // nothing open: no way on to offer
  });
});
