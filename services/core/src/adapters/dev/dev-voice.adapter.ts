import { randomBytes } from 'node:crypto';
import type { Synthesis, SynthesisInput, Voice } from '../../modules/content';

/**
 * The local dev voice (R1-25 P2a, ADR-0028): silence in the shape of speech, so Listen can be walked end to end with no
 * vendor and no key. Bound only with DEV_VOICE=true and APP_ENV=local (env.ts refuses it elsewhere). Each sentence gets
 * about 60 ms a character of silent MPEG-2 Layer III frames (24 kHz, 32 kbps, mono: the Standard voice's own format, 24
 * ms a frame), so the sentence times are even and real-shaped. Its key names this process: the in-memory bucket is lost
 * on a restart, so a new process records every note again (silence costs nothing) instead of serving files it lost.
 */
const MS_PER_CHAR = 60;
const FRAME_MS = 24;
const FRAME_BYTES = 96;
// Sync, MPEG-2, Layer III, no CRC · 32 kbps, 24 kHz, no padding · mono. The body is zeros: side information that says
// "no audio data", which decoders play as silence.
const HEADER = [0xff, 0xf3, 0x44, 0xc0] as const;

export class DevVoice implements Voice {
  readonly maxChunk = { chars: 2500, bytes: 4500 };
  private readonly boot = randomBytes(4).toString('hex');

  key(): string {
    return `dev:silence:1:${this.boot}`;
  }

  async synthesize(input: SynthesisInput): Promise<Synthesis> {
    const counts = input.sentences.map((s) => Math.max(1, Math.ceil((s.spoken.length * MS_PER_CHAR) / FRAME_MS)));
    const total = counts.reduce((a, b) => a + b, 0);
    const mp3 = new Uint8Array(total * FRAME_BYTES);
    for (let i = 0; i < total; i++) mp3.set(HEADER, i * FRAME_BYTES);
    let at = 0;
    const marks = input.sentences.map((s, i) => {
      const startMs = at * FRAME_MS;
      at += counts[i]!;
      return { id: s.id, startMs, endMs: at * FRAME_MS };
    });
    return { mp3, marks, charsBilled: 0 };
  }
}
