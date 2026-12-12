import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { runWithTrace } from '../../../platform/trace';
import { type AiFailureCode, EmbeddingService } from '../../ai';
import { SEARCH_INDEX, type SearchIndex, type Unembedded } from '../repository/search-index';

export const INDEX_TICK_MS = 60_000;
const FIRST_TICK_MS = 10_000;
/** Passages embedded per tick at most (two vendor calls); a whole book catches up in minutes, cheaply. */
const EMBED_PER_TICK = 200;
const BATCH = 100;
/** Live versions backfilled per tick at most. */
const BACKFILL_PER_TICK = 5;
/** After a vendor outage the indexer waits 2, 4, 8… ticks, at most 10, before it asks again. */
const BACKOFF_MAX_TICKS = 10;
const OUTAGE: ReadonlySet<AiFailureCode> = new Set(['AI_TIMEOUT', 'AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_NOT_CONFIGURED']);

export interface TickResult {
  backfilled: number;
  embedded: number;
  failed: number;
  skipped: 'backoff' | 'no-key' | null;
}

class Outage extends Error {
  constructor(readonly code: AiFailureCode) {
    super(code);
  }
}

/**
 * The search index's upkeep (ADR-0014), in process like reminders (ADR-0006): each minute, index live versions that
 * have no passages (notes live before search existed, or published by a replica on older code), then embed passages
 * that have no vector of the current model. Replicas may overlap; a vector is saved only where none of that model is,
 * so the worst case is an embedding paid twice. One passage the vendor will not embed is found by halving its batch and
 * left after a few failures (it stays findable by keywords); an outage backs the indexer off instead.
 */
@Injectable()
export class SearchIndexer implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  private waitTicks = 0;
  private backoff = 1;
  private noKeyLogged = false;

  constructor(
    @Inject(SEARCH_INDEX) private readonly index: SearchIndex,
    @Inject(EmbeddingService) private readonly embeddings: EmbeddingService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.env.SEARCH_INDEXER_ENABLED) return;
    this.first = setTimeout(() => {
      this.first = null;
      this.nudge();
    }, FIRST_TICK_MS);
    this.first.unref();
    this.timer = setInterval(() => this.nudge(), INDEX_TICK_MS);
    this.timer.unref();
  }

  /** Runs a tick now unless one is running (after a publish, so a new note's vectors come within seconds). */
  nudge(): void {
    if (this.running || !this.env.SEARCH_INDEXER_ENABLED) return;
    this.running = runWithTrace('search-index', () =>
      this.tick(new Date())
        .catch((e: unknown) => log.error('SEARCH_INDEX_TICK_FAILED', e instanceof Error ? e.message : String(e)))
        .finally(() => {
          this.running = null;
        }),
    );
  }

  async tick(now: Date): Promise<TickResult> {
    let backfilled = 0;
    for (const v of await this.index.unindexed(BACKFILL_PER_TICK)) if (await this.index.backfill(v.slug, v.versionId)) backfilled++;
    if (backfilled) log.info('SEARCH_INDEX_BACKFILLED', 'indexed live notes that had no passages', { count: backfilled });
    if (this.waitTicks > 0) {
      this.waitTicks--;
      return { backfilled, embedded: 0, failed: 0, skipped: 'backoff' };
    }
    const model = this.env.GEMINI_EMBED_MODEL;
    const todo = await this.index.unembedded(model, EMBED_PER_TICK);
    let embedded = 0;
    let failed = 0;
    try {
      for (let i = 0; i < todo.length; i += BATCH) {
        const r = await this.embed(todo.slice(i, i + BATCH), model, now);
        embedded += r.embedded;
        failed += r.failed;
      }
      this.backoff = 1;
    } catch (e) {
      if (!(e instanceof Outage)) throw e;
      if (e.code === 'AI_NOT_CONFIGURED') {
        if (!this.noKeyLogged) log.info('SEARCH_INDEX_NO_KEY', 'no AI key: search runs on keywords; passages wait for vectors');
        this.noKeyLogged = true;
        return { backfilled, embedded, failed, skipped: 'no-key' };
      }
      this.backoff = Math.min(this.backoff * 2, BACKOFF_MAX_TICKS);
      this.waitTicks = this.backoff;
      log.warn('SEARCH_INDEX_BACKOFF', 'embedding vendor unavailable; waiting before the next try', { code: e.code, ticks: this.backoff });
    }
    if (embedded || failed) log.info('SEARCH_INDEX_EMBEDDED', 'embedded passages', { embedded, failed, model });
    return { backfilled, embedded, failed, skipped: null };
  }

  /** One batch; a refusal that is not an outage is narrowed down by halves to the passage that causes it. */
  private async embed(rows: readonly Unembedded[], model: string, now: Date): Promise<{ embedded: number; failed: number }> {
    if (!rows.length) return { embedded: 0, failed: 0 };
    const r = await this.embeddings.documents('search.index', rows.map((x) => x.embedText));
    if (r.ok) {
      // The vendor's own model name may carry a version suffix; we store the model we asked for, the one we compare.
      const saved = await this.index.saveEmbeddings(rows.map((x, i) => ({ id: x.id, vector: r.vectors[i]! })), model, now);
      return { embedded: saved, failed: 0 };
    }
    if (OUTAGE.has(r.code)) throw new Outage(r.code);
    if (rows.length === 1) {
      await this.index.markFailed([rows[0]!.id]);
      return { embedded: 0, failed: 1 };
    }
    const mid = Math.ceil(rows.length / 2);
    const a = await this.embed(rows.slice(0, mid), model, now);
    const b = await this.embed(rows.slice(mid), model, now);
    return { embedded: a.embedded + b.embedded, failed: a.failed + b.failed };
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.first) clearTimeout(this.first);
    if (this.timer) clearInterval(this.timer);
    this.first = this.timer = null;
    await this.running;
  }
}
