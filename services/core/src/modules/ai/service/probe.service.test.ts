import { describe, expect, it, vi } from 'vitest';
import { AiService } from './ai.service';
import { EmbeddingService } from './embedding.service';
import type { AiPort, AiReply, EmbedReply, EmbedRequest } from './port';
import { AiProbeService } from './probe.service';

/** A document and a query of the same words embed differently when the task type is honoured. */
const embedOk = () => vi.fn(async (r: EmbedRequest): Promise<EmbedReply> => ({ ok: true, vectors: [Array.from({ length: 768 }, () => (r.task === 'query' ? 0.2 : 0.1))], model: 'gemini-embedding-001' }));
const probeOf = (port: AiPort | null) => new AiProbeService(new AiService(port), new EmbeddingService(port));

describe('AiProbeService', () => {
  it('says not configured without a port', async () => {
    expect(await probeOf(null).probe(0)).toMatchObject({ configured: false, ok: false, code: 'AI_NOT_CONFIGURED' });
  });
  it('makes one low-effort call with a short timeout and keeps the result for a minute', async () => {
    const port: AiPort & { generate: ReturnType<typeof vi.fn>; embed: ReturnType<typeof vi.fn> } = {
      embed: embedOk(),
      generate: vi.fn().mockResolvedValue({ ok: true, text: '{"ok":true}', model: 'gemini-x', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } }),
    };
    const p = probeOf(port);
    expect(await p.probe(1000)).toMatchObject({ configured: true, ok: true, code: null, model: 'gemini-x', embed: { ok: true, model: 'gemini-embedding-001', code: null } });
    expect(port.embed.mock.calls[0]![0]).toMatchObject({ purpose: 'ops.probe', task: 'document', texts: ['Health check.'] });
    await p.probe(50_000);
    expect(port.generate).toHaveBeenCalledTimes(1);
    expect(port.generate.mock.calls[0]![0]).toMatchObject({ purpose: 'ops.probe', effort: 'low', timeoutMs: 10_000 });
    port.generate.mockResolvedValue({ ok: false, code: 'AI_REJECTED' });
    port.embed.mockResolvedValue({ ok: false, code: 'AI_RATE_LIMITED' });
    expect(await p.probe(62_000)).toMatchObject({ configured: true, ok: false, code: 'AI_REJECTED', embed: { ok: false, code: 'AI_RATE_LIMITED', model: null } });
    // A failure is kept only 10 s.
    await p.probe(70_000);
    expect(port.generate).toHaveBeenCalledTimes(2);
    await p.probe(73_000);
    expect(port.generate).toHaveBeenCalledTimes(3);
  });
  it('probes once at boot when keyed, and not at all without a key', async () => {
    const port: AiPort & { generate: ReturnType<typeof vi.fn>; embed: ReturnType<typeof vi.fn> } = {
      embed: embedOk(),
      generate: vi.fn().mockResolvedValue({ ok: true, text: '{"ok":true}', model: 'm', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } }),
    };
    const out = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    probeOf(port).onApplicationBootstrap();
    await vi.waitFor(() => expect(out.mock.calls.map((c) => String(c[0])).join('')).toContain('AI_PROBE_OK'));
    const line = JSON.parse(out.mock.calls.map((c) => String(c[0])).find((l) => l.includes('AI_PROBE_OK'))!);
    out.mockRestore();
    expect(port.generate).toHaveBeenCalledTimes(1);
    expect(line.traceId).not.toBe('untraced');
    const none = new AiService(null);
    const spy = vi.spyOn(none, 'structured');
    new AiProbeService(none, new EmbeddingService(null)).onApplicationBootstrap();
    expect(spy).not.toHaveBeenCalled();
  });
  it('shares one call between probes that arrive while it runs', async () => {
    let release: (v: AiReply) => void = () => {};
    const port: AiPort & { generate: ReturnType<typeof vi.fn> } = { embed: embedOk(), generate: vi.fn(() => new Promise<AiReply>((r) => (release = r))) };
    const p = probeOf(port);
    const a = p.probe(0);
    const b = p.probe(1);
    release({ ok: true, text: '{"ok":true}', model: 'm', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } });
    expect(await a).toEqual(await b);
    expect(port.generate).toHaveBeenCalledTimes(1);
  });
  it('keeps a result only 10 s when the search model failed, though Rx answered', async () => {
    const port: AiPort & { generate: ReturnType<typeof vi.fn>; embed: ReturnType<typeof vi.fn> } = {
      embed: vi.fn().mockResolvedValue({ ok: false, code: 'AI_TIMEOUT' }),
      generate: vi.fn().mockResolvedValue({ ok: true, text: '{"ok":true}', model: 'm', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } }),
    };
    const p = probeOf(port);
    expect(await p.probe(0)).toMatchObject({ ok: true, embed: { ok: false, code: 'AI_TIMEOUT' } });
    expect(port.embed.mock.calls[0]![0]).toMatchObject({ timeoutMs: 10_000 });
    await p.probe(10_001);
    expect(port.generate).toHaveBeenCalledTimes(2);
  });
  it('fails the search model when a query and a passage of the same words embed identically (task type ignored)', async () => {
    const port: AiPort = {
      embed: vi.fn().mockResolvedValue({ ok: true, vectors: [Array.from({ length: 768 }, () => 0.1)], model: 'e' }),
      generate: vi.fn().mockResolvedValue({ ok: true, text: '{"ok":true}', model: 'm', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } }),
    };
    expect(await probeOf(port).probe(0)).toMatchObject({ ok: true, embed: { ok: false, code: 'AI_EMBED_TASK_IGNORED' } });
  });
});
