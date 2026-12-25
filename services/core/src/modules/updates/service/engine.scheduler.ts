import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { UpdatesEngineService } from './engine.service';

const TICK_MS = 10 * 60_000;
/** The first tick waits a little after boot, so a deploy's health check comes first. */
const FIRST_TICK_MS = 60_000;

/** The content engine's clock (ADR-0038 §3): every ten minutes, is a specialty's day still to be done? The day's row lets one replica do it. Off unless UPDATES_ENGINE_ENABLED. */
@Injectable()
export class UpdatesEngineScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;

  constructor(
    @Inject(UpdatesEngineService) private readonly engine: UpdatesEngineService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.UPDATES_ENGINE_ENABLED) return;
    this.first = setTimeout(() => this.fire(), FIRST_TICK_MS);
    this.first.unref();
    this.timer = setInterval(() => this.fire(), TICK_MS);
    this.timer.unref();
  }

  private fire(): void {
    if (this.running) return;
    this.running = runWithTrace('updates-engine', () => this.engine.tick())
      .catch((e: unknown) => runWithTrace('updates-engine', () => log.error('UPDATES_ENGINE_FAILED', e instanceof Error ? e.name : 'unknown', { pg: pgCode(e) })))
      .finally(() => {
        this.running = null;
      });
  }

  /** A run takes minutes: a deploy does not wait for it. Its day is taken over by the next process (STALE_MS). */
  onApplicationShutdown(): void {
    if (this.first) clearTimeout(this.first);
    if (this.timer) clearInterval(this.timer);
  }
}
