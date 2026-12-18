/**
 * Listen's voices (R1-25, ADR-0028): what turns a script's sentences into recorded speech, behind one port we own. The
 * vendor SDK or REST call lives only in an adapter (services/core/src/adapters), chosen at the composition root by
 * config; `check:vendors` holds the line. The Standard voice is Google Text-to-Speech (P2b) when its key is set, or
 * locally the dev voice (no vendor); ElevenLabs (a teacher's voice) comes with P3. No key, no voice: the voice is null, the
 * manifest says `unavailable`, and boot never fails for it.
 */
export const VOICES = Symbol('VOICES');

export interface Voices {
  standard: Voice | null;
  teacher: Voice | null;
}

export interface VoiceMark {
  /** The sentence (or segment) id given. */
  id: string;
  /** Milliseconds from the start of this call's audio. */
  startMs: number;
  endMs: number;
}

export interface SynthesisInput {
  /** The vendor's voice for a teacher's voice; null for the Standard voice. */
  voiceRef: string | null;
  sentences: ReadonlyArray<{ id: string; spoken: string }>;
  /** The words just before and after this call, so the voice flows across calls (ElevenLabs). */
  previous?: string;
  next?: string;
  /** Aborts the call: the recorder's per-row cap. */
  signal?: AbortSignal;
}

export interface Synthesis {
  /** One MP3 (any tags and info frames are dropped when chunks are joined). */
  mp3: Uint8Array;
  /** One mark per sentence given, in its order. */
  marks: VoiceMark[];
  /** Characters the vendor bills for this call (0 for the dev voice). */
  charsBilled: number;
}

export interface Voice {
  /** What its recordings are keyed by: vendor, voice, model and speaking settings. A change re-records every note. */
  key(voiceRef: string | null): string;
  /** The most one call takes: characters of the spoken text, and bytes of the call's input (see `inputBytes`). */
  readonly maxChunk: { chars: number; bytes: number };
  /**
   * The bytes one sentence adds to a call's input, when the request wraps it (Google: escaped SSML and its mark), so
   * the recorder's chunks keep under the vendor's byte limit. Unset: the sentence's UTF-8 bytes and a separator.
   */
  readonly inputBytes?: (spoken: string) => number;
  synthesize(input: SynthesisInput): Promise<Synthesis>;
}

/**
 * Typed failures, mapped by the adapter from the vendor's answer. UNAVAILABLE (network, timeout, 5xx) and RATE_LIMITED
 * are retried with backoff; TEXT_REFUSED fails the row at once (`item`: the sentence the vendor named, when it said);
 * REJECTED (key, quota, billing) pauses the whole voice for an hour and marks nothing.
 */
export class VoiceFailure extends Error {
  constructor(
    readonly code: 'VOICE_UNAVAILABLE' | 'VOICE_RATE_LIMITED' | 'VOICE_REJECTED' | 'VOICE_TEXT_REFUSED',
    message: string,
    readonly item?: string,
    readonly detail: VoiceFailureDetail = {},
  ) {
    super(message);
    this.name = 'VoiceFailure';
  }
}

/** What a failure carries besides its code. Never the key, the text, or the vendor's free-text message. */
export interface VoiceFailureDetail {
  /** Characters the vendor billed for a call that answered but could not be used (a 200 that lost marks, PR 190 M1). */
  charsBilled?: number;
  /** The vendor's HTTP status, and its machine reason (Google's `details[].reason`, else its `status`): why a voice paused. */
  status?: number;
  reason?: string;
}
