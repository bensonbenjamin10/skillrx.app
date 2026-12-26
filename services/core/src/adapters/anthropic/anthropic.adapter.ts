import Anthropic from '@anthropic-ai/sdk';
import { transformJSONSchema } from '@anthropic-ai/sdk/lib/transform-json-schema';
import type { AiFailureCode, AiReply, AiRequest, EmbedReply, AiPort } from '../../modules/ai';
import { log } from '../../platform/log';

const TIMEOUT_MS = 25_000;
/** A reply declined for policy reasons is asked of the vendor's own choice of a second model, in the same call. */
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

export interface AnthropicConfig {
  apiKey: string;
  model: string;
}

/**
 * Claude through Anthropic's SDK (ADR-0049). A reply is streamed, since a long one outlives a plain request, and held to
 * the JSON schema by `output_config.format`. The vendor compiles that schema and refuses one it finds too complex: then the
 * schema goes in the instruction instead, and our own check of the reply (AiService) is what holds it.
 * `careful` changes nothing here, as there is one model; `temperature` is not a setting of these models.
 */
export class AnthropicAdapter implements AiPort {
  private readonly client: Anthropic;
  /** Purposes whose schema the vendor would not compile. */
  private readonly unschemed = new Set<string>();

  constructor(
    private readonly cfg: AnthropicConfig,
    fetchImpl?: typeof fetch,
  ) {
    this.client = new Anthropic({ apiKey: cfg.apiKey, authToken: null, maxRetries: 1, ...(fetchImpl ? { fetch: fetchImpl } : {}) });
  }

  /** Claude has no embedding model: search's vectors stay with the first vendor (`AiWithBackup`). */
  embed(): Promise<EmbedReply> {
    return Promise.resolve({ ok: false, code: 'AI_NOT_CONFIGURED' });
  }

  async generate(req: AiRequest): Promise<AiReply> {
    // One limit for the whole call, retries and all.
    const signal = AbortSignal.timeout(req.timeoutMs ?? TIMEOUT_MS);
    try {
      return await this.ask(req, signal, !this.unschemed.has(req.purpose));
    } catch (e) {
      if (!(e instanceof Anthropic.BadRequestError) || this.unschemed.has(req.purpose)) return this.failed(req, e, signal);
      log.warn('ANTHROPIC_SCHEMA_REFUSED', 'asked again with the schema in the instruction', { purpose: req.purpose });
    }
    try {
      const reply = await this.ask(req, signal, false);
      this.unschemed.add(req.purpose);
      return reply;
    } catch (e) {
      return this.failed(req, e, signal);
    }
  }

  private async ask(req: AiRequest, signal: AbortSignal, schemed: boolean): Promise<AiReply> {
    const message = await this.client.beta.messages
      .stream(
        {
          model: this.cfg.model,
          max_tokens: req.maxOutputTokens,
          betas: [FALLBACK_BETA],
          fallbacks: 'default',
          system: schemed ? req.system : `${req.system}\n\nReply with one JSON object and nothing else, no code fence. It must follow this JSON Schema: ${JSON.stringify(req.jsonSchema)}`,
          messages: [{ role: 'user', content: req.prompt }],
          output_config: { effort: req.effort ?? 'medium', ...(schemed ? { format: { type: 'json_schema' as const, schema: transformJSONSchema(req.jsonSchema as never) as Record<string, unknown> } } : {}) },
        },
        { signal },
      )
      .finalMessage();
    if (message.stop_reason === 'refusal') {
      log.warn('ANTHROPIC_REPLY_WITHHELD', 'claude declined', { purpose: req.purpose, reason: message.stop_details?.type === 'refusal' ? message.stop_details.category : null });
      return { ok: false, code: 'AI_REFUSED' };
    }
    // More than one block only where a second model went on from the words of a first that declined.
    const text = message.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    if (message.stop_reason !== 'end_turn' || !text.trim()) {
      log.warn('ANTHROPIC_REPLY_INCOMPLETE', 'claude reply cut off, empty or not the schema', { purpose: req.purpose, reason: message.stop_reason });
      return { ok: false, code: 'AI_BAD_OUTPUT' };
    }
    const u = message.usage;
    const thoughtTokens = u.output_tokens_details?.thinking_tokens ?? 0;
    const inputTokens = u.input_tokens + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
    return { ok: true, text: schemed ? text : unfenced(text), model: message.model, usage: { inputTokens, outputTokens: Math.max(0, u.output_tokens - thoughtTokens), thoughtTokens } };
  }

  private failed(req: AiRequest, e: unknown, signal: AbortSignal): AiReply {
    const code = signal.aborted ? 'AI_TIMEOUT' : codeOf(e);
    // The vendor's words name the field or the account's trouble; they never hold the key or the prompt.
    const api = e instanceof Anthropic.APIError ? { status: e.status ?? null, vendorType: e.type, vendorMessage: e.message.slice(0, 200) } : { error: e instanceof Error ? e.name : 'unknown' };
    log.warn('ANTHROPIC_FAILED', 'claude gave no reply', { purpose: req.purpose, code, ...api });
    return { ok: false, code };
  }
}

function codeOf(e: unknown): AiFailureCode {
  if (e instanceof Anthropic.APIConnectionTimeoutError) return 'AI_TIMEOUT';
  if (e instanceof Anthropic.APIConnectionError) return 'AI_UNAVAILABLE';
  if (e instanceof Anthropic.RateLimitError) return 'AI_RATE_LIMITED';
  // Too long is the document's trouble; any other refusal is ours or the account's.
  if (e instanceof Anthropic.ContentTooLargeError) return 'AI_BAD_OUTPUT';
  // A stream that has begun can still carry an error: it has a type and no status. One that ends early has neither.
  return e instanceof Anthropic.APIError && (e.status ?? 500) < 500 ? 'AI_REJECTED' : 'AI_UNAVAILABLE';
}

/** Asked for bare JSON, a model may still fence it. */
const unfenced = (text: string): string => /^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/.exec(text)?.[1] ?? text;
