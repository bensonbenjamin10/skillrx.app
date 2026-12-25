/**
 * The AI port (ADR-0001: `AiPort`, Gemini today). `generate` sends one instruction and one prompt and returns the
 * model's text, constrained to a JSON schema; `embed` turns texts into vectors for search. Parsing and checking that text is the service's job, never the vendor's,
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
  /** Where a wrong word costs most and nobody waits at a screen: the vendor's stronger model, if one is set up. Slower and dearer. */
  careful?: boolean;
}

export interface AiUsage {
  inputTokens: number;
  outputTokens: number;
  /** Thinking tokens, billed like output. */
  thoughtTokens: number;
}

/**
 * Typed failures. NOT_CONFIGURED: no key. TIMEOUT: no answer within the call's time. UNAVAILABLE: network or a vendor 5xx (worth a later retry).
 * RATE_LIMITED: the vendor's quota. REFUSED: the vendor blocked the prompt or the reply (safety, recitation).
 * BAD_OUTPUT: cut off, empty, not JSON, or not the schema. REJECTED: the vendor refused our request (key, model, body).
 */
export type AiFailureCode = 'AI_NOT_CONFIGURED' | 'AI_TIMEOUT' | 'AI_UNAVAILABLE' | 'AI_RATE_LIMITED' | 'AI_REFUSED' | 'AI_BAD_OUTPUT' | 'AI_REJECTED';

export type AiReply = { ok: true; text: string; model: string; usage: AiUsage } | { ok: false; code: AiFailureCode };

/** Every vector we store and compare has this many numbers (the search index's column is this size). */
export const EMBED_DIMENSIONS = 768;
/** The most texts one embed call takes; a longer list is split by EmbeddingService. */
export const EMBED_BATCH_MAX = 100;

export interface EmbedRequest {
  /** What the vectors are for (`search.index`, `search.query`); logged, never the texts. */
  purpose: string;
  /** 1 to EMBED_BATCH_MAX texts. */
  texts: readonly string[];
  /** `document`: a passage to be found. `query`: what a doctor typed. Vendors embed the two differently. */
  task: 'document' | 'query';
  /** Give up after this long (default 25 s): `AI_TIMEOUT`. */
  timeoutMs?: number;
}

/** One vector per text, in order, each EMBED_DIMENSIONS finite numbers (the adapter checks). */
export type EmbedReply = { ok: true; vectors: number[][]; model: string } | { ok: false; code: AiFailureCode };

export interface AiPort {
  generate(request: AiRequest): Promise<AiReply>;
  /** Text to vectors for search (ADR: search and Rx's grounding share one index). */
  embed(request: EmbedRequest): Promise<EmbedReply>;
}
