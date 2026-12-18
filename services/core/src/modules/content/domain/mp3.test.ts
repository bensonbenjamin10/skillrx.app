import { describe, expect, it } from 'vitest';
import { frameHeader, joinMp3, Mp3Error, readMp3, samplesPerFrame } from './mp3';

/**
 * Real-shaped frames built by hand from the MPEG header layout (server plan v2 H1): a Google Standard chunk is MPEG-2
 * Layer III at 24 kHz (576 samples a frame), an ElevenLabs `mp3_44100_64` chunk MPEG-1 Layer III at 44.1 kHz (1152).
 * Bodies are zeros (silence); the parser reads only headers and lengths.
 */
type Shape = { b2: number; b3: (pad: boolean) => number; b4: number; length: (pad: boolean) => number };
// 0xF3: sync, MPEG-2 (10), Layer III (01), no CRC. Bitrate index 4 = 32 kbps, rate index 1 = 24 kHz. Mono.
const MPEG2_24K_32 = { b2: 0xf3, b3: (p: boolean) => 0x44 | (p ? 2 : 0), b4: 0xc0, length: (p: boolean) => 96 + (p ? 1 : 0) } satisfies Shape;
// MPEG-2 at 24 kHz, 64 kbps (index 8): a VBR file mixes bitrates in one format.
const MPEG2_24K_64 = { b2: 0xf3, b3: (p: boolean) => 0x84 | (p ? 2 : 0), b4: 0xc0, length: (p: boolean) => 192 + (p ? 1 : 0) } satisfies Shape;
// 0xFB: MPEG-1 (11), Layer III, no CRC. Index 5 = 64 kbps, rate index 0 = 44.1 kHz. Mono.
const MPEG1_44K_64 = { b2: 0xfb, b3: (p: boolean) => 0x50 | (p ? 2 : 0), b4: 0xc0, length: (p: boolean) => 208 + (p ? 1 : 0) } satisfies Shape;

const frame = (s: Shape, pad = false, body?: (f: Uint8Array) => void): Uint8Array => {
  const f = new Uint8Array(s.length(pad));
  f.set([0xff, s.b2, s.b3(pad), s.b4]);
  body?.(f);
  return f;
};
const cat = (...parts: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};
const frames = (s: Shape, n: number, padEvery = 0) => cat(...Array.from({ length: n }, (_, i) => frame(s, padEvery > 0 && i % padEvery === 0)));
const text = (s: string) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));
/** An ID3v2.4 tag of `size` bytes of body (syncsafe size). */
const id3v2 = (size: number) => cat(text('ID3'), new Uint8Array([4, 0, 0, (size >> 21) & 0x7f, (size >> 14) & 0x7f, (size >> 7) & 0x7f, size & 0x7f]), new Uint8Array(size));
/** A Xing/Info frame as an encoder writes it first: a frame of the same format whose body starts with the tag after the side info. */
const infoFrame = (s: Shape, sideInfo: number, tag = 'Info') => frame(s, false, (f) => f.set(text(tag), 4 + sideInfo));

describe('frameHeader: every header measured on its own', () => {
  it('MPEG-2 Layer III, 24 kHz, 32 kbps: 96 bytes unpadded, 97 padded, 576 samples', () => {
    expect(frameHeader(frame(MPEG2_24K_32), 0)).toMatchObject({ version: '2', layer: 3, sampleRate: 24000, bitrate: 32000, channelMode: 3, length: 96, samples: 576, padding: false });
    expect(frameHeader(frame(MPEG2_24K_32, true), 0)).toMatchObject({ length: 97, padding: true, samples: 576 });
  });

  it('MPEG-1 Layer III, 44.1 kHz, 64 kbps: 208 bytes unpadded, 209 padded, 1152 samples', () => {
    expect(frameHeader(frame(MPEG1_44K_64), 0)).toMatchObject({ version: '1', layer: 3, sampleRate: 44100, bitrate: 64000, length: 208, samples: 1152 });
    expect(frameHeader(frame(MPEG1_44K_64, true), 0)).toMatchObject({ length: 209, samples: 1152 });
  });

  it('knows Layer I and II too, so a wrong file is measured, not guessed', () => {
    expect([samplesPerFrame('1', 1), samplesPerFrame('2', 2), samplesPerFrame('2.5', 3), samplesPerFrame('1', 3)]).toEqual([384, 1152, 576, 1152]);
    // MPEG-1 Layer II (0xFD), 128 kbps (index 8), 48 kHz (index 1): 144 × 128000 / 48000 = 384 bytes.
    expect(frameHeader(new Uint8Array([0xff, 0xfd, 0x84, 0x00]), 0)).toMatchObject({ version: '1', layer: 2, length: 384, samples: 1152 });
    // MPEG-1 Layer I (0xFF), 32 kbps (index 1), 32 kHz (index 2): (12 × 32000 / 32000) × 4 = 48 bytes.
    expect(frameHeader(new Uint8Array([0xff, 0xff, 0x18, 0x00]), 0)).toMatchObject({ layer: 1, length: 48, samples: 384 });
  });

  it('refuses what cannot be measured: no sync, a reserved version or layer, a free or bad bitrate, a bad rate', () => {
    expect(frameHeader(new Uint8Array([0xfe, 0xf3, 0x44, 0xc0]), 0)).toBeNull();
    expect(frameHeader(new Uint8Array([0xff, 0xeb, 0x44, 0xc0]), 0)).toBeNull(); // version 01
    expect(frameHeader(new Uint8Array([0xff, 0xf1, 0x44, 0xc0]), 0)).toBeNull(); // layer 00
    expect(frameHeader(new Uint8Array([0xff, 0xf3, 0x04, 0xc0]), 0)).toBeNull(); // free
    expect(frameHeader(new Uint8Array([0xff, 0xf3, 0xf4, 0xc0]), 0)).toBeNull(); // index 15
    expect(frameHeader(new Uint8Array([0xff, 0xf3, 0x4c, 0xc0]), 0)).toBeNull(); // rate index 3
  });
});

describe('readMp3: a whole file', () => {
  it('a Google-shaped 24 kHz file: ID3v2 and the Info frame left out, 24 ms a frame', () => {
    const file = cat(id3v2(300), infoFrame(MPEG2_24K_32, 9), frames(MPEG2_24K_32, 125, 3), text('TAG'), new Uint8Array(125));
    const a = readMp3(file);
    expect([a.frameCount, a.samples, a.durationMs, a.format]).toEqual([125, 125 * 576, 3000, { version: '2', layer: 3, sampleRate: 24000, channelMode: 3 }]);
    expect(a.frames[0]).toBe(0xff);
    expect(a.frames.length).toBe(125 * 96 + 42); // every third frame padded
  });

  it('an ElevenLabs-shaped 44.1 kHz file: 1152 samples a frame, the Xing frame left out', () => {
    const a = readMp3(cat(infoFrame(MPEG1_44K_64, 17, 'Xing'), frames(MPEG1_44K_64, 100, 2)));
    expect([a.frameCount, a.samples]).toEqual([100, 115_200]);
    expect(a.durationMs).toBeCloseTo((115_200 / 44100) * 1000, 6);
  });

  it('measures VBR frames one by one', () => {
    const a = readMp3(cat(frames(MPEG2_24K_32, 10), frames(MPEG2_24K_64, 10), frames(MPEG2_24K_32, 5)));
    expect([a.frameCount, a.durationMs, a.frames.length]).toEqual([25, 600, 15 * 96 + 10 * 192]);
  });

  it('drops a truncated last frame, skips an APE tag, and refuses junk or a change of format inside one file', () => {
    expect(readMp3(cat(frames(MPEG2_24K_32, 4), frame(MPEG2_24K_32).subarray(0, 50))).frameCount).toBe(4);
    const ape = new Uint8Array(32);
    ape.set(text('APETAGEX'));
    new DataView(ape.buffer).setUint32(12, 32, true);
    expect(readMp3(cat(frames(MPEG2_24K_32, 4), ape)).frameCount).toBe(4);
    expect(() => readMp3(cat(frames(MPEG2_24K_32, 2), new Uint8Array(10), frames(MPEG2_24K_32, 2)))).toThrow(expect.objectContaining({ code: 'LISTEN_MP3_INVALID' }));
    expect(() => readMp3(cat(frames(MPEG2_24K_32, 2), frames(MPEG1_44K_64, 2)))).toThrow(expect.objectContaining({ code: 'LISTEN_MP3_MIXED' }));
    expect(() => readMp3(id3v2(20))).toThrow(Mp3Error);
  });
});

describe('joinMp3: chunks into one file', () => {
  it('24 kHz chunks: each starts where the frames before it end (576-sample frames, not 1152)', () => {
    const one = cat(id3v2(40), infoFrame(MPEG2_24K_32, 9), frames(MPEG2_24K_32, 50, 4));
    const two = cat(infoFrame(MPEG2_24K_32, 9), frames(MPEG2_24K_32, 75, 4));
    const j = joinMp3([one, two]);
    expect(j.startsMs).toEqual([0, 1200]);
    expect(j.durationMs).toBe(3000);
    // The joined file is frames only, and reads back as the sum of its parts within one frame.
    const back = readMp3(j.bytes);
    expect(Math.abs(back.durationMs - (readMp3(one).durationMs + readMp3(two).durationMs))).toBeLessThan(24);
    expect(back.frameCount).toBe(125);
  });

  it('44.1 kHz chunks join the same way', () => {
    const j = joinMp3([frames(MPEG1_44K_64, 38), frames(MPEG1_44K_64, 40)]);
    expect(j.startsMs[1]).toBeCloseTo((38 * 1152 * 1000) / 44100, 6);
    expect(j.durationMs).toBeCloseTo((78 * 1152 * 1000) / 44100, 6);
  });

  it('refuses chunks of different formats (LISTEN_MP3_MIXED) and nothing to join', () => {
    expect(() => joinMp3([frames(MPEG2_24K_32, 3), frames(MPEG1_44K_64, 3)])).toThrow(expect.objectContaining({ code: 'LISTEN_MP3_MIXED' }));
    expect(() => joinMp3([])).toThrow(expect.objectContaining({ code: 'LISTEN_MP3_INVALID' }));
  });
});
