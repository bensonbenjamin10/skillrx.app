import { EMBED_BATCH_MAX, EMBED_DIMENSIONS, type EmbedReply, type EmbedRequest } from '../../modules/ai';
import { log } from '../../platform/log';
import { postGemini } from './gemini-http';

/**
 * Embeddings through Gemini's REST `batchEmbedContents` (https://ai.google.dev/api/embeddings): one request per text,
 * task-typed (RETRIEVAL_DOCUMENT for passages, RETRIEVAL_QUERY for what a doctor typed) and cut to EMBED_DIMENSIONS
 * with `outputDimensionality`. Every vector is checked: the right count, the right size, finite numbers.
 */
interface BatchEmbedResponse {
  embeddings?: { values?: unknown }[];
}

const isVector = (v: unknown): v is number[] => Array.isArray(v) && v.length === EMBED_DIMENSIONS && v.every((x) => typeof x === 'number' && Number.isFinite(x));

export async function geminiEmbed(fetchImpl: typeof fetch, apiKey: string, model: string, req: EmbedRequest): Promise<EmbedReply> {
  if (req.texts.length === 0 || req.texts.length > EMBED_BATCH_MAX) return { ok: false, code: 'AI_REJECTED' };
  const taskType = req.task === 'query' ? 'RETRIEVAL_QUERY' : 'RETRIEVAL_DOCUMENT';
  const body = {
    requests: req.texts.map((text) => ({ model: `models/${model}`, content: { parts: [{ text }] }, taskType, outputDimensionality: EMBED_DIMENSIONS })),
  };
  const res = await postGemini<BatchEmbedResponse>(fetchImpl, apiKey, model, 'batchEmbedContents', body, req.purpose, req.timeoutMs);
  if (!res.ok) return res;
  const vectors = (res.data.embeddings ?? []).map((e) => e.values);
  if (vectors.length !== req.texts.length || !vectors.every(isVector)) {
    log.warn('GEMINI_EMBED_MALFORMED', 'gemini embeddings missing or the wrong size', { purpose: req.purpose, asked: req.texts.length, got: vectors.length });
    return { ok: false, code: 'AI_BAD_OUTPUT' };
  }
  return { ok: true, vectors, model };
}
