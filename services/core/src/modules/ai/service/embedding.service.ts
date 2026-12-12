import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import { AI, type AiFailureCode, type AiPort, EMBED_BATCH_MAX } from './port';

export type Embedded = { ok: true; vectors: number[][]; model: string } | { ok: false; code: AiFailureCode };

/** A doctor's search waits on its query vector this long at most; past it the search runs on keywords alone. */
export const QUERY_EMBED_TIMEOUT_MS = 2000;
/** After a failed query embed, search skips the meaning pass for this long, so an outage costs nobody a wait. */
export const QUERY_PAUSE_MS = 30_000;
/** A query's vector is kept this long, so paging and the Rx answer on the same words do not embed again. */
export const QUERY_CACHE_MS = 60_000;
const QUERY_CACHE_MAX = 2000;
const QUERY_MAX_CHARS = 500;

/**
 * Text to vectors for search and Rx's grounding (Medico's lesson, written fresh: passages and queries are embedded
 * with different task types, one query embedding per search). Logs `AI_EMBED` (purpose, model, count, latency) or the
 * failure code, never the text. Without a key every call answers AI_NOT_CONFIGURED and search runs on keywords.
 */
@Injectable()
export class EmbeddingService {
  private readonly cache = new Map<string, { vector: number[]; model: string; at: number }>();
  private pausedUntil = 0;

  constructor(@Inject(AI) private readonly port: AiPort | null) {}

  /** Passages to index, split into vendor-sized batches; all or nothing (the indexer retries the lot later). */
  async documents(purpose: string, texts: readonly string[]): Promise<Embedded> {
    if (!this.port) return this.fail(purpose, 'AI_NOT_CONFIGURED', 0);
    if (texts.length === 0) return { ok: true, vectors: [], model: '' };
    const started = performance.now();
    const vectors: number[][] = [];
    let model = '';
    for (let i = 0; i < texts.length; i += EMBED_BATCH_MAX) {
      const reply = await this.port.embed({ purpose, texts: texts.slice(i, i + EMBED_BATCH_MAX), task: 'document' });
      if (!reply.ok) return this.fail(purpose, reply.code, Math.round(performance.now() - started));
      vectors.push(...reply.vectors);
      model = reply.model;
    }
    log.info('AI_EMBED', 'embedded passages', { purpose, model, count: texts.length, latencyMs: Math.round(performance.now() - started) });
    return { ok: true, vectors, model };
  }

  /**
   * A doctor's query as one vector, or a failure the caller turns into "keywords only". Bounded by
   * QUERY_EMBED_TIMEOUT_MS; a failure pauses query embedding for QUERY_PAUSE_MS (AI_UNAVAILABLE meanwhile, no call).
   */
  async query(purpose: string, text: string, now = Date.now()): Promise<{ ok: true; vector: number[]; model: string } | { ok: false; code: AiFailureCode }> {
    if (!this.port) return { ok: false, code: 'AI_NOT_CONFIGURED' };
    const key = text.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, QUERY_MAX_CHARS);
    if (!key) return { ok: false, code: 'AI_REJECTED' };
    const hit = this.cache.get(key);
    if (hit && now - hit.at < QUERY_CACHE_MS) return { ok: true, vector: hit.vector, model: hit.model };
    if (now < this.pausedUntil) return { ok: false, code: 'AI_UNAVAILABLE' };
    const started = performance.now();
    const reply = await this.port.embed({ purpose, texts: [key], task: 'query', timeoutMs: QUERY_EMBED_TIMEOUT_MS });
    const latencyMs = Math.round(performance.now() - started);
    if (!reply.ok) {
      this.pausedUntil = now + QUERY_PAUSE_MS;
      return this.fail(purpose, reply.code, latencyMs);
    }
    const vector = reply.vectors[0]!;
    if (this.cache.size >= QUERY_CACHE_MAX) this.cache.delete(this.cache.keys().next().value as string);
    this.cache.set(key, { vector, model: reply.model, at: now });
    log.info('AI_EMBED', 'embedded a query', { purpose, model: reply.model, count: 1, latencyMs });
    return { ok: true, vector, model: reply.model };
  }

  private fail(purpose: string, code: AiFailureCode, latencyMs: number): { ok: false; code: AiFailureCode } {
    log.warn(code, 'embedding failed', { purpose, latencyMs });
    return { ok: false, code };
  }
}
