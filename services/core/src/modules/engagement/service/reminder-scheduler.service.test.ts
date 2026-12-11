import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../../../config/env';
import { ReminderScheduler } from './reminder-scheduler.service';
import type { RemindersService } from './reminders.service';

afterEach(() => {
  vi.useRealTimers();
});

describe('ReminderScheduler', () => {
  it('shutdown before the first tick clears it: nothing ticks after the app has closed', async () => {
    vi.useFakeTimers();
    const tick = vi.fn(() => Promise.resolve({ locked: false, due: 0, claimed: 0, sent: 0, failed: 0, skipped: 0 }));
    const s = new ReminderScheduler({ tick } as unknown as RemindersService, { REMINDERS_ENABLED: true } as Env);
    s.onApplicationBootstrap();
    await s.onApplicationShutdown();
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(tick).not.toHaveBeenCalled();
  });
  it('a running tick is told to stop at shutdown, and shutdown waits for it', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    let finish = () => undefined as void;
    const tick = vi.fn((_now: Date, stop?: AbortSignal) => {
      signal = stop;
      return new Promise((r) => (finish = () => r({}))) as never;
    });
    const s = new ReminderScheduler({ tick } as unknown as RemindersService, { REMINDERS_ENABLED: true } as Env);
    s.onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(tick).toHaveBeenCalledTimes(1);
    const closed = s.onApplicationShutdown();
    expect(signal?.aborted).toBe(true);
    finish();
    await closed;
  });
});
