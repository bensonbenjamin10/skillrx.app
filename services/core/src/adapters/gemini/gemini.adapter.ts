import type { AiPort, AiReply, AiRequest, EmbedReply, EmbedRequest } from '../../modules/ai';
import { log } from '../../platform/log';
import { geminiEmbed } from './gemini-embed';
import { postGemini } from './gemini-http';

/**
 * Gemini through its REST API (fetch, no SDK): POST /v1beta/models/{model}:generateContent with `x-goog-api-key`,
 * `systemInstruction`, one user turn, and `generationConfig.responseMimeType: application/json` +
 * `responseJsonSchema`; `effort: low` sends `thinkingConfig.thinkingLevel: low` (Gemini 3). https://ai.google.dev/api/generate-content · https://ai.google.dev/gemini-api/docs/structured-output
 * Thought parts (`thought: true`) are not the answer and are dropped.
 */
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
  /** The embedding model (search); `gemini-embedding-001` unless the env names another. */
  embedModel?: string;
}

export const DEFAULT_EMBED_MODEL = 'gemini-embedding-001';

export class GeminiAdapter implements AiPort {
  constructor(
    private readonly cfg: GeminiConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  embed(req: EmbedRequest): Promise<EmbedReply> {
    return geminiEmbed(this.fetchImpl, this.cfg.apiKey, this.cfg.embedModel ?? DEFAULT_EMBED_MODEL, req);
  }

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
    const res = await postGemini<GeminiResponse>(this.fetchImpl, this.cfg.apiKey, this.cfg.model, 'generateContent', body, req.purpose, req.timeoutMs);
    if (!res.ok) return res;
    const data = res.data;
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
