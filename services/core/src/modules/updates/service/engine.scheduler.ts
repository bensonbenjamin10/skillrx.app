import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { UpdatesCatchUpService } from './catch-up.service';
import { UpdatesEngineService } from './engine.service';
import { UpdatesReviewService } from './review.service';

const TICK_MS = 5 * 60_000;
/** The first tick waits a little after boot, so a deploy's health check comes first. */
const FIRST_TICK_MS = 60_000;

/**
 * The content engine's clock (ADR-0038 §3): every five minutes, is a specialty's day still to be done? The day's row
 * lets one replica do it. The engine is off unless UPDATES_ENGINE_ENABLED. Before the first of its days, the updates
 * that came with this build are put before a doctor, so the engine never writes up again what a person already did.
 */
@Injectable()
export class UpdatesEngineScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private readonly running = new Set<string>();
  private loaded = false;

  constructor(
    @Inject(UpdatesEngineService) private readonly engine: UpdatesEngineService,
    @Inject(UpdatesCatchUpService) private readonly catchUp: UpdatesCatchUpService,
    @Inject(UpdatesReviewService) private readonly review: UpdatesReviewService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.UPDATES_LOAD_SHIPPED && !this.env.UPDATES_ENGINE_ENABLED) return;
    this.first = setTimeout(() => this.fire(), FIRST_TICK_MS);
    this.first.unref();
    this.timer = setInterval(() => this.fire(), TICK_MS);
    this.timer.unref();
  }

  /** The catch-up may take hours: it has a turn of its own, so that the morning's run never waits for it. */
  private fire(): void {
    void this.once('updates-engine', () => this.tick()).then(() => this.once('updates-catch-up', () => this.catchUp.tick()));
  }

  private async once(name: string, work: () => Promise<void>): Promise<void> {
    if (this.running.has(name)) return;
    this.running.add(name);
    await runWithTrace(name, () => work().catch((e: unknown) => log.error('UPDATES_ENGINE_FAILED', e instanceof Error ? e.name : 'unknown', { pg: pgCode(e) })));
    this.running.delete(name);
  }

  private async tick(): Promise<void> {
    // A failure here is tried again at the next tick, and the engine waits for it.
    if (this.env.UPDATES_LOAD_SHIPPED && !this.loaded) {
      await this.review.loadShipped();
      this.loaded = true;
    }
    if (this.env.UPDATES_ENGINE_ENABLED) await this.engine.tick();
  }

  /** A run takes minutes: a deploy does not wait for it. It falls silent, and the next process takes its day over (STALE_MS). */
  onApplicationShutdown(): void {
    if (this.first) clearTimeout(this.first);
    if (this.timer) clearInterval(this.timer);
  }
}
