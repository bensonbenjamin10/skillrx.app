import { Inject, Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import type { AiProbeResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { log } from '../../../platform/log';
import { runWithTrace } from '../../../platform/trace';
import { AiService } from './ai.service';
import { EmbeddingService } from './embedding.service';

/** A success is kept a minute; a failure 10 s, so a fixed key or model shows soon. */
const OK_TTL_MS = 60_000;
const FAIL_TTL_MS = 10_000;
const Pong = z.object({ ok: z.boolean() });
/** Each model gets this long; the probe answers within it. */
const PROBE_TIMEOUT_MS = 10_000;

/**
 * One tiny call with a graded check's settings; probes that arrive while it runs share it (admins only reach it). With
 * a key set, each boot probes once in the background and logs `AI_PROBE_OK` or `AI_PROBE_FAILED`, so a deploy's logs
 * say whether Rx's model answers there (a wrong model id or request shape shows at once, not at a doctor's first check).
 */
@Injectable()
export class AiProbeService implements OnApplicationBootstrap {
  private last: { at: number; result: AiProbeResponse } | null = null;
  private lastOk = false;
  private inflight: Promise<AiProbeResponse> | null = null;
  constructor(
    @Inject(AiService) private readonly ai: AiService,
    @Inject(EmbeddingService) private readonly embeddings: EmbeddingService,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.ai.available) return;
    // A job of its own, so its log lines carry a trace id.
    runWithTrace(randomUUID(), () => {
      void this.probe().then(
        (r) => {
          if (r.ok) log.info('AI_PROBE_OK', 'rx model answered at boot', { model: r.model, latencyMs: r.latencyMs });
          else log.warn('AI_PROBE_FAILED', 'rx model did not answer at boot', { code: r.code });
          if (r.embed?.ok) log.info('AI_EMBED_PROBE_OK', 'embedding model answered at boot', { model: r.embed.model, latencyMs: r.embed.latencyMs });
          else log.warn('AI_EMBED_PROBE_FAILED', 'embedding model did not answer at boot', { code: r.embed?.code ?? 'unknown' });
        },
        (e: unknown) => log.warn('AI_PROBE_FAILED', 'rx model probe threw at boot', { code: 'unknown', detail: e instanceof Error ? e.name : 'unknown' }),
      );
    });
  }

  probe(now = Date.now()): Promise<AiProbeResponse> {
    if (this.last && now - this.last.at < (this.lastOk ? OK_TTL_MS : FAIL_TTL_MS)) return Promise.resolve(this.last.result);
    this.inflight ??= this.run(now).finally(() => {
      this.inflight = null;
    });
    return this.inflight;
  }

  private async run(now: number): Promise<AiProbeResponse> {
    const checkedAt = new Date(now).toISOString();
    let result: AiProbeResponse;
    if (!this.ai.available) result = { configured: false, ok: false, code: 'AI_NOT_CONFIGURED', model: null, latencyMs: null, checkedAt };
    else {
      const [r, embed] = await Promise.all([
        this.ai.structured({ purpose: 'ops.probe', system: 'Reply with {"ok": true}.', prompt: 'Health check.', schema: Pong, maxOutputTokens: 256, effort: 'low', timeoutMs: PROBE_TIMEOUT_MS }),
        this.embedProbe(),
      ]);
      result = r.ok
        ? { configured: true, ok: r.value.ok, code: r.value.ok ? null : 'AI_BAD_OUTPUT', model: r.model, latencyMs: r.latencyMs, checkedAt, embed }
        : { configured: true, ok: false, code: r.code, model: null, latencyMs: null, checkedAt, embed };
    }
    // Kept a minute only when both models answered; any failure only 10 s, so a fix shows soon.
    this.last = { at: now, result: { ...result } };
    this.lastOk = result.ok && (result.embed?.ok ?? true);
    return result;
  }

  /**
   * One tiny passage and the same words as a query. Gemini embeds the two differently when it honours the task type;
   * identical vectors mean it ignored it (search would still work, worse, with no error), so that is a failure here.
   */
  private async embedProbe(): Promise<NonNullable<AiProbeResponse['embed']>> {
    const started = performance.now();
    const [d, q] = await Promise.all([this.embeddings.documents('ops.probe', ['Health check.'], PROBE_TIMEOUT_MS), this.embeddings.query('ops.probe', 'Health check.')]);
    if (!d.ok) return { ok: false, code: d.code, model: null, latencyMs: null };
    if (q.ok && q.vector.every((x, i) => x === d.vectors[0]![i])) return { ok: false, code: 'AI_EMBED_TASK_IGNORED', model: d.model, latencyMs: null };
    return { ok: true, code: null, model: d.model, latencyMs: Math.round(performance.now() - started) };
  }
}
