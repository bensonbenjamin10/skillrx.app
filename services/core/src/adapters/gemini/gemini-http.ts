import type { AiFailureCode } from '../../modules/ai';
import { log } from '../../platform/log';

/** Gemini's REST base (fetch, no SDK). https://ai.google.dev/api */
export const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const GEMINI_TIMEOUT_MS = 25_000;

export type GeminiPost<T> = { ok: true; data: T } | { ok: false; code: AiFailureCode };

/**
 * One POST to `{model}:{method}` with the key in the `x-goog-api-key` header (never the URL), mapped to our typed
 * failures: a timeout (also while reading the body) is AI_TIMEOUT, no network or a 5xx AI_UNAVAILABLE, 429
 * AI_RATE_LIMITED, any other refusal AI_REJECTED, an unreadable body AI_BAD_OUTPUT. Shared by generate and embed.
 */
export async function postGemini<T>(
  fetchImpl: typeof fetch,
  apiKey: string,
  model: string,
  method: 'generateContent' | 'batchEmbedContents',
  body: unknown,
  purpose: string,
  timeoutMs = GEMINI_TIMEOUT_MS,
): Promise<GeminiPost<T>> {
  let res: Response;
  try {
    res = await fetchImpl(`${GEMINI_BASE}/${encodeURIComponent(model)}:${method}`, {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    const name = e instanceof Error ? e.name : 'unknown';
    log.warn('GEMINI_UNREACHABLE', 'gemini unreachable', { purpose, error: name });
    return { ok: false, code: name === 'TimeoutError' ? 'AI_TIMEOUT' : 'AI_UNAVAILABLE' };
  }
  if (res.status !== 200) {
    const err = (await res.json().catch(() => ({}))) as { error?: { status?: string; message?: string } };
    // Google's message names the field it refused; it never echoes the key or the prompt.
    log.warn('GEMINI_REFUSED_REQUEST', 'gemini answered an error', { purpose, status: res.status, vendorStatus: err.error?.status ?? null, vendorMessage: err.error?.message?.slice(0, 200) ?? null });
    if (res.status === 429) return { ok: false, code: 'AI_RATE_LIMITED' };
    if (res.status >= 500) return { ok: false, code: 'AI_UNAVAILABLE' };
    return { ok: false, code: 'AI_REJECTED' };
  }
  try {
    const data = (await res.json()) as T | null;
    return data ? { ok: true, data } : { ok: false, code: 'AI_BAD_OUTPUT' };
  } catch (e) {
    return { ok: false, code: e instanceof Error && e.name === 'TimeoutError' ? 'AI_TIMEOUT' : 'AI_BAD_OUTPUT' };
  }
}
