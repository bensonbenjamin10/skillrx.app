import { describe, expect, it, vi } from 'vitest';
import type { AiPort, AiReply, AiRequest } from '../modules/ai';
import { AiWithBackup } from './ai.with-backup';

const req = (purpose: string): AiRequest => ({ purpose, system: 's', prompt: 'p', jsonSchema: {}, maxOutputTokens: 10 });
const said = (model: string): AiReply => ({ ok: true, text: '{}', model, usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } });
const port = (reply: AiReply) => ({ generate: vi.fn(async () => reply), embed: vi.fn(async () => ({ ok: true as const, vectors: [[1]], model: 'e' })) }) satisfies AiPort;

describe('AiWithBackup', () => {
  it('asks the first model, and leaves the backup alone when it answers', async () => {
    const [first, backup] = [port(said('gemini')), port(said('claude'))];
    expect(await new AiWithBackup(first, backup).generate(req('updates.write'))).toMatchObject({ model: 'gemini' });
    expect(backup.generate).not.toHaveBeenCalled();
  });
  it('asks the backup for an update when the first is out of quota, down, slow, refused or absent', async () => {
    for (const code of ['AI_RATE_LIMITED', 'AI_UNAVAILABLE', 'AI_TIMEOUT', 'AI_REJECTED', 'AI_BAD_OUTPUT'] as const) expect(await new AiWithBackup(port({ ok: false, code }), port(said('claude'))).generate(req('updates.check'))).toMatchObject({ model: 'claude' });
    expect(await new AiWithBackup(null, port(said('claude'))).generate(req('updates.draw'))).toMatchObject({ model: 'claude' });
  });
  it('lets the first answer stand when the backup itself is out: a paper that failed must not be tried for ever', async () => {
    for (const code of ['AI_REJECTED', 'AI_RATE_LIMITED', 'AI_UNAVAILABLE', 'AI_NOT_CONFIGURED'] as const) expect(await new AiWithBackup(port({ ok: false, code: 'AI_BAD_OUTPUT' }), port({ ok: false, code })).generate(req('updates.write'))).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await new AiWithBackup(port({ ok: false, code: 'AI_RATE_LIMITED' }), port({ ok: false, code: 'AI_BAD_OUTPUT' })).generate(req('updates.write'))).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
  });
  it('never asks the backup for what was withheld for safety', async () => {
    const backup = port(said('claude'));
    expect(await new AiWithBackup(port({ ok: false, code: 'AI_REFUSED' }), backup).generate(req('ask.rx'))).toEqual({ ok: false, code: 'AI_REFUSED' });
    expect(backup.generate).not.toHaveBeenCalled();
  });
  it('gives the backup only the time a waiting doctor has left, and an update the whole of it again', async () => {
    const slow = (ms: number): AiPort => ({ ...port(said('x')), generate: () => new Promise((r) => setTimeout(() => r({ ok: false, code: 'AI_UNAVAILABLE' }), ms)) });
    const backup = port(said('claude'));
    expect(await new AiWithBackup(slow(60), backup).generate({ ...req('ask.rx'), timeoutMs: 8_000 })).toMatchObject({ model: 'claude' });
    const left = (backup.generate.mock.calls as unknown as [AiRequest][])[0]![0].timeoutMs!;
    expect(left).toBeGreaterThan(7_000);
    expect(left).toBeLessThanOrEqual(7_950);
    // Too little left to answer in: the first model's failure stands at once.
    expect(await new AiWithBackup(slow(60), backup).generate({ ...req('ask.rx'), timeoutMs: 2_050 })).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
    expect(backup.generate).toHaveBeenCalledOnce();
    await new AiWithBackup(slow(60), backup).generate({ ...req('updates.write'), timeoutMs: 2_050 });
    expect(backup.generate).toHaveBeenLastCalledWith(expect.objectContaining({ timeoutMs: 2_050 }));
  });
  it('embeds with the first model only', async () => {
    const [first, backup] = [port(said('gemini')), port(said('claude'))];
    await new AiWithBackup(first, backup).embed({ purpose: 'search.query', texts: ['x'], task: 'query' });
    expect(first.embed).toHaveBeenCalledOnce();
    expect(await new AiWithBackup(null, backup).embed({ purpose: 'search.query', texts: ['x'], task: 'query' })).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
    expect(backup.embed).not.toHaveBeenCalled();
  });
});
