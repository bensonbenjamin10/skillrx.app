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
  it('never sends the backup what was withheld for safety, nor anything a doctor asked', async () => {
    const backup = port(said('claude'));
    expect(await new AiWithBackup(port({ ok: false, code: 'AI_REFUSED' }), backup).generate(req('updates.write'))).toEqual({ ok: false, code: 'AI_REFUSED' });
    for (const purpose of ['ask.rx', 'ask.grounded', 'ask.demo', 'recall.check', 'plan.rx', 'nudge.line.reminder', 'ops.probe']) expect(await new AiWithBackup(port({ ok: false, code: 'AI_RATE_LIMITED' }), backup).generate(req(purpose))).toEqual({ ok: false, code: 'AI_RATE_LIMITED' });
    expect(await new AiWithBackup(null, backup).generate(req('ask.rx'))).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
    expect(backup.generate).not.toHaveBeenCalled();
  });
  it('embeds with the first model only', async () => {
    const [first, backup] = [port(said('gemini')), port(said('claude'))];
    await new AiWithBackup(first, backup).embed({ purpose: 'search.query', texts: ['x'], task: 'query' });
    expect(first.embed).toHaveBeenCalledOnce();
    expect(await new AiWithBackup(null, backup).embed({ purpose: 'search.query', texts: ['x'], task: 'query' })).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
    expect(backup.embed).not.toHaveBeenCalled();
  });
});
