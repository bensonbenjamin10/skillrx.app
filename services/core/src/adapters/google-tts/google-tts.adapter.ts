import type { Synthesis, SynthesisInput, Voice } from '../../modules/content';
import { VoiceFailure } from '../../modules/content';

/**
 * Listen's Standard voice (R1-25 P2b, ADR-0028 §3): Google Cloud Text-to-Speech over its REST API (fetch, no SDK, as
 * the Razorpay adapter). One call per chunk: `POST v1beta1/text:synthesize` with SSML, a `<mark name="s<i>"/>` before
 * each sentence and `<mark name="end"/>` after the last, `enableTimePointing: ["SSML_MARK"]`, MP3 at 24 kHz (the
 * voice's native rate, MPEG-2 Layer III). The answer carries the audio (base64) and each mark's time, so a sentence runs
 * from its mark to the next one. Docs: https://cloud.google.com/text-to-speech/docs/reference/rest/v1beta1/text/synthesize
 *
 * - The key goes in the `x-goog-api-key` header (never the URL, which proxies log). Restrict it to the Text-to-Speech
 *   API (plan v2 L13); it is not GEMINI_API_KEY.
 * - Google takes at most 5,000 bytes of input a call (https://cloud.google.com/text-to-speech/quotas). The recorder
 *   chunks by `maxChunk` and `inputBytes` (each sentence's escaped SSML and its mark), 4,500 bytes, so the wrapper fits.
 * - Billing counts every input character, SSML tags included, except `<mark>` (https://cloud.google.com/text-to-speech/pricing):
 *   `charsBilled` is exactly that count.
 * - The spoken text is already in its spoken form (the lexicon said "Rex" for "Rx"), so no `<sub>` is needed.
 * - JSON leaves a zero out: the first mark usually comes with no `timeSeconds`, which means 0.
 */
export const GOOGLE_TTS_URL = 'https://texttospeech.googleapis.com/v1beta1/text:synthesize';
const TIMEOUT_MS = 60_000;
/** Google's input limit is 5,000 bytes; 500 are kept for `<speak>`, the end mark and slack. */
const CHUNK_BYTES = 4500;
/** `<mark name="s1234"/>` and the space after the sentence. */
const MARK_BYTES = 21;
const UTF8 = new TextEncoder();
const MARK = /<mark name="[^"]*"\/>/g;

export interface GoogleTtsConfig {
  apiKey: string;
  /** A Neural2, WaveNet or Standard voice name, like en-IN-Neural2-A (Chirp 3 HD voices take no marks). */
  voice: string;
  /** 0.25 to 2; 1 is the voice's own pace. */
  speakingRate: number;
}

/** SSML text: the five XML specials escaped, so a note's "&", "<" or quote can never end or break the markup. */
export const escapeSsml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);

/** One call's SSML: a mark before each sentence (named by its place in the call) and one after the last. */
export const ssmlOf = (sentences: ReadonlyArray<{ spoken: string }>): string =>
  `<speak>${sentences.map((s, i) => `<mark name="s${i}"/>${escapeSsml(s.spoken)} `).join('')}<mark name="end"/></speak>`;

/** Characters Google bills for this input: everything but the marks (code points, as Google counts characters). */
export const billedChars = (ssml: string): number => [...ssml.replace(MARK, '')].length;

interface GoogleError {
  error?: { code?: number; message?: string; status?: string; details?: Array<{ reason?: string }> };
}

export class GoogleTtsVoice implements Voice {
  readonly maxChunk = { chars: CHUNK_BYTES, bytes: CHUNK_BYTES };
  readonly inputBytes = (spoken: string): number => UTF8.encode(escapeSsml(spoken)).length + MARK_BYTES;
  private readonly languageCode: string;

  constructor(
    private readonly cfg: GoogleTtsConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.languageCode = cfg.voice.split('-').slice(0, 2).join('-');
  }

  /**
   * Pinned (review L1): vendor, voice, pace and format. Changing GOOGLE_TTS_VOICE or GOOGLE_TTS_SPEAKING_RATE is a new
   * key: every note is recorded again and its audio is hidden until it is, so both are chosen by ear before the first
   * paid run and then left alone (content.md).
   */
  key(): string {
    return `google:${this.cfg.voice}:${this.cfg.speakingRate.toFixed(2)}:mp3-24000`;
  }

  async synthesize(input: SynthesisInput): Promise<Synthesis> {
    const ssml = ssmlOf(input.sentences);
    const body = {
      input: { ssml },
      voice: { languageCode: this.languageCode, name: this.cfg.voice },
      audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000, speakingRate: this.cfg.speakingRate },
      enableTimePointing: ['SSML_MARK'],
    };
    const signal = input.signal ? AbortSignal.any([input.signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS);
    let res: Response;
    try {
      res = await this.fetchImpl(GOOGLE_TTS_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json; charset=utf-8', 'x-goog-api-key': this.cfg.apiKey },
        body: JSON.stringify(body),
        signal,
      });
    } catch (e) {
      throw new VoiceFailure('VOICE_UNAVAILABLE', `google tts unreachable: ${(e as Error).name}`);
    }
    if (!res.ok) throw failureOf(res.status, (await res.json().catch(() => ({}))) as GoogleError, input.sentences);
    const out = (await res.json().catch(() => null)) as { audioContent?: unknown; timepoints?: Array<{ markName?: unknown; timeSeconds?: unknown }> } | null;
    if (!out || typeof out.audioContent !== 'string' || !out.audioContent) throw new VoiceFailure('VOICE_UNAVAILABLE', 'google tts answered without audio');
    const at = new Map<string, number>();
    for (const t of out.timepoints ?? []) if (typeof t.markName === 'string') at.set(t.markName, typeof t.timeSeconds === 'number' ? t.timeSeconds * 1000 : 0);
    const marks = input.sentences.map((s, i) => {
      const startMs = at.get(`s${i}`);
      const endMs = at.get(i + 1 < input.sentences.length ? `s${i + 1}` : 'end');
      // A call that lost a mark is worth another try (it has happened on v1beta1); the recorder retries with backoff.
      if (startMs === undefined || endMs === undefined || endMs < startMs) throw new VoiceFailure('VOICE_UNAVAILABLE', `google tts answered without the marks of ${s.id}`);
      return { id: s.id, startMs, endMs };
    });
    return { mp3: new Uint8Array(Buffer.from(out.audioContent, 'base64')), marks, charsBilled: billedChars(ssml) };
  }
}

const REJECTING_REASONS = new Set(['API_KEY_INVALID', 'API_KEY_SERVICE_BLOCKED', 'API_KEY_HTTP_REFERRER_BLOCKED', 'API_KEY_IP_ADDRESS_BLOCKED', 'SERVICE_DISABLED', 'BILLING_DISABLED', 'ACCESS_TOKEN_SCOPE_INSUFFICIENT']);

/**
 * The port's failure for an answer that is not 200:
 * - 429 (RESOURCE_EXHAUSTED: the per-minute quota): RATE_LIMITED, retried with backoff.
 * - 5xx and 408: UNAVAILABLE, retried.
 * - 401, 403, 404, and a 400 about our key, project, billing or voice (Google answers a bad key with 400
 *   API_KEY_INVALID): REJECTED, the voice pauses for an hour and nothing is marked.
 * - Any other 400 (INVALID_ARGUMENT: SSML it will not read, a sentence too long): TEXT_REFUSED, the file fails at once;
 *   for "too long" the item is the call's longest sentence (plan v2 L2).
 */
export function failureOf(status: number, body: GoogleError, sentences: ReadonlyArray<{ id: string; spoken: string }>): VoiceFailure {
  const e = body.error ?? {};
  const what = `google tts answered ${status}${e.status ? ` ${e.status}` : ''}`;
  if (status === 429) return new VoiceFailure('VOICE_RATE_LIMITED', what);
  if (status >= 500 || status === 408) return new VoiceFailure('VOICE_UNAVAILABLE', what);
  const reasons = (e.details ?? []).map((d) => d.reason).filter((r): r is string => typeof r === 'string');
  const message = e.message ?? '';
  if (status === 400 && /too long/i.test(message))
    return new VoiceFailure('VOICE_TEXT_REFUSED', what, [...sentences].sort((a, b) => b.spoken.length - a.spoken.length)[0]?.id);
  if (status !== 400 || e.status === 'PERMISSION_DENIED' || e.status === 'UNAUTHENTICATED' || reasons.some((r) => REJECTING_REASONS.has(r)) || /api key|voice|billing/i.test(message))
    return new VoiceFailure('VOICE_REJECTED', what);
  return new VoiceFailure('VOICE_TEXT_REFUSED', what);
}
