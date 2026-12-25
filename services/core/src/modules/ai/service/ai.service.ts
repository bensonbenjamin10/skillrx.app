import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { log } from '../../../platform/log';
import { AI, type AiFailureCode, type AiPort, type AiUsage } from './port';

export interface StructuredAsk<T> {
  purpose: string;
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
  maxOutputTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  effort?: 'low';
  careful?: boolean;
}

export type Structured<T> = { ok: true; value: T; usage: AiUsage; model: string; latencyMs: number } | { ok: false; code: AiFailureCode };

/** The zod schema as the JSON Schema the vendor is given; `$schema` is metadata no vendor needs. */
export function jsonSchemaOf(schema: z.ZodType): Record<string, unknown> {
  const { $schema: _meta, ...rest } = z.toJSONSchema(schema, { target: 'draft-2020-12', io: 'output' }) as Record<string, unknown>;
  return rest;
}

/**
 * The one way a context asks Rx's model anything: a structured reply checked against a zod schema, with the call's
 * purpose, model, latency and tokens logged as `AI_CALL` and every failure as a typed code. Never logs the prompt or
 * the reply (a doctor's question is theirs). No retry here: the caller knows whether a retry is worth the wait.
 */
@Injectable()
export class AiService {
  constructor(@Inject(AI) private readonly port: AiPort | null) {}

  get available(): boolean {
    return !!this.port;
  }

  async structured<T>(ask: StructuredAsk<T>): Promise<Structured<T>> {
    if (!this.port) return this.fail(ask.purpose, 'AI_NOT_CONFIGURED', 0);
    let jsonSchema: Record<string, unknown>;
    try {
      jsonSchema = jsonSchemaOf(ask.schema);
    } catch {
      // A schema JSON Schema cannot express (a transform): our bug, never the vendor's.
      return this.fail(ask.purpose, 'AI_REJECTED', 0, 'schema not expressible');
    }
    const started = performance.now();
    const reply = await this.port.generate({
      purpose: ask.purpose,
      system: ask.system,
      prompt: ask.prompt,
      jsonSchema,
      maxOutputTokens: ask.maxOutputTokens ?? 4096,
      ...(ask.temperature !== undefined ? { temperature: ask.temperature } : {}),
      ...(ask.timeoutMs !== undefined ? { timeoutMs: ask.timeoutMs } : {}),
      ...(ask.effort ? { effort: ask.effort } : {}),
      ...(ask.careful ? { careful: true } : {}),
    });
    const latencyMs = Math.round(performance.now() - started);
    if (!reply.ok) return this.fail(ask.purpose, reply.code, latencyMs);
    let parsed: unknown;
    try {
      parsed = JSON.parse(reply.text);
    } catch {
      return this.fail(ask.purpose, 'AI_BAD_OUTPUT', latencyMs, 'not json');
    }
    const checked = ask.schema.safeParse(parsed);
    if (!checked.success) return this.fail(ask.purpose, 'AI_BAD_OUTPUT', latencyMs, 'not the schema');
    log.info('AI_CALL', 'ai reply', { purpose: ask.purpose, model: reply.model, latencyMs, ...reply.usage });
    return { ok: true, value: checked.data, usage: reply.usage, model: reply.model, latencyMs };
  }

  private fail(purpose: string, code: AiFailureCode, latencyMs: number, detail?: string): { ok: false; code: AiFailureCode } {
    log.warn(code, 'ai call failed', { purpose, latencyMs, ...(detail ? { detail } : {}) });
    return { ok: false, code };
  }
}
