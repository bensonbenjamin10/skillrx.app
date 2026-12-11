import { Inject, Injectable } from '@nestjs/common';
import type { AiProbeResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { AiService } from './ai.service';

const PROBE_TTL_MS = 60_000;
const Pong = z.object({ ok: z.boolean() });

/** One tiny call with a graded check's settings, kept for a minute (admins only reach it). */
@Injectable()
export class AiProbeService {
  private last: { at: number; result: AiProbeResponse } | null = null;
  constructor(@Inject(AiService) private readonly ai: AiService) {}

  async probe(now = Date.now()): Promise<AiProbeResponse> {
    if (this.last && now - this.last.at < PROBE_TTL_MS) return this.last.result;
    const checkedAt = new Date(now).toISOString();
    let result: AiProbeResponse;
    if (!this.ai.available) result = { configured: false, ok: false, code: 'AI_NOT_CONFIGURED', model: null, latencyMs: null, checkedAt };
    else {
      const r = await this.ai.structured({ purpose: 'ops.probe', system: 'Reply with {"ok": true}.', prompt: 'Health check.', schema: Pong, maxOutputTokens: 256, effort: 'low', timeoutMs: 10_000 });
      result = r.ok
        ? { configured: true, ok: r.value.ok, code: r.value.ok ? null : 'AI_BAD_OUTPUT', model: r.model, latencyMs: r.latencyMs, checkedAt }
        : { configured: true, ok: false, code: r.code, model: null, latencyMs: null, checkedAt };
    }
    this.last = { at: now, result };
    return result;
  }
}
