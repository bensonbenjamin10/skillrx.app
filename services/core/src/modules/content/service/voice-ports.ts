/**
 * Listen's voices (R1-25, ADR-0028): what turns a script's sentences into recorded speech, behind one port we own. The
 * vendor SDK or REST call lives only in an adapter (services/core/src/adapters), chosen at the composition root by
 * config; `check:vendors` holds the line. P2a binds only the local dev voice (no vendor); Google Text-to-Speech (the
 * Standard voice) comes with P2b and ElevenLabs (a teacher's voice) with P3. No key, no voice: the voice is null, the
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
  /** The most one call takes: characters and UTF-8 bytes of the spoken text. */
  readonly maxChunk: { chars: number; bytes: number };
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
  ) {
    super(message);
    this.name = 'VoiceFailure';
  }
}
