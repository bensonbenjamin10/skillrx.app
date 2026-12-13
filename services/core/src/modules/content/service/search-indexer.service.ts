import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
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
/** Live versions whose passages get their sections per tick at most (one read and one update each; old rows only). */
const FILL_PER_TICK = 50;
/** After a vendor outage or refusal the indexer waits 2, 4, 8… ticks, at most 10, before it asks again. */
const BACKOFF_MAX_TICKS = 10;
const OUTAGE: ReadonlySet<AiFailureCode> = new Set(['AI_TIMEOUT', 'AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_NOT_CONFIGURED']);
/** Embedded when a batch is refused: if the vendor refuses this too, the fault is ours or theirs (key, billing, model), not the passages'. */
export const CANARY_TEXT = 'Search index check.';

export interface TickResult {
  backfilled: number;
  /** Passages given their section (rows written before sections were recorded). */
  filled: number;
  /** Passages told which segments their note serves (rows written before that was recorded). */
  depths: number;
  embedded: number;
  failed: number;
  skipped: 'backoff' | 'no-key' | 'busy' | null;
}

/** The vendor cannot embed anything now: an outage, or a refusal of every request (bad key, billing, wrong model). */
class Halt extends Error {
  constructor(readonly code: AiFailureCode) {
    super(code);
  }
}

/**
 * The search index's upkeep (ADR-0014), in process like reminders (ADR-0006): each minute, index live versions that
 * have no passages (notes live before search existed, or published by a replica on older code), give old passages
 * their section, then embed passages that have no vector of the current model. One replica runs a tick at a time,
 * under the index's own advisory lock.
 *
 * A refused batch is checked against a canary text first. If the canary is refused too, nothing is wrong with the
 * passages: the indexer backs off and marks nothing, so a bad key or model never poisons the index. Otherwise the
 * batch is halved down to the passages the vendor will not embed, which are left after a few failures (they stay
 * findable by keywords, and an admin can retry them).
 */
@Injectable()
export class SearchIndexer implements OnApplicationBootstrap, OnApplicationShutdown {
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  /** A nudge that came during a tick: one more tick runs right after it. */
  private again = false;
  private pausedUntil = 0;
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

  /** Runs a tick now, or right after the running one (after a publish, so a new note's vectors come within seconds). */
  nudge(): void {
    if (!this.env.SEARCH_INDEXER_ENABLED) return;
    if (this.running) {
      this.again = true;
      return;
    }
    this.running = runWithTrace('search-index', () =>
      this.tick(new Date())
        .catch((e: unknown) => log.error('SEARCH_INDEX_TICK_FAILED', e instanceof Error ? e.message : String(e)))
        .finally(() => {
          this.running = null;
          if (this.again) {
            this.again = false;
            this.nudge();
          }
        }),
    );
  }

  /** One tick under the index's lock; another replica holding it means this one skips. */
  async tick(now: Date): Promise<TickResult> {
    let result: TickResult = { backfilled: 0, filled: 0, depths: 0, embedded: 0, failed: 0, skipped: 'busy' };
    await this.index.withTickLock(async () => {
      result = await this.work(now);
    });
    return result;
  }

  private async work(now: Date): Promise<TickResult> {
    // One note that cannot be indexed or filled is logged and passed over: it never stops the others, or the embedding below.
    let backfilled = 0;
    for (const v of await this.index.unindexed(BACKFILL_PER_TICK)) if (await this.each('SEARCH_INDEX_BACKFILL_FAILED', v.slug, () => this.index.backfill(v.slug, v.versionId))) backfilled++;
    if (backfilled) log.info('SEARCH_INDEX_BACKFILLED', 'indexed live notes that had no passages', { count: backfilled });
    // Before the returns below: sections need no model, so a missing key or a vendor outage never holds them up.
    let filled = 0;
    for (const v of await this.index.sectionless(FILL_PER_TICK)) filled += (await this.each('SEARCH_INDEX_SECTION_FILL_FAILED', v.slug, () => this.index.fillSections(v.slug, v.versionId))) ?? 0;
    if (filled) log.info('SEARCH_INDEX_SECTIONS_FILLED', 'gave passages written before sections were recorded their section', { count: filled });
    let depths = 0;
    for (const v of await this.index.segmentless(FILL_PER_TICK)) depths += (await this.each('SEARCH_INDEX_DEPTH_FILL_FAILED', v.slug, () => this.index.fillTopicSegments(v.slug, v.versionId))) ?? 0;
    if (depths) log.info('SEARCH_INDEX_DEPTHS_FILLED', 'told passages written before it was recorded which segments their note serves', { count: depths });
    if (!this.embeddings.configured) {
      if (!this.noKeyLogged) log.info('SEARCH_INDEX_NO_KEY', 'no AI key: search runs on keywords; passages wait for vectors');
      this.noKeyLogged = true;
      return { backfilled, filled, depths, embedded: 0, failed: 0, skipped: 'no-key' };
    }
    if (now.getTime() < this.pausedUntil) return { backfilled, filled, depths, embedded: 0, failed: 0, skipped: 'backoff' };
    const model = this.env.GEMINI_EMBED_MODEL;
    const todo = await this.index.unembedded(model, EMBED_PER_TICK);
    let embedded = 0;
    let failed = 0;
    try {
      for (let i = 0; i < todo.length; i += BATCH) {
        const r = await this.batch(todo.slice(i, i + BATCH), model, now);
        embedded += r.embedded;
        failed += r.failed;
      }
      this.backoff = 1;
    } catch (e) {
      if (!(e instanceof Halt)) throw e;
      this.backoff = Math.min(this.backoff * 2, BACKOFF_MAX_TICKS);
      this.pausedUntil = now.getTime() + this.backoff * INDEX_TICK_MS - 1000;
      log.warn('SEARCH_INDEX_BACKOFF', 'the embedding model cannot embed now; waiting before the next try', { code: e.code, ticks: this.backoff });
    }
    if (embedded || failed) log.info('SEARCH_INDEX_EMBEDDED', 'embedded passages', { embedded, failed, model });
    return { backfilled, filled, depths, embedded, failed, skipped: null };
  }

  /** One note's step; null when it threw (logged by its code, with the Postgres code only: a driver's message can carry note text). */
  private async each<T>(code: string, slug: string, step: () => Promise<T>): Promise<T | null> {
    try {
      return await step();
    } catch (e) {
      log.warn(code, 'one note could not be indexed this tick; the others go on', { slug, pgCode: pgCode(e) });
      return null;
    }
  }

  /** One batch. A refusal is checked against the canary, then narrowed down by halves to the passages that cause it. */
  private async batch(rows: readonly Unembedded[], model: string, now: Date): Promise<{ embedded: number; failed: number }> {
    const r = await this.embeddings.documents('search.index', rows.map((x) => x.embedText));
    if (r.ok) return { embedded: await this.save(rows, r.vectors, model, now), failed: 0 };
    if (OUTAGE.has(r.code)) throw new Halt(r.code);
    const canary = await this.embeddings.documents('search.index', [CANARY_TEXT]);
    if (!canary.ok) throw new Halt(canary.code);
    const bad: string[] = [];
    const embedded = await this.halves(rows, model, now, bad);
    await this.index.markFailed(bad);
    return { embedded, failed: bad.length };
  }

  private async narrow(rows: readonly Unembedded[], model: string, now: Date, bad: string[]): Promise<number> {
    if (!rows.length) return 0;
    const r = await this.embeddings.documents('search.index', rows.map((x) => x.embedText));
    if (r.ok) return this.save(rows, r.vectors, model, now);
    if (OUTAGE.has(r.code)) throw new Halt(r.code);
    return this.halves(rows, model, now, bad);
  }

  /** Rows already refused together: one is a bad passage; more are tried half by half. */
  private async halves(rows: readonly Unembedded[], model: string, now: Date, bad: string[]): Promise<number> {
    if (rows.length === 1) {
      bad.push(rows[0]!.id);
      return 0;
    }
    const mid = Math.ceil(rows.length / 2);
    return (await this.narrow(rows.slice(0, mid), model, now, bad)) + (await this.narrow(rows.slice(mid), model, now, bad));
  }

  // The vendor's own model name may carry a version suffix; we store the model we asked for, the one we compare.
  private save(rows: readonly Unembedded[], vectors: number[][], model: string, now: Date): Promise<number> {
    return this.index.saveEmbeddings(rows.map((x, i) => ({ id: x.id, vector: vectors[i]! })), model, now);
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.first) clearTimeout(this.first);
    if (this.timer) clearInterval(this.timer);
    this.first = this.timer = null;
    this.again = false;
    await this.running;
  }
}
