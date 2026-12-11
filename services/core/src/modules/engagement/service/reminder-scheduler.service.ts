import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { runWithTrace } from '../../../platform/trace';
import { RemindersService } from './reminders.service';

/** Ticks once a minute. The first tick waits a few seconds after boot so a deploy's health check comes first. */
export const TICK_MS = 60_000;
const FIRST_TICK_MS = 5_000;

/**
 * The in-process clock for reminders (ADR-0006): while REMINDERS_ENABLED is on, every replica ticks each minute and
 * the Postgres advisory lock lets one of them send; the per-day claim makes a double send impossible either way. A
 * tick still running when the next is due is not overlapped (the next is skipped).
 */
@Injectable()
export class ReminderScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;

  constructor(
    @Inject(RemindersService) private readonly reminders: RemindersService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.REMINDERS_ENABLED) {
      runWithTrace('boot', () => log.info('REMINDERS_OFF', 'daily reminders are switched off (REMINDERS_ENABLED=false)'));
      return;
    }
    runWithTrace('boot', () => log.info('REMINDERS_ON', 'daily reminders are on: checking every minute'));
    const first = setTimeout(() => this.fire(), FIRST_TICK_MS);
    first.unref();
    this.timer = setInterval(() => this.fire(), TICK_MS);
    this.timer.unref();
  }

  private fire(): void {
    if (this.running) return;
    this.running = this.reminders
      .tick()
      .catch((e: unknown) => runWithTrace('reminders', () => log.error('REMINDER_TICK_FAILED', e instanceof Error ? e.message : String(e))))
      .finally(() => {
        this.running = null;
      });
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.running;
  }
}
