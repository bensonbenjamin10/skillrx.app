import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { WaitlistService } from './waitlist.service';

const TICK_MS = 60 * 60_000;
/** The first tick waits a little after boot, so a deploy's health check comes first. */
const FIRST_TICK_MS = 30_000;

/**
 * The waitlist's clock (ADR-0022): each hour, counts of days gone by are deleted, and rows past their keeping time.
 * It runs whether or not the list is switched on, so rows left by a list that was switched off still go. Every
 * replica ticks; the delete is the same whoever runs it. Tests turn it off (WAITLIST_PURGE_ENABLED) and call `purge`.
 */
@Injectable()
export class WaitlistScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  private stopped = false;

  constructor(
    @Inject(WaitlistService) private readonly list: WaitlistService,
    @Inject(ENV) private readonly env: Pick<Env, 'WAITLIST_PURGE_ENABLED'>,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.WAITLIST_PURGE_ENABLED) return;
    this.first = setTimeout(() => {
      this.first = null;
      this.fire();
    }, FIRST_TICK_MS);
    this.first.unref();
    this.timer = setInterval(() => this.fire(), TICK_MS);
    this.timer.unref();
  }

  private fire(): void {
    if (this.running || this.stopped) return;
    this.running = runWithTrace('waitlist', () => this.list.purge(new Date()))
      .catch((e: unknown) => runWithTrace('waitlist', () => log.error('WAITLIST_PURGE_FAILED', e instanceof Error ? e.name : 'unknown', { pg: pgCode(e) })))
      .finally(() => {
        this.running = null;
      });
  }

  async onApplicationShutdown(): Promise<void> {
    this.stopped = true;
    if (this.first) clearTimeout(this.first);
    this.first = null;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.running;
  }
}
