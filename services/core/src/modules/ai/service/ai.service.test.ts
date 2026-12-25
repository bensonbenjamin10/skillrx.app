import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AiService, jsonSchemaOf } from './ai.service';
import type { AiPort, AiReply } from './port';

const Schema = z.object({ answer: z.string(), n: z.number().int() });
const ask = { purpose: 'test', system: 'sys', prompt: 'p', schema: Schema };
const portOf = (reply: AiReply): AiPort & { generate: ReturnType<typeof vi.fn> } => ({ embed: vi.fn(), generate: vi.fn().mockResolvedValue(reply) });
const ok = (text: string): AiReply => ({ ok: true, text, model: 'm', usage: { inputTokens: 3, outputTokens: 4, thoughtTokens: 0 } });

describe('AiService.structured', () => {
  it('answers AI_NOT_CONFIGURED with no port', async () => {
    const s = new AiService(null);
    expect(s.available).toBe(false);
    expect(await s.structured(ask)).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
  });
  it('sends the schema as JSON Schema with defaults and returns the checked value', async () => {
    const port = portOf(ok('{"answer":"yes","n":2}'));
    expect(await new AiService(port).structured(ask)).toMatchObject({ ok: true, value: { answer: 'yes', n: 2 }, usage: { inputTokens: 3, outputTokens: 4, thoughtTokens: 0 }, model: 'm' });
    const req = port.generate.mock.calls[0]![0];
    expect(req).toMatchObject({ purpose: 'test', system: 'sys', prompt: 'p', maxOutputTokens: 4096 });
    expect(req).not.toHaveProperty('temperature');
    expect(req.jsonSchema).toMatchObject({ type: 'object', required: ['answer', 'n'] });
    expect(req.jsonSchema).not.toHaveProperty('$schema');
  });
  it('is AI_BAD_OUTPUT for text that is not JSON or not the schema', async () => {
    expect(await new AiService(portOf(ok('yes'))).structured(ask)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await new AiService(portOf(ok('{"answer":"yes","n":2.5}'))).structured(ask)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
  });
  it('never logs the prompt or the reply', async () => {
    const out = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    const err = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    await new AiService(portOf(ok('{"answer":"SECRET-REPLY","n":1}'))).structured({ ...ask, prompt: 'SECRET-PROMPT' });
    await new AiService(portOf(ok('SECRET-REPLY'))).structured({ ...ask, prompt: 'SECRET-PROMPT' });
    const written = [...out.mock.calls, ...err.mock.calls].map((c) => String(c[0])).join('');
    out.mockRestore();
    err.mockRestore();
    expect(written).toContain('AI_CALL');
    expect(written).not.toMatch(/SECRET-(PROMPT|REPLY)/);
  });
  it('is AI_REJECTED, without calling the model, for a schema JSON Schema cannot express', async () => {
    const port = portOf(ok('{}'));
    const bad = z.string().transform((s) => s.length);
    expect(await new AiService(port).structured({ ...ask, schema: bad })).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(port.generate).not.toHaveBeenCalled();
  });
  it('hands on that a call is to be made with care', async () => {
    const port = portOf(ok('{"answer":"yes","n":2}'));
    await new AiService(port).structured({ ...ask, careful: true });
    await new AiService(port).structured(ask);
    expect(port.generate.mock.calls.map(([r]) => (r as { careful?: boolean }).careful)).toEqual([true, undefined]);
  });
  it('passes the port failure through', async () => {
    expect(await new AiService(portOf({ ok: false, code: 'AI_RATE_LIMITED' })).structured(ask)).toEqual({ ok: false, code: 'AI_RATE_LIMITED' });
  });
});

describe('jsonSchemaOf', () => {
  it('keeps descriptions and drops $schema', () => {
    const s = jsonSchemaOf(z.object({ a: z.boolean().describe('why') }));
    expect(s).toMatchObject({ type: 'object', properties: { a: { type: 'boolean', description: 'why' } } });
    expect(s).not.toHaveProperty('$schema');
  });
});
