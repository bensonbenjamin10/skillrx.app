import { describe, expect, it, vi } from 'vitest';
import type { AiRequest } from '../../modules/ai';
import { GeminiAdapter } from './gemini.adapter';

const req: AiRequest = { purpose: 't', system: 'sys', prompt: 'q', jsonSchema: { type: 'object' }, maxOutputTokens: 100, temperature: 0.1 };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const adapter = (res: Response | Error) => {
  const f = vi.fn(async () => {
    if (res instanceof Error) throw res;
    return res;
  });
  return { f, a: new GeminiAdapter({ apiKey: 'k', model: 'gemini-3.8-flash', embedModel: 'gemini-embedding-001' }, f as unknown as typeof fetch) };
};
const answer = (parts: unknown[], finishReason = 'STOP') => ({
  candidates: [{ finishReason, content: { parts } }],
  usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5, thoughtsTokenCount: 7 },
  modelVersion: 'gemini-3.8-flash-001',
});

describe('GeminiAdapter', () => {
  it('posts the instruction, prompt and JSON schema with the key in a header', async () => {
    const { f, a } = adapter(reply(200, answer([{ text: '{"a":1}' }])));
    expect(await a.generate(req)).toEqual({ ok: true, text: '{"a":1}', model: 'gemini-3.8-flash-001', usage: { inputTokens: 10, outputTokens: 5, thoughtTokens: 7 } });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent');
    expect(init.headers).toMatchObject({ 'x-goog-api-key': 'k' });
    expect(url).not.toContain('k=');
    expect(JSON.parse(init.body as string)).toEqual({
      systemInstruction: { parts: [{ text: 'sys' }] },
      contents: [{ role: 'user', parts: [{ text: 'q' }] }],
      generationConfig: { responseMimeType: 'application/json', responseJsonSchema: { type: 'object' }, maxOutputTokens: 100, temperature: 0.1 },
    });
  });
  it('sends low effort as thinkingLevel and times out as AI_TIMEOUT', async () => {
    const { f, a } = adapter(reply(200, answer([{ text: '{}' }])));
    await a.generate({ ...req, effort: 'low', timeoutMs: 3000 });
    expect(JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'low' });
    const g25 = adapter(reply(200, answer([{ text: '{}' }])));
    await new GeminiAdapter({ apiKey: 'k', model: 'gemini-2.5-flash', embedModel: 'e' }, g25.f as unknown as typeof fetch).generate({ ...req, effort: 'low' });
    expect(JSON.parse((g25.f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).generationConfig.thinkingConfig).toEqual({ thinkingBudget: 512 });
    const timeout = Object.assign(new Error('timed out'), { name: 'TimeoutError' });
    expect(await adapter(timeout).a.generate(req)).toEqual({ ok: false, code: 'AI_TIMEOUT' });
  });
  it('asks the careful model only for a careful call, and the usual one where that is not open to us', async () => {
    const asked: string[] = [];
    const run = async (status: number, careful?: boolean, carefulModel = 'gemini-4-neon') => {
      asked.length = 0;
      const f = (async (url: string) => {
        asked.push(/models\/([^:]+):/.exec(url)![1]!);
        return asked.at(-1) === 'gemini-4-neon' && status !== 200 ? reply(status, {}) : reply(200, answer([{ text: '{}' }]));
      }) as unknown as typeof fetch;
      const res = await new GeminiAdapter({ apiKey: 'k', model: 'gemini-3.8-flash', carefulModel, embedModel: 'e' }, f).generate({ ...req, ...(careful ? { careful } : {}) });
      return [res.ok, ...asked];
    };
    expect(await run(200)).toEqual([true, 'gemini-3.8-flash']);
    expect(await run(200, true)).toEqual([true, 'gemini-4-neon']);
    expect(await run(429, true)).toEqual([true, 'gemini-4-neon', 'gemini-3.8-flash']);
    expect(await run(404, true)).toEqual([true, 'gemini-4-neon', 'gemini-3.8-flash']);
    expect(await run(503, true)).toEqual([true, 'gemini-4-neon', 'gemini-3.8-flash']);
    expect(await run(200, true, 'gemini-3.8-flash')).toEqual([true, 'gemini-3.8-flash']);
    // Cut off by its own thinking: the usual one is asked. Withheld: nobody is asked again.
    for (const [finish, calls] of [['MAX_TOKENS', 2], ['SAFETY', 1]] as const) {
      const f = vi.fn(async () => reply(200, answer([{ text: '{}' }], f.mock.calls.length === 1 ? finish : 'STOP')));
      await new GeminiAdapter({ apiKey: 'k', model: 'gemini-3.8-flash', carefulModel: 'gemini-4-neon', embedModel: 'e' }, f as unknown as typeof fetch).generate({ ...req, careful: true });
      expect(f).toHaveBeenCalledTimes(calls);
    }
  });
  it('times out for real on a fetch that never answers', async () => {
    const never = ((_u: string, init: RequestInit) =>
      new Promise((_r, reject) => init.signal?.addEventListener('abort', () => reject(init.signal?.reason)))) as unknown as typeof fetch;
    expect(await new GeminiAdapter({ apiKey: 'k', model: 'm', embedModel: 'e' }, never).generate({ ...req, timeoutMs: 5 })).toEqual({ ok: false, code: 'AI_TIMEOUT' });
  });
  it('drops thought parts and joins the rest', async () => {
    const { a } = adapter(reply(200, answer([{ text: 'thinking', thought: true }, { text: '{"a":' }, { text: '1}' }])));
    expect(await a.generate(req)).toMatchObject({ ok: true, text: '{"a":1}' });
  });
  it('maps HTTP failures', async () => {
    expect(await adapter(reply(429, { error: { status: 'RESOURCE_EXHAUSTED' } })).a.generate(req)).toEqual({ ok: false, code: 'AI_RATE_LIMITED' });
    expect(await adapter(reply(503, { error: { status: 'UNAVAILABLE' } })).a.generate(req)).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
    expect(await adapter(reply(400, { error: { status: 'INVALID_ARGUMENT' } })).a.generate(req)).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(await adapter(reply(403, {})).a.generate(req)).toEqual({ ok: false, code: 'AI_REJECTED' });
    expect(await adapter(new Error('timeout')).a.generate(req)).toEqual({ ok: false, code: 'AI_UNAVAILABLE' });
  });
  it('is AI_REFUSED for a blocked prompt or a withheld reply', async () => {
    expect(await adapter(reply(200, { promptFeedback: { blockReason: 'SAFETY' } })).a.generate(req)).toEqual({ ok: false, code: 'AI_REFUSED' });
    expect(await adapter(reply(200, answer([], 'RECITATION'))).a.generate(req)).toEqual({ ok: false, code: 'AI_REFUSED' });
  });
  it('omits temperature when unset and treats OTHER as withheld', async () => {
    const { f, a } = adapter(reply(200, answer([{ text: '{}' }])));
    const { temperature: _t, ...noTemp } = req;
    await a.generate(noTemp);
    expect(JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).generationConfig).not.toHaveProperty('temperature');
    expect(await adapter(reply(200, answer([{ text: '{}' }], 'OTHER'))).a.generate(req)).toEqual({ ok: false, code: 'AI_REFUSED' });
    expect(await adapter(reply(200, answer([{ text: '{}' }], 'SOMETHING_NEW'))).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
  });
  it('is AI_BAD_OUTPUT for a cut-off, empty or unreadable reply', async () => {
    expect(await adapter(reply(200, answer([{ text: '{"a":' }], 'MAX_TOKENS'))).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(reply(200, answer([{ text: 'x', thought: true }]))).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(reply(200, { candidates: [] })).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
    expect(await adapter(new Response('not json', { status: 200 })).a.generate(req)).toEqual({ ok: false, code: 'AI_BAD_OUTPUT' });
  });
});
