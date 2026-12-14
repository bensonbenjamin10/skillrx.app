/**
 * MP3 frames, read from each frame's own header (R1-25 P2a; server plan v2 H1). Never assumes a format: the MPEG version
 * and layer, the sample rate, the bitrate and the padding come from every header, so a 24 kHz Google chunk (MPEG-2
 * Layer III, 576 samples a frame) and a 44.1 kHz ElevenLabs chunk (MPEG-1 Layer III, 1152) both measure right, and so
 * does a VBR one. Pure: bytes in, bytes and times out. Used to join a voice's chunks into one file per section, with
 * each chunk's exact start, so the sentence times of chunk k shift by the length of the chunks before it.
 */

export type MpegVersion = '1' | '2' | '2.5';

/** One voice is one format: chunks that differ in any of these are never joined. */
export interface Mp3Format {
  version: MpegVersion;
  layer: 1 | 2 | 3;
  sampleRate: number;
  /** 0 stereo, 1 joint stereo, 2 dual channel, 3 mono. */
  channelMode: number;
}

export interface FrameHeader extends Mp3Format {
  bitrate: number;
  padding: boolean;
  /** The whole frame in bytes, header included. */
  length: number;
  samples: number;
  crc: boolean;
}

/** `LISTEN_MP3_INVALID`: not an MP3 we can measure. `LISTEN_MP3_MIXED`: chunks of one file in different formats. */
export class Mp3Error extends Error {
  constructor(
    readonly code: 'LISTEN_MP3_INVALID' | 'LISTEN_MP3_MIXED',
    message: string,
  ) {
    super(message);
    this.name = 'Mp3Error';
  }
}

const VERSIONS: Record<number, MpegVersion | null> = { 0: '2.5', 1: null, 2: '2', 3: '1' };
const LAYERS: Record<number, 1 | 2 | 3 | null> = { 0: null, 1: 3, 2: 2, 3: 1 };
// kbps by bitrate index (0 is "free", 15 is bad: neither is measurable).
const BITRATES: Record<string, readonly number[]> = {
  '1-1': [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
  '1-2': [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
  '1-3': [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  '2-1': [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
  '2-2': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  '2-3': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
};
const RATES: Record<MpegVersion, readonly number[]> = { '1': [44100, 48000, 32000], '2': [22050, 24000, 16000], '2.5': [11025, 12000, 8000] };

/** Samples in one frame: Layer I 384; Layer II 1152; Layer III 1152 for MPEG-1, 576 for MPEG-2 and 2.5. */
export const samplesPerFrame = (version: MpegVersion, layer: 1 | 2 | 3): number => (layer === 1 ? 384 : layer === 2 ? 1152 : version === '1' ? 1152 : 576);

/** The frame header at `at`, or null when the four bytes there are not one we can measure. */
export function frameHeader(b: Uint8Array, at: number): FrameHeader | null {
  if (at + 4 > b.length || b[at] !== 0xff || (b[at + 1]! & 0xe0) !== 0xe0) return null;
  const version = VERSIONS[(b[at + 1]! >> 3) & 3];
  const layer = LAYERS[(b[at + 1]! >> 1) & 3];
  if (!version || !layer) return null;
  const crc = (b[at + 1]! & 1) === 0;
  const bi = (b[at + 2]! >> 4) & 15;
  const ri = (b[at + 2]! >> 2) & 3;
  const padding = ((b[at + 2]! >> 1) & 1) === 1;
  const channelMode = (b[at + 3]! >> 6) & 3;
  const kbps = BITRATES[`${version === '1' ? 1 : 2}-${layer}`]![bi];
  const sampleRate = RATES[version][ri];
  if (!kbps || !sampleRate) return null;
  const bitrate = kbps * 1000;
  const length =
    layer === 1
      ? (Math.floor((12 * bitrate) / sampleRate) + (padding ? 1 : 0)) * 4
      : Math.floor(((layer === 3 && version !== '1' ? 72 : 144) * bitrate) / sampleRate) + (padding ? 1 : 0);
  return { version, layer, sampleRate, channelMode, bitrate, padding, length, samples: samplesPerFrame(version, layer), crc };
}

/** Bytes of side information after the header (Layer III), where a Xing or Info tag starts. */
const sideInfo = (h: FrameHeader): number => (h.layer !== 3 ? 0 : h.version === '1' ? (h.channelMode === 3 ? 17 : 32) : h.channelMode === 3 ? 9 : 17);
const ascii = (b: Uint8Array, at: number, n: number): string => String.fromCharCode(...b.subarray(at, at + n));

/** A first frame that carries no audio but the encoder's Xing, Info or VBRI tag. */
function isTagFrame(b: Uint8Array, at: number, h: FrameHeader): boolean {
  const x = at + 4 + (h.crc ? 2 : 0) + sideInfo(h);
  const tag = ascii(b, x, 4);
  return tag === 'Xing' || tag === 'Info' || ascii(b, at + 36, 4) === 'VBRI';
}

/** Where the audio starts and ends once ID3v2 at the front and ID3v1 / APE at the back are left out. */
function audioBounds(b: Uint8Array): [number, number] {
  let start = 0;
  // ID3v2 (possibly more than one): "ID3", version, flags, a 28-bit syncsafe size; a footer flag adds 10 bytes.
  while (start + 10 <= b.length && ascii(b, start, 3) === 'ID3') {
    const size = ((b[start + 6]! & 0x7f) << 21) | ((b[start + 7]! & 0x7f) << 14) | ((b[start + 8]! & 0x7f) << 7) | (b[start + 9]! & 0x7f);
    start += 10 + size + ((b[start + 5]! & 0x10) !== 0 ? 10 : 0);
  }
  let end = b.length;
  if (end - start >= 128 && ascii(b, end - 128, 3) === 'TAG') end -= 128;
  if (end - start >= 32 && ascii(b, end - 32, 8) === 'APETAGEX') {
    const v = new DataView(b.buffer, b.byteOffset + end - 32, 32);
    const size = v.getUint32(12, true);
    const header = (v.getUint32(20, true) & 0x80000000) !== 0;
    end -= size + (header ? 32 : 0);
  }
  return [start, Math.max(start, end)];
}

export interface Mp3Audio {
  format: Mp3Format;
  /** The audio frames only, back to back. */
  frames: Uint8Array;
  frameCount: number;
  samples: number;
  /** Exact: samples over the sample rate, in milliseconds (not rounded). */
  durationMs: number;
}

/**
 * Reads every frame of a file: tags and the encoder's info frame left out, each frame measured by its own header. A
 * truncated last frame is dropped; bytes that are not frames are refused (LISTEN_MP3_INVALID), as is a file whose frames
 * change format.
 */
export function readMp3(b: Uint8Array): Mp3Audio {
  const [start, end] = audioBounds(b);
  let at = start;
  let first: FrameHeader | null = null;
  let samples = 0;
  let frameCount = 0;
  const kept: Array<[number, number]> = [];
  while (at < end) {
    const h = frameHeader(b, at);
    if (!h) throw new Mp3Error('LISTEN_MP3_INVALID', `no frame header at byte ${at}`);
    if (at + h.length > end) break; // a truncated last frame
    if (!first && isTagFrame(b, at, h)) {
      at += h.length;
      continue;
    }
    if (first && !sameFormat(first, h)) throw new Mp3Error('LISTEN_MP3_MIXED', `frame at byte ${at} changes format`);
    first ??= h;
    kept.push([at, at + h.length]);
    samples += h.samples;
    frameCount++;
    at += h.length;
  }
  if (!first) throw new Mp3Error('LISTEN_MP3_INVALID', 'no audio frames');
  const frames = new Uint8Array(kept.reduce((n, [a, z]) => n + z - a, 0));
  let o = 0;
  for (const [a, z] of kept) {
    frames.set(b.subarray(a, z), o);
    o += z - a;
  }
  const format = { version: first.version, layer: first.layer, sampleRate: first.sampleRate, channelMode: first.channelMode };
  return { format, frames, frameCount, samples, durationMs: (samples * 1000) / first.sampleRate };
}

const sameFormat = (a: Mp3Format, b: Mp3Format): boolean => a.version === b.version && a.layer === b.layer && a.sampleRate === b.sampleRate && a.channelMode === b.channelMode;

export interface JoinedMp3 {
  bytes: Uint8Array;
  format: Mp3Format;
  /** Where each chunk starts in the joined file, exact milliseconds. */
  startsMs: number[];
  durationMs: number;
}

/** Joins chunks frame by frame (no tags, no info frames). Chunks of different formats are refused: LISTEN_MP3_MIXED. */
export function joinMp3(chunks: readonly Uint8Array[]): JoinedMp3 {
  if (!chunks.length) throw new Mp3Error('LISTEN_MP3_INVALID', 'nothing to join');
  const parts = chunks.map(readMp3);
  const format = parts[0]!.format;
  if (parts.some((p) => !sameFormat(p.format, format))) throw new Mp3Error('LISTEN_MP3_MIXED', 'chunks of one recording differ in format');
  const bytes = new Uint8Array(parts.reduce((n, p) => n + p.frames.length, 0));
  const startsMs: number[] = [];
  let o = 0;
  let ms = 0;
  for (const p of parts) {
    bytes.set(p.frames, o);
    o += p.frames.length;
    startsMs.push(ms);
    ms += p.durationMs;
  }
  return { bytes, format, startsMs, durationMs: ms };
}
