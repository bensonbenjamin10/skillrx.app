import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LiveVersion } from '../domain/model';
import type { UpdatesCheckingService } from './checking.service';
import { UpdatesOriginalService } from './original.service';

const live = { hash: 'h', document: { slug: 's', claims: ['a', 'b'].map((x) => ({ url: `https://example.org/${x}`, quote: 'words' })) } } as unknown as LiveVersion;
const made = (open: () => Promise<Map<string, string>>) => {
  const spy = vi.fn(open);
  return { spy, service: new UpdatesOriginalService({ open: spy } as unknown as UpdatesCheckingService) };
};
const Q = 'What of dengue?';

describe('the originals behind an update', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('are read once, however many ask, and stay when all were opened', async () => {
    const { spy, service } = made(async () => new Map([['a', 'Not in dengue.'], ['b', 'Other words.']]));
    service.warm(live);
    expect((await service.partsFor(live, Q))[0]!.text).toContain('dengue');
    await vi.advanceTimersByTimeAsync(3_600_000);
    await service.partsFor(live, Q);
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it('are tried again later when one did not open, or none', async () => {
    const { spy, service } = made(async () => new Map([['a', 'Not in dengue.']]));
    expect(await service.partsFor(live, Q)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(11 * 60_000);
    await service.partsFor(live, Q);
    expect(spy).toHaveBeenCalledTimes(2);
    const down = made(() => Promise.reject(new Error('down')));
    expect(await down.service.partsFor(live, Q)).toEqual([]);
  });
  it('that are slow are left out of the answer, and are there for the next', async () => {
    const { service } = made(() => new Promise((r) => setTimeout(() => r(new Map([['a', 'Not in dengue.'], ['b', 'x']])), 5_000)));
    const first = service.partsFor(live, Q);
    await vi.advanceTimersByTimeAsync(2_600);
    expect(await first).toEqual([]);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(await service.partsFor(live, Q)).toHaveLength(1);
  });
});
