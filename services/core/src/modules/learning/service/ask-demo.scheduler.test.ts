import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { log } from '../../../platform/log';
import { AskDemoScheduler } from './ask-demo.scheduler';
import type { AskDemoService } from './ask-demo.service';

const HOUR = 60 * 60_000;

function scheduler(purge: (now: Date) => Promise<number>, on = true) {
  const demo = { purge: vi.fn(purge) };
  return { demo, clock: new AskDemoScheduler(demo as unknown as AskDemoService, { ASK_DEMO_PURGE_ENABLED: on }) };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the clock that deletes the demo's old counts", () => {
  it('ticks soon after boot and then each hour, with the time it ticked at', async () => {
    const { demo, clock } = scheduler(async () => 0);
    const boot = Date.now();
    clock.onApplicationBootstrap();
    expect(demo.purge).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(demo.purge).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(HOUR);
    await vi.advanceTimersByTimeAsync(HOUR);
    expect(demo.purge).toHaveBeenCalledTimes(3);
    expect(demo.purge.mock.calls.map((c) => c[0].getTime() - boot)).toEqual([30_000, HOUR, 2 * HOUR]);
    await clock.onApplicationShutdown();
  });

  it('switched off, it never ticks', async () => {
    const { demo, clock } = scheduler(async () => 0, false);
    clock.onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(3 * HOUR);
    expect(demo.purge).not.toHaveBeenCalled();
    await clock.onApplicationShutdown();
  });

  it('a delete that fails is logged by its name alone, and the next hour tries again', async () => {
    const errors = vi.spyOn(log, 'error').mockImplementation(() => undefined);
    let fail = true;
    const { demo, clock } = scheduler(async () => {
      if (fail) throw new TypeError('postgres://user:secret@host is away');
      return 2;
    });
    clock.onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(errors.mock.calls.map((c) => [c[0], c[1]])).toEqual([['ASK_DEMO_PURGE_FAILED', 'TypeError']]);
    expect(JSON.stringify(errors.mock.calls)).not.toContain('secret');
    fail = false;
    await vi.advanceTimersByTimeAsync(HOUR);
    expect(demo.purge).toHaveBeenCalledTimes(2);
    expect(errors).toHaveBeenCalledTimes(1);
    await clock.onApplicationShutdown();
  });

  it('never runs two deletes at once, and a shutdown waits for the one running and starts no more', async () => {
    let done!: (n: number) => void;
    const { demo, clock } = scheduler(() => new Promise<number>((r) => (done = r)));
    clock.onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(30_000 + 2 * HOUR);
    expect(demo.purge).toHaveBeenCalledTimes(1);
    let closed = false;
    const closing = clock.onApplicationShutdown().then(() => (closed = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(closed).toBe(false);
    done(1);
    await closing;
    expect(closed).toBe(true);
    await vi.advanceTimersByTimeAsync(3 * HOUR);
    expect(demo.purge).toHaveBeenCalledTimes(1);
  });
});
