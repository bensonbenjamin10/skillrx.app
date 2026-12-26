import type { SkillRxClient } from '@skillrx/api-client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GONE } from './source';
import { dropHeldUpdates, UPDATES_HOLD_MS, updatesVia } from './updates-source';

const failing = (code: string) => Promise.reject(Object.assign(new Error('x'), { code }));
const via = (update: () => Promise<unknown>) => updatesVia('https://api.test', { publicSite: { update, updates: update } } as unknown as SkillRxClient);

afterEach(() => {
  dropHeldUpdates();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('daily updates on the site', () => {
  it('a withdrawn update is gone once the hold ends, and never shown again', async () => {
    vi.useFakeTimers();
    let live = true;
    const read = vi.fn(() => (live ? Promise.resolve({ slug: 'a' }) : failing('NOT_FOUND')));
    const src = via(read);
    expect(await src.update('a')).toEqual({ slug: 'a' });
    live = false;
    expect(await src.update('a')).toEqual({ slug: 'a' });
    expect(read).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(UPDATES_HOLD_MS + 1);
    expect(await src.update('a')).toBe(GONE);
  });
  it('two reads at once ask the API once; a failed read is not held', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const read = vi.fn(() => Promise.resolve({ slug: 'a' }));
    await Promise.all([via(read).update('a'), via(read).update('a')]);
    expect(read).toHaveBeenCalledTimes(1);
    expect(await via(() => failing('TIMEOUT')).update('b')).toBeNull();
    expect(await via(() => Promise.resolve({ slug: 'b' })).update('b')).toEqual({ slug: 'b' });
  });
  it('in an outage shows none rather than one that may be withdrawn; a bad name is a page that is not there', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await via(() => failing('TIMEOUT')).update('a')).toBeNull();
    expect(await via(() => failing('TIMEOUT')).updates()).toBeNull();
    expect(await via(() => failing('VALIDATION_FAILED')).update('A b')).toBe(GONE);
  });
});
