import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AiService, jsonSchemaOf } from './ai.service';
import type { AiPort, AiReply } from './port';

const Schema = z.object({ answer: z.string(), n: z.number().int() });
const ask = { purpose: 'test', system: 'sys', prompt: 'p', schema: Schema };
const portOf = (reply: AiReply): AiPort & { generate: ReturnType<typeof vi.fn> } => ({ generate: vi.fn().mockResolvedValue(reply) });
const ok = (text: string): AiReply => ({ ok: true, text, model: 'm', usage: { inputTokens: 3, outputTokens: 4 } });

describe('AiService.structured', () => {
  it('answers AI_NOT_CONFIGURED with no port', async () => {
    const s = new AiService(null);
    expect(s.available).toBe(false);
    expect(await s.structured(ask)).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
  });
  it('sends the schema as JSON Schema with defaults and returns the checked value', async () => {
    const port = portOf(ok('{"answer":"yes","n":2}'));
    expect(await new AiService(port).structured(ask)).toEqual({ ok: true, value: { answer: 'yes', n: 2 }, usage: { inputTokens: 3, outputTokens: 4 } });
    const req = port.generate.mock.calls[0]![0];
    expect(req).toMatchObject({ purpose: 'test', system: 'sys', prompt: 'p', maxOutputTokens: 1024, temperature: 0.2 });
    expect(req.jsonSchema).toMatchObject({ type: 'object', required: ['answer', 'n'] });
    expect(req.jsonSchema).not.toHaveProperty('$schema');
  });
  it('is AI_BAD_OUTPUT for text that is not JSON or not the schema', async () => {
    expect(await new AiService(portOf(ok('yes'))).structured(ask)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await new AiService(portOf(ok('{"answer":"yes","n":2.5}'))).structured(ask)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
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
