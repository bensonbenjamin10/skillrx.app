import { describe, expect, it, vi } from 'vitest';
import { AiService } from './ai.service';
import type { AiPort } from './port';
import { AiProbeService } from './probe.service';

describe('AiProbeService', () => {
  it('says not configured without a port', async () => {
    expect(await new AiProbeService(new AiService(null)).probe(0)).toMatchObject({ configured: false, ok: false, code: 'AI_NOT_CONFIGURED' });
  });
  it('makes one low-effort call with a short timeout and keeps the result for a minute', async () => {
    const port: AiPort & { generate: ReturnType<typeof vi.fn> } = {
      generate: vi.fn().mockResolvedValue({ ok: true, text: '{"ok":true}', model: 'gemini-x', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } }),
    };
    const p = new AiProbeService(new AiService(port));
    expect(await p.probe(1000)).toMatchObject({ configured: true, ok: true, code: null, model: 'gemini-x' });
    await p.probe(50_000);
    expect(port.generate).toHaveBeenCalledTimes(1);
    expect(port.generate.mock.calls[0]![0]).toMatchObject({ purpose: 'ops.probe', effort: 'low', timeoutMs: 10_000 });
    port.generate.mockResolvedValue({ ok: false, code: 'AI_REJECTED' });
    expect(await p.probe(62_000)).toMatchObject({ configured: true, ok: false, code: 'AI_REJECTED' });
  });
});
