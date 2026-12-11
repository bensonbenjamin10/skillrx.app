/**
 * The AI port (ADR-0001: `AiPort`, Gemini today). The adapter sends one instruction and one prompt and returns the
 * model's text, constrained to a JSON schema. Parsing and checking that text is the service's job, never the vendor's,
 * so a swap of vendor changes one adapter and nothing above it.
 */
export const AI = Symbol('AI');

export interface AiRequest {
  /** What the call is for, in our words (`ask.grounded`); logged with latency, never the prompt. */
  purpose: string;
  /** Rx's standing instruction for this use case. */
  system: string;
  /** The material and the question. */
  prompt: string;
  /** A JSON Schema the reply must follow. */
  jsonSchema: Record<string, unknown>;
  /** Includes the model's thinking on thinking models, so leave room (4096 by default). */
  maxOutputTokens: number;
  /** Unset: the vendor's default (Gemini 3 advises its default of 1.0; lower values can loop). */
  temperature?: number;
  /** Give up after this long (default 25 s): `AI_TIMEOUT`. A screen that waits (recall's 3 s) sets its own. */
  timeoutMs?: number;
  /** `low`: think little and answer fast (grading, short rewrites). Unset: the model's default. */
  effort?: 'low';
}

export interface AiUsage {
  inputTokens: number;
  outputTokens: number;
  /** Thinking tokens, billed like output. */
  thoughtTokens: number;
}

/**
 * Typed failures. NOT_CONFIGURED: no key. TIMEOUT: no answer within the call's time. UNAVAILABLE: network, timeout or a vendor 5xx (worth a later retry).
 * RATE_LIMITED: the vendor's quota. REFUSED: the vendor blocked the prompt or the reply (safety, recitation).
 * BAD_OUTPUT: cut off, empty, not JSON, or not the schema. REJECTED: the vendor refused our request (key, model, body).
 */
export type AiFailureCode = 'AI_NOT_CONFIGURED' | 'AI_TIMEOUT' | 'AI_UNAVAILABLE' | 'AI_RATE_LIMITED' | 'AI_REFUSED' | 'AI_BAD_OUTPUT' | 'AI_REJECTED';

export type AiReply = { ok: true; text: string; model: string; usage: AiUsage } | { ok: false; code: AiFailureCode };

export interface AiPort {
  generate(request: AiRequest): Promise<AiReply>;
}
