import type { AiPort, AiReply, AiRequest } from '../../modules/ai';
import { log } from '../../platform/log';

/**
 * Gemini through its REST API (fetch, no SDK): POST /v1beta/models/{model}:generateContent with `x-goog-api-key`,
 * `systemInstruction`, one user turn, and `generationConfig.responseMimeType: application/json` +
 * `responseJsonSchema`; `effort: low` sends `thinkingConfig.thinkingLevel: low` (Gemini 3). https://ai.google.dev/api/generate-content · https://ai.google.dev/gemini-api/docs/structured-output
 * Thought parts (`thought: true`) are not the answer and are dropped.
 */
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 25_000;
/** Finish reasons that mean the vendor withheld the reply. */
const WITHHELD = new Set(['SAFETY', 'RECITATION', 'LANGUAGE', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII', 'IMAGE_SAFETY', 'IMAGE_PROHIBITED_CONTENT', 'OTHER']);
/** Finish reasons we know; any other is logged so a new one is noticed (the enum keeps growing). */
const KNOWN = new Set([...WITHHELD, 'STOP', 'MAX_TOKENS', 'FINISH_REASON_UNSPECIFIED', 'MALFORMED_RESPONSE']);

interface GeminiResponse {
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  modelVersion?: string;
}

/**
 * Low effort for the model in use: Gemini 3 takes `thinkingLevel`; 2.5 takes a token budget instead (and refuses
 * `thinkingLevel`), where 512 keeps thinking short on Flash and Pro alike.
 */
export const thinkingFor = (model: string): Record<string, unknown> => (/^gemini-2\./.test(model) ? { thinkingBudget: 512 } : { thinkingLevel: 'low' });

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

export class GeminiAdapter implements AiPort {
  constructor(
    private readonly cfg: GeminiConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async generate(req: AiRequest): Promise<AiReply> {
    const body = {
      systemInstruction: { parts: [{ text: req.system }] },
      contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseJsonSchema: req.jsonSchema,
        maxOutputTokens: req.maxOutputTokens,
        ...(req.temperature !== undefined ? { temperature: req.temperature } : {}),
        ...(req.effort ? { thinkingConfig: thinkingFor(this.cfg.model) } : {}),
      },
    };
    let res: Response;
    try {
      res = await this.fetchImpl(`${BASE}/${encodeURIComponent(this.cfg.model)}:generateContent`, {
        method: 'POST',
        headers: { 'x-goog-api-key': this.cfg.apiKey, 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(req.timeoutMs ?? TIMEOUT_MS),
      });
    } catch (e) {
      const name = e instanceof Error ? e.name : 'unknown';
      log.warn('GEMINI_UNREACHABLE', 'gemini unreachable', { purpose: req.purpose, error: name });
      return { ok: false, code: name === 'TimeoutError' ? 'AI_TIMEOUT' : 'AI_UNAVAILABLE' };
    }
    if (res.status !== 200) {
      const err = (await res.json().catch(() => ({}))) as { error?: { status?: string; message?: string } };
      // Google's message names the field it refused; it never echoes the key or the prompt.
      log.warn('GEMINI_REFUSED_REQUEST', 'gemini answered an error', { purpose: req.purpose, status: res.status, vendorStatus: err.error?.status ?? null, vendorMessage: err.error?.message?.slice(0, 200) ?? null });
      if (res.status === 429) return { ok: false, code: 'AI_RATE_LIMITED' };
      if (res.status >= 500) return { ok: false, code: 'AI_UNAVAILABLE' };
      return { ok: false, code: 'AI_REJECTED' };
    }
    let data: GeminiResponse | null;
    try {
      data = (await res.json()) as GeminiResponse;
    } catch (e) {
      // The timeout also covers reading the body.
      return { ok: false, code: e instanceof Error && e.name === 'TimeoutError' ? 'AI_TIMEOUT' : 'AI_BAD_OUTPUT' };
    }
    if (!data) return { ok: false, code: 'AI_BAD_OUTPUT' };
    if (data.promptFeedback?.blockReason) {
      log.warn('GEMINI_PROMPT_BLOCKED', 'gemini blocked the prompt', { purpose: req.purpose, reason: data.promptFeedback.blockReason });
      return { ok: false, code: 'AI_REFUSED' };
    }
    const candidate = data.candidates?.[0];
    const finish = candidate?.finishReason ?? 'STOP';
    if (!KNOWN.has(finish)) log.warn('GEMINI_UNKNOWN_FINISH', 'gemini finished for a reason we do not know', { purpose: req.purpose, reason: finish });
    if (WITHHELD.has(finish)) {
      log.warn('GEMINI_REPLY_WITHHELD', 'gemini withheld the reply', { purpose: req.purpose, reason: finish });
      return { ok: false, code: 'AI_REFUSED' };
    }
    const text = (candidate?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
    if (finish !== 'STOP' || !text.trim()) {
      log.warn('GEMINI_REPLY_INCOMPLETE', 'gemini reply cut off or empty', { purpose: req.purpose, reason: finish });
      return { ok: false, code: 'AI_BAD_OUTPUT' };
    }
    const u = data.usageMetadata;
    const usage = { inputTokens: u?.promptTokenCount ?? 0, outputTokens: u?.candidatesTokenCount ?? 0, thoughtTokens: u?.thoughtsTokenCount ?? 0 };
    return { ok: true, text, model: data.modelVersion ?? this.cfg.model, usage };
  }
}
