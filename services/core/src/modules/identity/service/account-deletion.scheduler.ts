import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { AccountDeletionService } from './account-deletion.service';

const TICK_MS = 60_000;
/** The first tick waits a little after boot, so a deploy's health check comes first. */
const FIRST_TICK_MS = 10_000;

/**
 * The in-process clock for account deletions (R1-43): every replica ticks each minute and a Postgres advisory lock
 * lets one of them work. On unless ACCOUNT_DELETION_TICK_ENABLED is false; switched off, requests are recorded and
 * never carried out, so that is said loudly at boot.
 */
@Injectable()
export class AccountDeletionScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  private stopped = false;

  constructor(
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
    @Inject(ENV) private readonly env: Pick<Env, 'ACCOUNT_DELETION_TICK_ENABLED' | 'NODE_ENV'>,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.ACCOUNT_DELETION_TICK_ENABLED) {
      if (this.env.NODE_ENV !== 'test')
        runWithTrace('boot', () => log.error('ERASURE_TICK_OFF', 'account deletions are NOT carried out by this process (ACCOUNT_DELETION_TICK_ENABLED=false)'));
      return;
    }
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
    this.running = this.deletion
      .tick(new Date())
      .catch((e: unknown) => runWithTrace('erasures', () => log.error('ERASURE_TICK_FAILED', e instanceof Error ? e.name : 'unknown', { pg: pgCode(e) })))
      .finally(() => {
        this.running = null;
      });
  }

  /** Stops the clock and waits for a running tick: an erasure cut off mid-way is picked up by the next tick anyway. */
  async onApplicationShutdown(): Promise<void> {
    this.stopped = true;
    if (this.first) clearTimeout(this.first);
    this.first = null;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.running;
  }
}
