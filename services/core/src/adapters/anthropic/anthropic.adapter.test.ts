import { describe, expect, it, vi } from 'vitest';
import type { AiRequest } from '../../modules/ai';
import { AnthropicAdapter } from './anthropic.adapter';

const jsonSchema = { type: 'object', properties: { n: { type: 'integer', minimum: 0 } }, required: ['n'], additionalProperties: false };
const req: AiRequest = { purpose: 'updates.write', system: 'sys', prompt: 'q', jsonSchema, maxOutputTokens: 100 };
const sse = (events: Array<Record<string, unknown>>) => new Response(events.map((e) => `event: ${String(e.type)}\ndata: ${JSON.stringify(e)}\n\n`).join(''), { status: 200, headers: { 'content-type': 'text/event-stream' } });
const answer = (texts: string[], stop_reason = 'end_turn', more: Record<string, unknown> = {}) =>
  sse([
    { type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 } } },
    ...texts.flatMap((text, index) => [
      { type: 'content_block_start', index, content_block: { type: 'text', text: '' } },
      { type: 'content_block_delta', index, delta: { type: 'text_delta', text } },
      { type: 'content_block_stop', index },
    ]),
    { type: 'message_delta', delta: { stop_reason, stop_sequence: null, ...more }, usage: { output_tokens: 12, output_tokens_details: { thinking_tokens: 5 } } },
    { type: 'message_stop' },
  ]);
const refused = (status: number, type: string) => new Response(JSON.stringify({ type: 'error', error: { type, message: 'no' } }), { status, headers: { 'content-type': 'application/json', 'x-should-retry': 'false' } });
const adapter = (...replies: Array<() => Response | Promise<Response>>) => {
  let i = 0;
  const f = vi.fn((_url: unknown, _init?: RequestInit) => Promise.resolve(replies[Math.min(i++, replies.length - 1)]!()));
  const body = (n: number) => JSON.parse(f.mock.calls[n]![1]!.body as string) as Record<string, never> & { system: string; output_config: { effort: string; format?: { schema: { properties: { n: Record<string, unknown> } } } } };
  return { f, body, a: new AnthropicAdapter({ apiKey: 'k', model: 'claude-opus-5-6' }, f as unknown as typeof fetch) };
};

describe('AnthropicAdapter', () => {
  it('streams a reply held to the schema, and counts its thinking apart', async () => {
    const { f, body, a } = adapter(() => answer(['{"n":1}']));
    expect(await a.generate(req)).toEqual({ ok: true, text: '{"n":1}', model: 'claude-opus-5-6', usage: { inputTokens: 10, outputTokens: 7, thoughtTokens: 5 } });
    expect(new Headers(f.mock.calls[0]![1]!.headers).get('authorization')).toBe('Bearer k');
    expect(body(0)).toMatchObject({ model: 'claude-opus-5-6', max_tokens: 100, stream: true, system: 'sys', fallbacks: 'default', messages: [{ role: 'user', content: 'q' }], output_config: { effort: 'medium', format: { type: 'json_schema' } } });
    // The vendor refuses number limits in a schema.
    expect(body(0).output_config.format!.schema.properties.n).not.toHaveProperty('minimum');
  });
  it('puts a schema the vendor will not compile in the instruction, and remembers it', async () => {
    const { f, body, a } = adapter(() => refused(400, 'invalid_request_error'), () => answer(['```json\n{"n":1}\n```']), () => answer(['{"n":2}']));
    expect(await a.generate(req)).toMatchObject({ ok: true, text: '{"n":1}' });
    expect(body(1).output_config).toEqual({ effort: 'medium' });
    expect(body(1).system).toContain(JSON.stringify(jsonSchema));
    expect(await a.generate({ ...req, effort: 'low' })).toMatchObject({ ok: true, text: '{"n":2}' });
    expect(f).toHaveBeenCalledTimes(3);
    expect(body(2).output_config).toEqual({ effort: 'low' });
  });
  it('keeps the words of both models when a second goes on from the first', async () => {
    expect(await adapter(() => answer(['{"n":', '1}'])).a.generate(req)).toMatchObject({ ok: true, text: '{"n":1}' });
  });
  it('gives each failure our code', async () => {
    const codes: Array<[number, string, string]> = [[400, 'invalid_request_error', 'AI_REJECTED'], [401, 'authentication_error', 'AI_REJECTED'], [402, 'billing_error', 'AI_REJECTED'], [404, 'not_found_error', 'AI_REJECTED'], [413, 'request_too_large', 'AI_BAD_OUTPUT'], [429, 'rate_limit_error', 'AI_RATE_LIMITED'], [529, 'overloaded_error', 'AI_UNAVAILABLE']];
    for (const [status, type, code] of codes) expect(await adapter(() => refused(status, type)).a.generate(req)).toEqual({ ok: false, code });
    expect(await adapter(() => answer(['{"n":'], 'max_tokens')).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(() => answer([], 'schema_enforcement_failed')).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(() => answer([], 'refusal', { stop_details: { type: 'refusal', category: 'bio', explanation: null } })).a.generate(req)).toEqual({ ok: false, code: 'AI_REFUSED' });
    const cut = () => sse([{ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }]);
    expect(await adapter(cut).a.generate(req)).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
    const begun = () => sse([{ type: 'error', error: { type: 'overloaded_error', message: 'busy' } }]);
    expect(await adapter(begun).a.generate(req)).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
  });
  it('gives up at its time as AI_TIMEOUT, and has no embeddings', async () => {
    const hang = vi.fn((_u: unknown, init?: RequestInit) => new Promise<Response>((_r, no) => init?.signal?.addEventListener('abort', () => no(new DOMException('x', 'AbortError')))));
    const a = new AnthropicAdapter({ apiKey: 'k', model: 'claude-opus-5-6' }, hang as unknown as typeof fetch);
    expect(await a.generate({ ...req, timeoutMs: 50 })).toEqual({ ok: false, code: 'AI_TIMEOUT' });
    expect(await a.embed()).toEqual({ ok: false, code: 'AI_NOT_CONFIGURED' });
  });
});
