import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { joinMp3, readMp3 } from '../../modules/content/domain/mp3';
import { chunkSentences } from '../../modules/content/domain/listen-recordings';
import { billedChars, escapeSsml, failureOf, GOOGLE_TTS_URL, GoogleTtsVoice, ssmlOf } from './google-tts.adapter';

/**
 * Two answers shaped like Google's (fixtures/): base64 MPEG-2 Layer III frames at 24 kHz with an Info frame first, as
 * the voice returns them, and the mark times; the first mark has no `timeSeconds` (JSON leaves the zero out).
 */
const fixture = (n: 1 | 2) => readFileSync(new URL(`./fixtures/synthesize-chunk-${n}.json`, import.meta.url), 'utf8');
const cfg = { apiKey: 'test-key', voice: 'en-IN-Neural2-A', speakingRate: 1 };
const said = (spoken: string[]) => spoken.map((s, i) => ({ id: `b${i}:1`, spoken: s }));

function fake(answers: Array<() => Response>) {
  const seen: Array<{ url: string; init: RequestInit; body: Record<string, unknown> }> = [];
  const f = (async (u: string, init: RequestInit) => {
    seen.push({ url: String(u), init, body: JSON.parse(String(init.body)) });
    return answers[seen.length - 1]!();
  }) as unknown as typeof fetch;
  return { f, seen };
}
const ok = (body: string) => () => new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
const err = (status: number, error: Record<string, unknown>) => () => new Response(JSON.stringify({ error }), { status, headers: { 'content-type': 'application/json' } });

describe('GoogleTtsVoice: the request', () => {
  it('posts SSML with a mark per sentence and an end mark, MP3 at 24 kHz with mark timing, the key in a header', async () => {
    const { f, seen } = fake([ok(fixture(1))]);
    await new GoogleTtsVoice(cfg, f).synthesize({ voiceRef: null, sentences: said(['Fever is common.', 'Rex says check.']) });
    expect(seen[0]!.url).toBe(GOOGLE_TTS_URL);
    expect(GOOGLE_TTS_URL).toBe('https://texttospeech.googleapis.com/v1beta1/text:synthesize');
    expect(seen[0]!.init.method).toBe('POST');
    const headers = seen[0]!.init.headers as Record<string, string>;
    expect(headers['x-goog-api-key']).toBe('test-key');
    expect(seen[0]!.url).not.toContain('test-key');
    expect(seen[0]!.body).toEqual({
      input: { ssml: '<speak><mark name="s0"/>Fever is common. <mark name="s1"/>Rex says check. <mark name="end"/></speak>' },
      voice: { languageCode: 'en-IN', name: 'en-IN-Neural2-A' },
      audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000, speakingRate: 1 },
      enableTimePointing: ['SSML_MARK'],
    });
  });

  it('escapes &, <, > and quotes, so note text never breaks the markup or adds a mark', () => {
    expect(escapeSsml(`AT&T <b> "x" it's`)).toBe('AT&amp;T &lt;b&gt; &quot;x&quot; it&apos;s');
    const ssml = ssmlOf([{ spoken: 'Na<sup>+</sup> & K' }, { spoken: '<mark name="evil"/>"Quoted"' }]);
    expect(ssml).toBe('<speak><mark name="s0"/>Na&lt;sup&gt;+&lt;/sup&gt; &amp; K <mark name="s1"/>&lt;mark name=&quot;evil&quot;/&gt;&quot;Quoted&quot; <mark name="end"/></speak>');
    expect(ssml.match(/<mark /g)).toHaveLength(3);
  });

  it('drops characters XML forbids (PDF control codes, lone surrogates), keeping tab, newline and real astral characters (PR 190 L1)', () => {
    expect(escapeSsml('Na\u0002+ \u001Fand\u0000 K\u000B\u000C\uFFFE\uFFFF')).toBe('Na+ and K');
    expect(escapeSsml('a\uD800b\uDC00c')).toBe('abc');
    expect(escapeSsml('tab\there\nline \u{1F9EA} & é')).toBe('tab\there\nline \u{1F9EA} &amp; é');
    const v = new GoogleTtsVoice(cfg);
    expect(v.inputBytes('a\u0002b')).toBe(v.inputBytes('ab'));
  });

  it('bills every character but the marks (Google counts SSML tags, not <mark>)', async () => {
    const ssml = ssmlOf([{ spoken: 'A & B.' }]);
    expect(billedChars(ssml)).toBe('<speak>A &amp; B. </speak>'.length);
    const { f } = fake([ok(fixture(1))]);
    const out = await new GoogleTtsVoice(cfg, f).synthesize({ voiceRef: null, sentences: said(['Fever is common.', 'Rex says check.']) });
    expect(out.charsBilled).toBe('<speak>Fever is common. Rex says check. </speak>'.length);
  });

  it('the voice key is pinned to vendor, voice, pace and format', () => {
    expect(new GoogleTtsVoice(cfg).key()).toBe('google:en-IN-Neural2-A:1.00:mp3-24000');
    expect(new GoogleTtsVoice({ ...cfg, speakingRate: 0.9 }).key()).toBe('google:en-IN-Neural2-A:0.90:mp3-24000');
  });
});

describe('GoogleTtsVoice: the answer', () => {
  it('decodes the audio and turns marks into sentence times (a missing timeSeconds is 0; the end mark closes the last)', async () => {
    const { f } = fake([ok(fixture(1))]);
    const out = await new GoogleTtsVoice(cfg, f).synthesize({ voiceRef: null, sentences: said(['One.', 'Two.']) });
    expect(out.marks).toEqual([
      { id: 'b0:1', startMs: 0, endMs: 1248 },
      { id: 'b1:1', startMs: 1248, endMs: 2352 },
    ]);
    // 100 audio frames of 576 samples at 24 kHz, the Info frame not counted.
    expect(readMp3(out.mp3).durationMs).toBe(2400);
  });

  it('H1 on the fixtures: two chunks join to the sum of their lengths, and chunk 2 marks land after chunk 1 ends', async () => {
    const { f } = fake([ok(fixture(1)), ok(fixture(2))]);
    const v = new GoogleTtsVoice(cfg, f);
    const a = await v.synthesize({ voiceRef: null, sentences: said(['One.', 'Two.']) });
    const b = await v.synthesize({ voiceRef: null, sentences: said(['Three.', 'Four.']) });
    const joined = joinMp3([a.mp3, b.mp3]);
    const [la, lb] = [readMp3(a.mp3).durationMs, readMp3(b.mp3).durationMs];
    expect(Math.abs(joined.durationMs - (la + lb))).toBeLessThanOrEqual(24);
    expect(joined.startsMs).toEqual([0, la]);
    expect(joined.startsMs[1]! + b.marks[0]!.startMs).toBeGreaterThanOrEqual(a.marks.at(-1)!.endMs);
    expect(joined.startsMs[1]! + b.marks.at(-1)!.endMs).toBeLessThanOrEqual(joined.durationMs);
  });

  it('an answer without audio, or missing a mark, is UNAVAILABLE (worth another try)', async () => {
    const noAudio = fake([ok(JSON.stringify({ timepoints: [] }))]);
    await expect(new GoogleTtsVoice(cfg, noAudio.f).synthesize({ voiceRef: null, sentences: said(['One.']) })).rejects.toMatchObject({ code: 'VOICE_UNAVAILABLE' });
    const lost = JSON.parse(fixture(1));
    lost.timepoints = lost.timepoints.filter((t: { markName: string }) => t.markName !== 'end');
    const noEnd = fake([ok(JSON.stringify(lost))]);
    await expect(new GoogleTtsVoice(cfg, noEnd.f).synthesize({ voiceRef: null, sentences: said(['One.', 'Two.']) })).rejects.toMatchObject({ code: 'VOICE_UNAVAILABLE' });
  });

  it('a 200 that lost its first or an interior mark is UNAVAILABLE and carries what it billed, for the spend record (PR 190 M1)', async () => {
    const billed = '<speak>One. Two. Three. </speak>'.length;
    for (const drop of ['s0', 's1']) {
      const answer = { ...JSON.parse(fixture(1)), timepoints: [{ markName: 's0' }, { markName: 's1', timeSeconds: 1 }, { markName: 's2', timeSeconds: 2 }, { markName: 'end', timeSeconds: 2.3 }].filter((t) => t.markName !== drop) };
      const { f } = fake([ok(JSON.stringify(answer))]);
      await expect(new GoogleTtsVoice(cfg, f).synthesize({ voiceRef: null, sentences: said(['One.', 'Two.', 'Three.']) })).rejects.toMatchObject({ code: 'VOICE_UNAVAILABLE', detail: { charsBilled: billed, status: 200 } });
    }
  });

  it('only the first mark may leave out its time; a later mark without timeSeconds is a missing mark, not 0 (PR 190 L5)', async () => {
    const answer = { ...JSON.parse(fixture(1)), timepoints: [{ markName: 's0' }, { markName: 's1' }, { markName: 'end', timeSeconds: 2.352 }] };
    const { f } = fake([ok(JSON.stringify(answer))]);
    await expect(new GoogleTtsVoice(cfg, f).synthesize({ voiceRef: null, sentences: said(['One.', 'Two.']) })).rejects.toMatchObject({ code: 'VOICE_UNAVAILABLE', message: expect.stringContaining('b0:1') });
  });

  it('a network failure or a timeout is UNAVAILABLE; the recorder’s abort reaches the call', async () => {
    let signal: AbortSignal | undefined;
    const down = (async (_u: string, init: RequestInit) => {
      signal = init.signal ?? undefined;
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;
    const cap = new AbortController();
    cap.abort();
    await expect(new GoogleTtsVoice(cfg, down).synthesize({ voiceRef: null, sentences: said(['One.']), signal: cap.signal })).rejects.toMatchObject({ code: 'VOICE_UNAVAILABLE' });
    expect(signal?.aborted).toBe(true);
  });
});

describe('GoogleTtsVoice: errors map to the port’s codes', () => {
  const sentences = said(['Short.', 'A much longer sentence that Google says is too long.']);
  const code = async (status: number, error: Record<string, unknown>) => {
    const { f } = fake([err(status, error)]);
    return new GoogleTtsVoice(cfg, f).synthesize({ voiceRef: null, sentences }).catch((e: { code: string; item?: string }) => ({ code: e.code, item: e.item }));
  };

  it('400: a bad key, project or voice is REJECTED; SSML it will not read is TEXT_REFUSED; too long names the longest sentence', async () => {
    expect(await code(400, { code: 400, message: 'API key not valid. Please pass a valid API key.', status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] })).toMatchObject({ code: 'VOICE_REJECTED' });
    expect(await code(400, { code: 400, message: 'Voice name and locale cannot both be empty.', status: 'INVALID_ARGUMENT' })).toMatchObject({ code: 'VOICE_REJECTED' });
    expect(await code(400, { code: 400, message: 'Invalid SSML.', status: 'INVALID_ARGUMENT' })).toEqual({ code: 'VOICE_TEXT_REFUSED', item: undefined });
    expect(await code(400, { code: 400, message: 'This request contains sentences that are too long.', status: 'INVALID_ARGUMENT' })).toEqual({ code: 'VOICE_TEXT_REFUSED', item: 'b1:1' });
  });

  it('a 400 is judged by its reason first; a text error that mentions "voice" fails the file, not the voice (PR 190 L3)', async () => {
    expect(await code(400, { code: 400, message: 'SSML <voice> tag is not supported.', status: 'INVALID_ARGUMENT' })).toMatchObject({ code: 'VOICE_TEXT_REFUSED' });
    expect(await code(400, { code: 400, message: 'Voice en-IN-Neural2-E does not exist.', status: 'INVALID_ARGUMENT' })).toMatchObject({ code: 'VOICE_REJECTED' });
    expect(await code(400, { code: 400, message: 'Billing is not enabled', status: 'INVALID_ARGUMENT', details: [{ reason: 'BILLING_DISABLED' }] })).toMatchObject({ code: 'VOICE_REJECTED' });
    // A reason that is not about the key or project wins over a message that mentions an API key.
    expect(await code(400, { code: 400, message: 'Invalid SSML near "api key".', status: 'INVALID_ARGUMENT', details: [{ reason: 'INVALID_SSML' }] })).toMatchObject({ code: 'VOICE_TEXT_REFUSED' });
  });

  it('every failure carries the status and reason for the logs, never Google’s message (PR 190 L2)', () => {
    const e = failureOf(403, { error: { code: 403, message: 'secret-ish text', status: 'PERMISSION_DENIED', details: [{ reason: 'SERVICE_DISABLED' }] } }, sentences);
    expect([e.code, e.detail, e.message]).toEqual(['VOICE_REJECTED', { status: 403, reason: 'SERVICE_DISABLED' }, 'google tts answered 403 PERMISSION_DENIED']);
    expect(failureOf(401, { error: { status: 'UNAUTHENTICATED' } }, sentences).detail).toEqual({ status: 401, reason: 'UNAUTHENTICATED' });
  });

  it('401 and 403 (API not enabled, billing) are REJECTED; 429 is RATE_LIMITED; 5xx is UNAVAILABLE', async () => {
    expect(await code(401, { code: 401, status: 'UNAUTHENTICATED' })).toMatchObject({ code: 'VOICE_REJECTED' });
    expect(await code(403, { code: 403, message: 'Cloud Text-to-Speech API has not been used in project 1 before or it is disabled.', status: 'PERMISSION_DENIED', details: [{ reason: 'SERVICE_DISABLED' }] })).toMatchObject({ code: 'VOICE_REJECTED' });
    expect(await code(429, { code: 429, status: 'RESOURCE_EXHAUSTED' })).toMatchObject({ code: 'VOICE_RATE_LIMITED' });
    expect(await code(500, { code: 500, status: 'INTERNAL' })).toMatchObject({ code: 'VOICE_UNAVAILABLE' });
    expect(await code(503, { code: 503, status: 'UNAVAILABLE' })).toMatchObject({ code: 'VOICE_UNAVAILABLE' });
    expect(failureOf(502, {}, sentences).code).toBe('VOICE_UNAVAILABLE');
  });
});

describe('GoogleTtsVoice: the byte limit, through the recorder’s chunker', () => {
  it('each chunk’s SSML stays under Google’s 5,000 bytes, even when escaping grows the text', () => {
    const v = new GoogleTtsVoice(cfg);
    // 300-character sentences (the script's longest) full of characters that escape to 5 or 6 bytes each.
    const heavy = Array.from({ length: 40 }, (_, i) => ({ id: `t:${i}`, spoken: `${'&"<'.repeat(100)}.` }));
    const plain = Array.from({ length: 60 }, (_, i) => ({ id: `p:${i}`, spoken: 'Fever of unknown origin is a fever above 38.3 degrees Celsius. ' }));
    for (const sentences of [heavy, plain, [...plain, ...heavy]]) {
      const chunks = chunkSentences(sentences, v.maxChunk, v.inputBytes);
      expect(chunks.flat()).toEqual(sentences);
      for (const c of chunks) expect(new TextEncoder().encode(ssmlOf(c)).length).toBeLessThanOrEqual(5000);
    }
  });
});
