import type { SkillRxClient } from '@skillrx/api-client';
import type { PublicPlansResponse } from '@skillrx/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiSource, resetLastGood } from './api-source';

const PLANS = { plans: [], benefits: ['x'], checkoutAvailable: false, freeMinutesPerDay: 15 } as PublicPlansResponse;
const client = (impl: () => Promise<PublicPlansResponse>) => ({ billing: { publicPlans: impl } }) as unknown as SkillRxClient;

afterEach(() => {
  resetLastGood();
  vi.restoreAllMocks();
});

describe('apiSource', () => {
  it('serves the last good plans when the API fails afterwards, and logs a typed code', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    let up = true;
    const src = apiSource('https://api.test', client(async () => (up ? PLANS : Promise.reject(Object.assign(new Error('x'), { code: 'TIMEOUT' })))));
    expect(await src.plans()).toEqual(PLANS);
    up = false;
    expect(await src.plans()).toEqual(PLANS);
    expect(err).toHaveBeenCalledWith('website.plans_unavailable code=TIMEOUT stale=served');
  });

  it('is null before any good answer, and says why when no API is set', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await apiSource(null).plans()).toBeNull();
    expect(err).toHaveBeenCalledWith('website.plans_unavailable code=NO_API_URL');
  });
});

describe('apiSource.pathPreview', () => {
  it('keeps the last good default plan, but has no stale answer for a visitor\'s own choice', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const preview = { summary: 's' } as never;
    let up = true;
    const c = {
      publicSite: {
        pathPreview: async () => (up ? preview : Promise.reject(Object.assign(new Error('x'), { code: 'TIMEOUT' }))),
        pathPreviewFor: async () => Promise.reject(Object.assign(new Error('x'), { code: 'VALIDATION_FAILED' })),
      },
    } as unknown as SkillRxClient;
    const src = apiSource('https://api.test', c);
    expect(await src.pathPreview(null)).toBe(preview);
    up = false;
    expect(await src.pathPreview(null)).toBe(preview);
    expect(await src.pathPreview({ segment: 'x', specialtyId: '-', residencyYear: '-', examId: '-', minutes: '15' })).toBeNull();
  });
});
