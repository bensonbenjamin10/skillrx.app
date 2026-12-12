import { describe, expect, it, vi } from 'vitest';
import { GeminiAdapter } from './gemini.adapter';

const vec = (x = 0.01) => Array.from({ length: 768 }, () => x);
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const adapter = (res: Response | Error, embedModel?: string) => {
  const f = vi.fn(async (_url: string, _init: RequestInit) => {
    if (res instanceof Error) throw res;
    return res;
  });
  return { f, a: new GeminiAdapter({ apiKey: 'secret-key', model: 'gemini-3.8-flash', embedModel: embedModel ?? 'gemini-embedding-001' }, f as unknown as typeof fetch) };
};

describe('GeminiAdapter.embed', () => {
  it('posts one task-typed, 768-size request per text to batchEmbedContents, key in a header', async () => {
    const { f, a } = adapter(reply(200, { embeddings: [{ values: vec(0.1) }, { values: vec(0.2) }] }));
    const r = await a.embed({ purpose: 'search.index', texts: ['a', 'b'], task: 'document' });
    expect(r).toEqual({ ok: true, vectors: [vec(0.1), vec(0.2)], model: 'gemini-embedding-001' });
    const [url, init] = f.mock.calls[0]!;
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents');
    expect(url).not.toContain('secret-key');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-key');
    expect(JSON.parse(init.body as string)).toEqual({
      requests: [
        { model: 'models/gemini-embedding-001', content: { parts: [{ text: 'a' }] }, taskType: 'RETRIEVAL_DOCUMENT', outputDimensionality: 768 },
        { model: 'models/gemini-embedding-001', content: { parts: [{ text: 'b' }] }, taskType: 'RETRIEVAL_DOCUMENT', outputDimensionality: 768 },
      ],
    });
  });
  it('embeds a query as RETRIEVAL_QUERY with the model the env names', async () => {
    const { f, a } = adapter(reply(200, { embeddings: [{ values: vec() }] }), 'gemini-embedding-002');
    expect(await a.embed({ purpose: 'search.query', texts: ['dka'], task: 'query' })).toMatchObject({ ok: true, model: 'gemini-embedding-002' });
    expect(JSON.parse(f.mock.calls[0]![1].body as string).requests[0].taskType).toBe('RETRIEVAL_QUERY');
  });
  it('refuses vectors of the wrong count, size or contents', async () => {
    expect(await adapter(reply(200, { embeddings: [{ values: vec() }] })).a.embed({ purpose: 't', texts: ['a', 'b'], task: 'document' })).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(reply(200, { embeddings: [{ values: [1, 2, 3] }] })).a.embed({ purpose: 't', texts: ['a'], task: 'document' })).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    // JSON has no NaN or Infinity; a non-number in the list is what a broken vector looks like on the wire.
    const notNumbers: unknown[] = vec();
    notNumbers[5] = 'x';
    notNumbers[6] = null;
    expect(await adapter(reply(200, { embeddings: [{ values: notNumbers }] })).a.embed({ purpose: 't', texts: ['a'], task: 'document' })).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(reply(200, {})).a.embed({ purpose: 't', texts: ['a'], task: 'document' })).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
  });
  it('maps vendor failures to typed codes and refuses an empty or oversized batch without a call', async () => {
    expect(await adapter(reply(429, {})).a.embed({ purpose: 't', texts: ['a'], task: 'query' })).toEqual({ ok: false, code: 'AI_RATE_LIMITED' });
    expect(await adapter(reply(503, {})).a.embed({ purpose: 't', texts: ['a'], task: 'query' })).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
    expect(await adapter(reply(400, { error: { status: 'INVALID_ARGUMENT' } })).a.embed({ purpose: 't', texts: ['a'], task: 'query' })).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(await adapter(Object.assign(new Error('t'), { name: 'TimeoutError' })).a.embed({ purpose: 't', texts: ['a'], task: 'query' })).toEqual({ ok: false, code: 'AI_TIMEOUT' });
    const { f, a } = adapter(reply(200, {}));
    expect(await a.embed({ purpose: 't', texts: [], task: 'query' })).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(await a.embed({ purpose: 't', texts: Array.from({ length: 101 }, () => 'x'), task: 'document' })).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(f).not.toHaveBeenCalled();
  });
});
