import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryStore } from '../../../adapters/dev/memory-store.adapter';
import { YouTubeVideoHost } from '../../../adapters/youtube/youtube-video.adapter';
import type { MediaRecord } from '../domain/media';
import type { MediaLibrary } from '../repository/media';
import type { LiveTopic, Topics } from '../repository/topics';
import { VideoHostFailure, type VideoHost } from './video-ports';
import { VideoService } from './video.service';

const actor = { doctorId: '00000000-0000-4000-8000-000000000001', traceId: 't' };
const yt = { origin: 'youtube', title: 'Mitral regurgitation murmur', licence: 'youtube-embed', credit: 'Video: Heart Sounds channel on YouTube', from: 'https://www.youtube.com/watch?v=abcdefghijk', retrievedAt: '2026-12-12' } as const;
const own = { origin: 'own', title: 'Lumbar puncture', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-12' } as const;
const transcript = 'A pansystolic murmur heard best at the apex, radiating to the axilla.';
const body = { provider: 'youtube', ref: 'abcdefghijk', title: 'MR murmur', durationSec: 258, transcript, captions: true, source: yt } as const;

class FakeLibrary implements MediaLibrary {
  rows = new Map<string, MediaRecord>();
  async byId(id: string) { return this.rows.get(id) ?? null; }
  async bySha(sha: string) { return [...this.rows.values()].find((r) => r.sha256 === sha) ?? null; }
  async create(r: Omit<MediaRecord, 'createdAt' | 'updatedAt'>, _a: unknown, now: Date) {
    if (this.rows.has(r.id) || [...this.rows.values()].some((x) => x.sha256 === r.sha256)) return false;
    this.rows.set(r.id, { ...r, createdAt: now, updatedAt: now });
    return true;
  }
  async markReady(id: string) {
    const r = this.rows.get(id);
    if (r?.status === 'processing') this.rows.set(id, { ...r, status: 'ready' });
  }
  async markUnavailable(id: string) {
    const r = this.rows.get(id);
    if (r?.status === 'processing') this.rows.set(id, { ...r, status: 'unavailable' });
  }
  async recut(id: string, failedRef: string, ref: string) {
    const r = this.rows.get(id);
    if (r?.status !== 'unavailable' || r.providerRef !== failedRef) return false;
    this.rows.set(id, { ...r, status: 'processing', providerRef: ref });
    return true;
  }
  async list() { return [...this.rows.values()]; }
  async heldPictures() { return []; }
  async heldVideos() { return []; }
}

/** A Stream-like host whose answers a test sets. */
class FakeHost implements VideoHost {
  readonly provider = 'cloudflare-stream' as const;
  facts$: { durationSec: number | null; ready: boolean; publicPlayback: boolean; failed?: boolean } | VideoHostFailure = { durationSec: 600, ready: true, publicPlayback: false };
  cuts: Array<{ ref: string; part: { from: number; to: number }; name: string }> = [];
  named = new Map<string, string>();
  removed: string[] = [];
  async clip(ref: string, part: { from: number; to: number }, name: string) {
    const uid = String(this.cuts.length + 1).padStart(32, 'c');
    this.cuts.push({ ref, part, name });
    this.named.set(name, uid);
    return { ref: uid };
  }
  async findClip(name: string) { return this.named.get(name) ?? null; }
  async remove(ref: string) { this.removed.push(ref); }
  async facts() {
    if (this.facts$ instanceof VideoHostFailure) throw this.facts$;
    return this.facts$;
  }
  async playback(_ref: string, _r: unknown, now: Date) {
    return { play: { kind: 'hls' as const, url: 'https://customer-x.cloudflarestream.com/tok/manifest/video.m3u8', expiresAt: new Date(now.getTime() + 3600_000).toISOString() }, poster: null };
  }
}

let library: FakeLibrary;
let store: MemoryStore;
let stream: FakeHost;
/** Live notes by slug, each pinning the videos listed. */
let notes: Record<string, { pins: Array<{ id: string; sha256: string }>; signedOff?: boolean }>;
const topics = {
  async live(slug: string): Promise<LiveTopic | null> {
    const n = notes[slug];
    if (!n) return null;
    const blocks = n.pins.map((video, i) => ({ type: 'video', id: `b-v${i}`, video }));
    return { slug, version: { signOff: n.signedOff === false ? null : { at: new Date() } }, document: { blocks } } as unknown as LiveTopic;
  },
} as unknown as Topics;
const svc = (s: MemoryStore | null = store) => new VideoService(library, s, { youtube: new YouTubeVideoHost(), 'cloudflare-stream': stream }, topics);
/** Puts a video in a live note, so a doctor may play it from there. */
const inNote = (m: { id: string; sha256: string }, slug = 'ie') => (notes[slug] = { pins: [...(notes[slug]?.pins ?? []), { id: m.id, sha256: m.sha256 }] });
const streamBody = { ...body, provider: 'cloudflare-stream', ref: 'a'.repeat(32), durationSec: 600, source: own } as const;

beforeEach(() => {
  library = new FakeLibrary();
  store = new MemoryStore();
  stream = new FakeHost();
  notes = {};
});

describe('VideoService.importVideo', () => {
  it('pins a YouTube video by a hash over host, id, length and transcript, and keeps the transcript', async () => {
    const m = await svc().importVideo('mr-murmur', body, actor);
    expect(m).toMatchObject({ id: 'mr-murmur', kind: 'video', status: 'ready', provider: 'youtube', providerRef: 'abcdefghijk', title: 'MR murmur', durationSec: 258, width: null });
    expect(m.sha256).toMatch(/^[0-9a-f]{64}$/);
    inNote(m);
    expect((await svc().transcript('ie', 'mr-murmur')).text).toBe(transcript);
    await expect(svc().transcript('other', 'mr-murmur')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
  it('answers a retry with the entry, and refuses a changed transcript under the same id', async () => {
    const a = await svc().importVideo('mr-murmur', body, actor);
    expect((await svc().importVideo('mr-murmur', body, actor)).sha256).toBe(a.sha256);
    await expect(svc().importVideo('mr-murmur', { ...body, transcript: transcript + ' Louder on expiration.' }, actor)).rejects.toMatchObject({ code: 'CONFLICT' });
    await expect(svc().importVideo('mr-murmur-2', body, actor)).rejects.toMatchObject({ code: 'CONFLICT' });
    expect((await svc().importVideo('mr-murmur-v2', { ...body, transcript: transcript + ' Louder on expiration.' }, actor)).id).toBe('mr-murmur-v2');
  });
  it('refuses a length the host disagrees with, and records a video the host is still encoding as processing', async () => {
    await expect(svc().importVideo('lp', { ...streamBody, durationSec: 640 }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    stream.facts$ = { durationSec: 601, ready: false, publicPlayback: false };
    expect((await svc().importVideo('lp', streamBody, actor)).status).toBe('processing');
  });
  it('refuses a Stream video anyone could play without our grant', async () => {
    stream.facts$ = { durationSec: 600, ready: true, publicPlayback: true };
    await expect(svc().importVideo('lp', streamBody, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });
  it('promotes a processing video once the host is ready: on a retried import or a play', async () => {
    stream.facts$ = { durationSec: 600, ready: false, publicPlayback: false };
    const m = await svc().importVideo('lp', streamBody, actor);
    inNote(m);
    expect((await svc().importVideo('lp', streamBody, actor)).status).toBe('processing');
    await expect(svc().play('ie', 'lp', {}, actor.doctorId)).rejects.toMatchObject({ code: 'VIDEO_NOT_READY' });
    stream.facts$ = { durationSec: 600, ready: true, publicPlayback: false };
    expect((await svc().play('ie', 'lp', {}, actor.doctorId)).play.kind).toBe('hls');
    expect(library.rows.get('lp')?.status).toBe('ready');
  });
  it('maps host failures: no such video is a validation error, a host down is DEPENDENCY_UNAVAILABLE', async () => {
    stream.facts$ = new VideoHostFailure('VIDEO_NOT_FOUND', 'x');
    await expect(svc().importVideo('lp', streamBody, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    stream.facts$ = new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', 'x');
    await expect(svc().importVideo('lp', streamBody, actor)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(library.rows.size).toBe(0);
  });
  it('answers DEPENDENCY_UNAVAILABLE for a host that is not set up, or without storage', async () => {
    await expect(svc().importVideo('v', { ...streamBody, provider: 'vimeo', ref: '123456789' }, actor)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    await expect(svc(null).importVideo('v', body, actor)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
  });
});

describe('VideoService.play', () => {
  it('grants a YouTube range on youtube-nocookie with the credit, clamping the end to the length', async () => {
    inNote(await svc().importVideo('mr-murmur', body, actor));
    const g = await svc().play('ie', 'mr-murmur', { start: 42, end: 9999 }, actor.doctorId);
    expect(g).toMatchObject({ id: 'mr-murmur', provider: 'youtube', start: 42, end: 258, credit: yt.credit, poster: 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg' });
    expect(g.play.kind).toBe('youtube');
    if (g.play.kind === 'youtube') {
      expect(g.play.embedUrl).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?/);
      expect(new URL(g.play.embedUrl).searchParams.get('start')).toBe('42');
      expect(new URL(g.play.embedUrl).searchParams.get('end')).toBe('258');
    }
  });
  it('grants an HLS link for our own recording, and refuses a start past the end or an unknown id', async () => {
    inNote(await svc().importVideo('lp', streamBody, actor));
    expect((await svc().play('ie', 'lp', {}, actor.doctorId)).play.kind).toBe('hls');
    await expect(svc().play('ie', 'lp', { start: 600 }, actor.doctorId)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().play('ie', 'nope', {}, actor.doctorId)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
  it('plays only from a live, signed-off note that pins this exact entry', async () => {
    const m = await svc().importVideo('mr-murmur', body, actor);
    await expect(svc().play('ie', 'mr-murmur', {}, actor.doctorId)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    notes.ie = { pins: [{ id: 'mr-murmur', sha256: 'f'.repeat(64) }] };
    await expect(svc().play('ie', 'mr-murmur', {}, actor.doctorId)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    notes.ie = { pins: [{ id: m.id, sha256: m.sha256 }], signedOff: false };
    await expect(svc().play('ie', 'mr-murmur', {}, actor.doctorId)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    notes.ie = { pins: [{ id: m.id, sha256: m.sha256 }] };
    expect((await svc().play('ie', 'mr-murmur', {}, actor.doctorId)).id).toBe('mr-murmur');
  });
  it('limits how many grants one doctor can ask for in ten minutes', async () => {
    inNote(await svc().importVideo('mr-murmur', body, actor));
    const s = svc();
    const t0 = new Date('2026-12-12T12:00:00Z');
    for (let i = 0; i < 60; i++) await s.play('ie', 'mr-murmur', {}, actor.doctorId, t0);
    await expect(s.play('ie', 'mr-murmur', {}, actor.doctorId, t0)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect((await s.play('ie', 'mr-murmur', {}, 'other-doctor', t0)).id).toBe('mr-murmur');
    expect((await s.play('ie', 'mr-murmur', {}, actor.doctorId, new Date(t0.getTime() + 11 * 60_000))).id).toBe('mr-murmur');
  });
});

describe('VideoService.poster', () => {
  it('answers the poster from a note without spending a play grant, and none while the host prepares it', async () => {
    inNote(await svc().importVideo('mr-murmur', body, actor));
    const s = svc();
    const t0 = new Date('2026-12-12T12:00:00Z');
    for (let i = 0; i < 60; i++) await s.play('ie', 'mr-murmur', {}, actor.doctorId, t0);
    expect(await s.poster('ie', 'mr-murmur', actor.doctorId, t0)).toEqual({ id: 'mr-murmur', poster: 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg', part: null });
    await expect(s.poster('nope', 'mr-murmur', actor.doctorId, t0)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('VideoService, a part of a lecture (R1-105)', () => {
  const lecture = { ...body, durationSec: 2880 } as const;
  const ytPart = { provider: 'youtube', title: 'MR murmur, the part', durationSec: 68, transcript, captions: true, source: yt, part: { of: 'lecture', from: 760, to: 828 } } as const;
  const streamLecture = { ...streamBody, durationSec: 2880 } as const;
  const streamPart = { ...ytPart, provider: 'cloudflare-stream', source: own, part: { of: 'lecture-s', from: 760, to: 828 } } as const;

  it('imports a YouTube part under its own id, on the lecture id, ready, with where it sits', async () => {
    await svc().importVideo('lecture', lecture, actor);
    const m = await svc().importVideo('mr-part', ytPart, actor);
    expect(m).toMatchObject({ status: 'ready', provider: 'youtube', providerRef: 'abcdefghijk', durationSec: 68, part: { of: 'lecture', from: 760, to: 828, sourceSec: 2880 } });
    expect((await svc().importVideo('mr-part', ytPart, actor)).sha256).toBe(m.sha256);
    await expect(svc().importVideo('mr-part-2', ytPart, actor)).rejects.toMatchObject({ code: 'CONFLICT' });
  });
  it('refuses a part of nothing, of a part, past the end, of another length or source, or on another host', async () => {
    await expect(svc().importVideo('p', ytPart, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await svc().importVideo('lecture', lecture, actor);
    await svc().importVideo('mr-part', ytPart, actor);
    await expect(svc().importVideo('p', { ...ytPart, part: { of: 'mr-part', from: 0, to: 10 }, durationSec: 10 }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().importVideo('p', { ...ytPart, part: { of: 'lecture', from: 2870, to: 2900 }, durationSec: 30 }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().importVideo('p', { ...ytPart, durationSec: 70 }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().importVideo('p', { ...ytPart, transcript: transcript + ' Other.', source: { ...yt, credit: 'Someone else' } }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().importVideo('p', { ...ytPart, provider: 'cloudflare-stream', source: own }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });
  it('cuts a Stream part once, after the transcript is kept, and adopts its cut on a retry after a lost reply', async () => {
    stream.facts$ = { durationSec: 2880, ready: true, publicPlayback: false };
    await svc().importVideo('lecture-s', streamLecture, actor);
    stream.facts$ = { durationSec: 68, ready: false, publicPlayback: false };
    const m = await svc().importVideo('lp-part', streamPart, actor);
    expect(m).toMatchObject({ status: 'processing', providerRef: stream.named.values().next().value, part: { of: 'lecture-s', from: 760, to: 828, sourceSec: 2880 } });
    expect(stream.cuts).toEqual([{ ref: 'a'.repeat(32), part: { from: 760, to: 828 }, name: expect.stringMatching(/^skillrx:lp-part:[0-9a-f]{16}$/) }]);
    library.rows.delete('lp-part'); // the reply was lost before the row: the retry finds the cut by its name
    expect((await svc().importVideo('lp-part', streamPart, actor)).providerRef).toBe(m.providerRef);
    expect(stream.cuts).toHaveLength(1);
  });
  it('check_video: ready once the host measures our length, unavailable when it gave up, else as it is', async () => {
    stream.facts$ = { durationSec: 2880, ready: true, publicPlayback: false };
    await svc().importVideo('lecture-s', streamLecture, actor);
    stream.facts$ = { durationSec: null, ready: false, publicPlayback: false };
    await svc().importVideo('lp-part', streamPart, actor);
    expect((await svc().check('lp-part')).status).toBe('processing');
    stream.facts$ = { durationSec: 75, ready: true, publicPlayback: false };
    await expect(svc().check('lp-part')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    stream.facts$ = { durationSec: 69, ready: true, publicPlayback: false };
    expect((await svc().check('lp-part')).status).toBe('ready');
    stream.facts$ = { durationSec: null, ready: false, publicPlayback: false };
    await svc().importVideo('lp-part-2', { ...streamPart, part: { of: 'lecture-s', from: 0, to: 68 } }, actor);
    stream.facts$ = { durationSec: null, ready: false, publicPlayback: false, failed: true };
    expect((await svc().check('lp-part-2')).status).toBe('unavailable');
  });
  it('plays a YouTube part inside its range in the lecture, and refuses an app that does not know parts', async () => {
    await svc().importVideo('lecture', lecture, actor);
    inNote(await svc().importVideo('mr-part', ytPart, actor));
    await expect(svc().play('ie', 'mr-part', {}, actor.doctorId)).rejects.toMatchObject({ code: 'VIDEO_NEEDS_UPDATE' });
    await expect(svc().poster('ie', 'mr-part', actor.doctorId)).rejects.toMatchObject({ code: 'VIDEO_NEEDS_UPDATE' });
    const at = async (r: { start?: number; end?: number }) => {
      const g = await svc().play('ie', 'mr-part', { ...r, parts: true }, actor.doctorId);
      if (g.play.kind !== 'youtube') throw new Error('expected youtube');
      const q = new URL(g.play.embedUrl).searchParams;
      return { start: g.start, end: g.end, host: [Number(q.get('start')), Number(q.get('end'))], part: g.part };
    };
    expect(await at({})).toEqual({ start: null, end: null, host: [760, 828], part: { from: 760, to: 828, sourceSec: 2880 } });
    expect(await at({ start: 12, end: 40 })).toMatchObject({ start: 12, end: 40, host: [772, 800] });
    expect((await at({ start: 60, end: 999 })).host).toEqual([820, 828]);
    await expect(svc().play('ie', 'mr-part', { start: 68, parts: true }, actor.doctorId)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(await svc().poster('ie', 'mr-part', actor.doctorId, new Date(), true)).toMatchObject({ part: { from: 760, to: 828, sourceSec: 2880 } });
  });
  it('cuts again a Stream part whose cut failed to encode, under its own name; check_video sees it unavailable', async () => {
    stream.facts$ = { durationSec: 2880, ready: true, publicPlayback: false };
    await svc().importVideo('lecture-s', streamLecture, actor);
    stream.facts$ = { durationSec: null, ready: false, publicPlayback: false, failed: true };
    const first = await svc().importVideo('lp-part', streamPart, actor);
    expect((await svc().check('lp-part')).status).toBe('unavailable');
    stream.facts$ = { durationSec: null, ready: false, publicPlayback: false };
    const again = await svc().importVideo('lp-part', streamPart, actor);
    expect(again).toMatchObject({ status: 'processing', sha256: first.sha256 });
    expect(again.providerRef).not.toBe(first.providerRef);
    expect(stream.cuts.map((c) => c.name)).toEqual([expect.stringMatching(/^skillrx:lp-part:[0-9a-f]{16}$/), expect.stringMatching(/^skillrx:lp-part:[0-9a-f]{16}:after-/)]);
    expect((await svc().importVideo('lp-part', streamPart, actor)).providerRef).toBe(again.providerRef);
    expect(stream.cuts).toHaveLength(2);
  });
  it('deletes its own cut when another import of the same part won the race, and answers the winner', async () => {
    stream.facts$ = { durationSec: 2880, ready: true, publicPlayback: false };
    await svc().importVideo('lecture-s', streamLecture, actor);
    stream.facts$ = { durationSec: null, ready: false, publicPlayback: false };
    const real = library.create.bind(library);
    library.create = async (r, a, now) => {
      await real({ ...r, providerRef: 'f'.repeat(32) }, a, now); // the other import landed first, with its own cut
      return false;
    };
    const m = await svc().importVideo('lp-part', streamPart, actor);
    expect(m.providerRef).toBe('f'.repeat(32));
    expect(stream.removed).toEqual([stream.named.values().next().value]);
  });
  it('answers a retry before checking the lecture again', async () => {
    await svc().importVideo('lecture', lecture, actor);
    const m = await svc().importVideo('mr-part', ytPart, actor);
    library.rows.delete('lecture');
    expect((await svc().importVideo('mr-part', ytPart, actor)).sha256).toBe(m.sha256);
  });
  it('plays a Stream part from its own start, to any app', async () => {
    stream.facts$ = { durationSec: 2880, ready: true, publicPlayback: false };
    await svc().importVideo('lecture-s', streamLecture, actor);
    stream.facts$ = { durationSec: 68, ready: true, publicPlayback: false };
    inNote(await svc().importVideo('lp-part', streamPart, actor));
    const g = await svc().play('ie', 'lp-part', { start: 5 }, actor.doctorId);
    expect(g).toMatchObject({ start: 5, play: { kind: 'hls' }, part: { from: 760, to: 828, sourceSec: 2880 } });
  });
});
