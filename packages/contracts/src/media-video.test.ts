import { describe, expect, it } from 'vitest';
import { hostRange, ImportVideoBody, PlayVideoBody, videoManifest, videoPartManifest } from './index';

const yt = { origin: 'youtube', title: 'MR murmur', licence: 'youtube-embed', credit: 'Video: Heart Sounds on YouTube', retrievedAt: '2026-12-12' };
const own = { origin: 'own', title: 'LP', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-12' };
const body = { provider: 'youtube', ref: 'abcdefghijk', title: 'MR murmur', durationSec: 258, transcript: 'A pansystolic murmur heard best at the apex.', captions: true, source: yt };

describe('ImportVideoBody', () => {
  it('takes a YouTube video under youtube-embed and our own recording on Stream or Vimeo', () => {
    expect(ImportVideoBody.safeParse(body).success).toBe(true);
    expect(ImportVideoBody.safeParse({ ...body, provider: 'cloudflare-stream', ref: 'f'.repeat(32), source: own }).success).toBe(true);
    expect(ImportVideoBody.safeParse({ ...body, provider: 'vimeo', ref: '123456789', source: { ...own, origin: 'partner' } }).success).toBe(true);
    // Whose recording a hosted video is, and its licence, is the content head's to state (ADR-0024).
    expect(ImportVideoBody.safeParse({ ...body, provider: 'cloudflare-stream', ref: 'f'.repeat(32), source: { ...own, origin: 'open-licence', licence: 'cc-by-4.0' } }).success).toBe(true);
  });
  it('refuses a wrong id for the host, a licence that does not match the host, no captions or no transcript', () => {
    expect(ImportVideoBody.safeParse({ ...body, ref: 'https://youtu.be/abcdefghijk' }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...body, provider: 'vimeo', ref: '123456789' }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...body, source: own }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...body, captions: false }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...body, transcript: '   ' }).success).toBe(false);
  });
  it('pins a manifest that changes with any of host, id, length or transcript', () => {
    const a = videoManifest('youtube', 'abcdefghijk', 258, 'a'.repeat(64));
    expect(new Set([a, videoManifest('vimeo', 'abcdefghijk', 258, 'a'.repeat(64)), videoManifest('youtube', 'abcdefghijk', 259, 'a'.repeat(64)), videoManifest('youtube', 'abcdefghijk', 258, 'b'.repeat(64))]).size).toBe(4);
  });
  it('asks to play a range whose end comes after its start', () => {
    expect(PlayVideoBody.safeParse({ start: 42, end: 90 }).success).toBe(true);
    expect(PlayVideoBody.safeParse({}).success).toBe(true);
    expect(PlayVideoBody.safeParse({ start: 90, end: 42 }).success).toBe(false);
  });
});

describe('a part of a lecture (R1-105)', () => {
  const part = { provider: 'youtube', title: 'MR, the part', durationSec: 68, transcript: body.transcript, captions: true, source: yt, part: { of: 'lecture', from: 760, to: 828 } };
  it('is imported without a ref, on YouTube or Stream, at least 5 s long', () => {
    expect(ImportVideoBody.safeParse(part).success).toBe(true);
    expect(ImportVideoBody.safeParse({ ...part, provider: 'cloudflare-stream', source: own }).success).toBe(true);
    expect(ImportVideoBody.safeParse({ ...part, ref: 'abcdefghijk' }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...part, provider: 'vimeo', source: own }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...part, part: { of: 'lecture', from: 760, to: 764 } }).success).toBe(false);
    expect(ImportVideoBody.safeParse({ ...part, part: undefined }).success).toBe(false);
  });
  it('pins by a v2 manifest of the lecture and the range, never a host id (pinned)', () => {
    const m = videoPartManifest('youtube', 68, 'a'.repeat(64), { of: 'lecture', from: 760, to: 828 });
    expect(m).toBe(`skillrx-video-v2\nyoutube\n68\n${'a'.repeat(64)}\nlecture\n760\n828`);
    expect(m).not.toBe(videoPartManifest('youtube', 68, 'a'.repeat(64), { of: 'lecture', from: 761, to: 828 }));
  });
  it('maps the part time to the host time, always ending inside the part', () => {
    const p = { from: 760, to: 828 };
    expect(hostRange(p, {})).toEqual({ start: 760, end: 828 });
    expect(hostRange(p, { start: 12, end: 40 })).toEqual({ start: 772, end: 800 });
    expect(hostRange(p, { start: 60, end: 999 })).toEqual({ start: 820, end: 828 });
    expect(hostRange(p, { start: null, end: null })).toEqual({ start: 760, end: 828 });
    expect(hostRange(p, { start: 900 })).toEqual({ start: 828, end: 828 });
  });
  it('a play may say the app knows parts', () => {
    expect(PlayVideoBody.safeParse({ start: 3, parts: true }).success).toBe(true);
    expect(PlayVideoBody.safeParse({ parts: false }).success).toBe(false);
  });
});
