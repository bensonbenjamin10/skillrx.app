import { NOT_GIVEN as CONTRACT_NOT_GIVEN } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { NOT_GIVEN } from './plan-view';
import { PREVIEW } from './preview.fixture';
import { previewAnswer } from './preview-route';
import { REFUSED, type PublicSource } from './source';

const ok = { segment: 'resident', specialtyId: 'general-medicine', residencyYear: '1', examId: '-', minutes: '30' };
const source = (pathPreviewFor: PublicSource['pathPreviewFor'], base = PREVIEW): PublicSource => ({
  plans: async () => null,
  pathPreview: async () => base,
  pathPreviewFor,
  askDemo: async () => ({ kind: 'unavailable' }),
});

describe('previewAnswer', () => {
  it('uses the same "not given" mark as the contracts', () => {
    expect(NOT_GIVEN).toBe(CONTRACT_NOT_GIVEN);
  });
  it('answers a choice the preview offers', async () => {
    expect(await previewAnswer(ok, source(async () => PREVIEW))).toEqual({ status: 200, body: PREVIEW });
  });
  it.each([
    ['an unknown stage', { ...ok, segment: 'nurse' }],
    ['a specialty for a stage without one', { ...ok, segment: 'mbbs', residencyYear: '-' }],
    ['minutes not on offer', { ...ok, minutes: '20' }],
    ['an exam of another stage', { ...ok, examId: 'neet-pg' }],
  ])('refuses %s with 400, without calling the API', async (_, choice) => {
    const call = vi.fn();
    expect((await previewAnswer(choice, source(call))).status).toBe(400);
    expect(call).not.toHaveBeenCalled();
  });
  it('is 400 for a malformed path, 400 when the API refuses, 502 when it cannot answer', async () => {
    expect((await previewAnswer({ segment: 'resident' }, source(async () => PREVIEW))).status).toBe(400);
    expect((await previewAnswer(ok, source(async () => REFUSED))).status).toBe(400);
    expect((await previewAnswer(ok, source(async () => null))).status).toBe(502);
    expect((await previewAnswer(ok, { ...source(async () => PREVIEW), pathPreview: async () => null })).status).toBe(502);
  });
});
