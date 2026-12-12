import { describe, expect, it, vi } from 'vitest';
import { EmbeddingService, QUERY_CACHE_MS, QUERY_PAUSE_MS } from './embedding.service';
import type { AiPort, EmbedRequest } from './port';

const vec = (x: number) => Array.from({ length: 768 }, () => x);
const portOf = () => {
  const embed = vi.fn(async (r: EmbedRequest) => ({ ok: true as const, vectors: r.texts.map((_, i) => vec(i)), model: 'emb' }));
  const port: AiPort = { generate: vi.fn(), embed };
  return { port, embed };
};

describe('EmbeddingService', () => {
  it('answers not configured without a key', async () => {
    const s = new EmbeddingService(null);
    expect(await s.documents('p', ['a'])).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
    expect(await s.query('p', 'a')).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
  });
  it('splits passages into batches of 100 and keeps their order', async () => {
    const { port, embed } = portOf();
    const r = await new EmbeddingService(port).documents('search.index', Array.from({ length: 230 }, (_, i) => `t${i}`));
    expect(embed.mock.calls.map((c) => c[0].texts.length)).toEqual([100, 100, 30]);
    expect(embed.mock.calls.every((c) => c[0].task === 'document')).toBe(true);
    expect(r.ok && r.vectors.length).toBe(230);
    expect(r.ok && r.vectors[100]![0]).toBe(0);
  });
  it('fails the whole lot when one batch fails', async () => {
    const { port, embed } = portOf();
    embed.mockResolvedValueOnce({ ok: true, vectors: Array.from({ length: 100 }, () => vec(1)), model: 'emb' }).mockResolvedValueOnce({ ok: false, code: 'AI_RATE_LIMITED' } as never);
    expect(await new EmbeddingService(port).documents('p', Array.from({ length: 150 }, () => 'x'))).toEqual({ ok: false, code: 'AI_RATE_LIMITED' });
  });
  it('embeds a query as typed (case kept), short-timed, and reuses it for a minute', async () => {
    const { port, embed } = portOf();
    const s = new EmbeddingService(port);
    expect(await s.query('search.query', '  IgA  nephropathy ', 0)).toMatchObject({ ok: true, model: 'emb' });
    expect(embed.mock.calls[0]![0]).toMatchObject({ task: 'query', texts: ['IgA nephropathy'], timeoutMs: 2000 });
    await s.query('search.query', 'IgA nephropathy', QUERY_CACHE_MS - 1);
    expect(embed).toHaveBeenCalledTimes(1);
    // Different case is a different query: ALL (the leukaemia) is not "all".
    await s.query('search.query', 'iga nephropathy', 10);
    expect(embed).toHaveBeenCalledTimes(2);
    await s.query('search.query', 'IgA nephropathy', QUERY_CACHE_MS + 1);
    expect(embed).toHaveBeenCalledTimes(3);
  });
  it('shares one call between identical queries asked at the same moment', async () => {
    const { port, embed } = portOf();
    const s = new EmbeddingService(port);
    const [a, b] = await Promise.all([s.query('q', 'dka', 0), s.query('q', 'dka', 0)]);
    expect(a).toEqual(b);
    expect(embed).toHaveBeenCalledTimes(1);
  });
  it('does not pause for a refusal of one odd query', async () => {
    const { port, embed } = portOf();
    embed.mockResolvedValueOnce({ ok: false, code: 'AI_REJECTED' } as never);
    const s = new EmbeddingService(port);
    expect(await s.query('q', 'odd', 0)).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(await s.query('q', 'fine', 1)).toMatchObject({ ok: true });
  });
  it('pauses query embedding for 30 s after an outage, so search goes keyword-only without waiting', async () => {
    const { port, embed } = portOf();
    embed.mockResolvedValueOnce({ ok: false, code: 'AI_TIMEOUT' } as never);
    const s = new EmbeddingService(port);
    expect(await s.query('q', 'a', 1000)).toEqual({ ok: false, code: 'AI_TIMEOUT' });
    expect(await s.query('q', 'b', 1000 + QUERY_PAUSE_MS - 1)).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
    expect(embed).toHaveBeenCalledTimes(1);
    expect(await s.query('q', 'b', 1000 + QUERY_PAUSE_MS)).toMatchObject({ ok: true });
  });
  it('refuses a blank query without a call', async () => {
    const { port, embed } = portOf();
    expect(await new EmbeddingService(port).query('q', '   ')).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(embed).not.toHaveBeenCalled();
  });
});
