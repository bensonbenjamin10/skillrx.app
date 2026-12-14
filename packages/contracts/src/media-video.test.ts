import { describe, expect, it } from 'vitest';
import { ImportVideoBody, PlayVideoBody, videoManifest } from './index';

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
