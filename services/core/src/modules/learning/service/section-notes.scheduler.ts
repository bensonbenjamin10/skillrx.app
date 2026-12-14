import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { SectionNotesService } from './section-notes.service';

const TICK_MS = 60 * 60_000;
/** The first tick waits a little after boot, so a deploy's health check comes first. */
const FIRST_TICK_MS = 30_000;

/**
 * The notes clock (R1-24c): each hour, typed notes deleted 30 days ago are deleted for good, words and all, so the
 * contract's promise holds even when she never writes again. Every replica ticks; the delete is the same whoever runs
 * it. Tests turn it off (NOTES_PURGE_ENABLED) and call `purge`. Same shape as AskDemoScheduler (extract on a third).
 */
@Injectable()
export class SectionNotesScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  private stopped = false;

  constructor(
    @Inject(SectionNotesService) private readonly notes: SectionNotesService,
    @Inject(ENV) private readonly env: Pick<Env, 'NOTES_PURGE_ENABLED'>,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.NOTES_PURGE_ENABLED) return;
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
    this.running = runWithTrace('section-notes', () => this.notes.purge(new Date()))
      .catch((e: unknown) => runWithTrace('section-notes', () => log.error('LEARNING_NOTES_PURGE_FAILED', e instanceof Error ? e.name : 'unknown', { pg: pgCode(e) })))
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
