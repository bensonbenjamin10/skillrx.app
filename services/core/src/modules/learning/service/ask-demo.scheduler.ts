import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { AskDemoService } from './ask-demo.service';

const TICK_MS = 60 * 60_000;
/** The first tick waits a little after boot, so a deploy's health check comes first. */
const FIRST_TICK_MS = 30_000;

/**
 * The clock that keeps the demo's promise (ADR-0021 §5): each hour, counts of days gone by are deleted, so a day's
 * rows go within an hour of its midnight in India. It runs whether or not the demo is switched on, so rows left by
 * a demo that was switched off still go. Every replica ticks; the delete is the same whoever runs it. Tests turn it
 * off (ASK_DEMO_PURGE_ENABLED) and call `purge`.
 */
@Injectable()
export class AskDemoScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  private stopped = false;

  constructor(
    @Inject(AskDemoService) private readonly demo: AskDemoService,
    @Inject(ENV) private readonly env: Pick<Env, 'ASK_DEMO_PURGE_ENABLED'>,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.ASK_DEMO_PURGE_ENABLED) return;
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
    this.running = runWithTrace('ask-demo', () => this.demo.purge(new Date()))
      .catch((e: unknown) => runWithTrace('ask-demo', () => log.error('ASK_DEMO_PURGE_FAILED', e instanceof Error ? e.name : 'unknown', { pg: pgCode(e) })))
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
