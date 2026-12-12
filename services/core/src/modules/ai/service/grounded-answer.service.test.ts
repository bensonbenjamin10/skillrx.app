import { describe, expect, it, vi } from 'vitest';
import { QUESTION_MAX_CHARS } from '../domain/grounding';
import { AiService } from './ai.service';
import { GroundedAnswerService } from './grounded-answer.service';
import type { AiPort, AiReply } from './port';

const passages = [{ blockId: 'b1', text: 'Three sets of blood cultures before antibiotics.', page: '1043' }];
const svc = (reply: AiReply) => {
  const port: AiPort & { generate: ReturnType<typeof vi.fn> } = { embed: vi.fn(), generate: vi.fn().mockResolvedValue(reply) };
  return { port, s: new GroundedAnswerService(new AiService(port)) };
};
const ok = (value: unknown): AiReply => ({ ok: true, text: JSON.stringify(value), model: 'm', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } });

describe('GroundedAnswerService', () => {
  it('answers from the passages with their citations', async () => {
    const { port, s } = svc(ok({ answerable: true, answer: 'Three sets, before antibiotics.', citations: ['b1'] }));
    expect(await s.answer('How many cultures?', passages)).toEqual({ kind: 'answer', text: 'Three sets, before antibiotics.', citations: [{ blockId: 'b1', page: '1043' }], omitted: 0 });
    const req = port.generate.mock.calls[0]![0];
    expect(req.purpose).toBe('ask.grounded');
    expect(req.prompt).toContain('<passage id="b1" page="1043">');
    expect(req).not.toHaveProperty('temperature');
  });
  it('says not in this note when the model cites nothing it was given', async () => {
    const { s } = svc(ok({ answerable: true, answer: 'Two sets.', citations: ['other'] }));
    expect(await s.answer('How many cultures?', passages)).toEqual({ kind: 'notInNote', omitted: 0 });
  });
  it('counts passages left out past the budget', async () => {
    const { s } = svc(ok({ answerable: false, answer: '', citations: [] }));
    const long = [...passages, { blockId: 'b2', text: 'x'.repeat(60_000) }, { blockId: 'b3', text: ' ' }];
    expect(await s.answer('Why?', long)).toEqual({ kind: 'notInNote', omitted: 2 });
  });
  it('refuses a blank or long question and no passages without calling the model', async () => {
    const { port, s } = svc(ok({}));
    expect(await s.answer('  ', passages)).toEqual({ kind: 'failed', code: 'AI_QUESTION_INVALID' });
    expect(await s.answer('x'.repeat(QUESTION_MAX_CHARS + 1), passages)).toEqual({ kind: 'failed', code: 'AI_QUESTION_INVALID' });
    expect(await s.answer('Why?', [{ blockId: 'b', text: ' ' }])).toEqual({ kind: 'failed', code: 'AI_NO_PASSAGES' });
    expect(port.generate).not.toHaveBeenCalled();
  });
  it('fails with the model failure code', async () => {
    const { s } = svc({ ok: false, code: 'AI_UNAVAILABLE' });
    expect(await s.answer('Why?', passages)).toEqual({ kind: 'failed', code: 'AI_UNAVAILABLE' });
  });
});
