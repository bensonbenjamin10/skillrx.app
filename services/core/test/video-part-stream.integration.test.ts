import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { YouTubeVideoHost } from '../src/adapters/youtube/youtube-video.adapter';
import { VIDEO_HOSTS, type VideoFacts, type VideoHost } from '../src/modules/content';
import { buildTestApp } from '../src/test-app';

// A part of our own recording on Cloudflare Stream (R1-105, ADR-0027), against real Postgres: cut at import and kept
// processing, checked until ready, a cut that failed to encode made unavailable and cut again. Only the host is a
// stand-in (Stream is a vendor behind its port); every row is written and read by the real repositories.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

/** Stream as the test sets it: facts per uid, and every cut it was asked for. */
class StandInStream implements VideoHost {
  readonly provider = 'cloudflare-stream' as const;
  facts$ = new Map<string, VideoFacts>();
  cuts: Array<{ ref: string; name: string }> = [];
  named = new Map<string, string>();
  async facts(ref: string): Promise<VideoFacts> {
    return this.facts$.get(ref) ?? { durationSec: null, ready: false, publicPlayback: false };
  }
  async playback(_ref: string, _r: unknown, now: Date) {
    return { play: { kind: 'hls' as const, url: 'https://customer-x.cloudflarestream.com/t/manifest/video.m3u8', expiresAt: new Date(now.getTime() + 3600_000).toISOString() }, poster: null };
  }
  async clip(ref: string, _p: { from: number; to: number }, name: string) {
    const uid = (this.cuts.length + 1).toString(16).padStart(32, 'e');
    this.cuts.push({ ref, name });
    this.named.set(name, uid);
    return { ref: uid };
  }
  async findClip(name: string) {
    return this.named.get(name) ?? null;
  }
}

const run = String(Date.now()).slice(-8);
const adminPhone = `+9195${run}`;
const own = { origin: 'own', title: 'Lumbar puncture lecture', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-14' };
const lectureUid = 'd'.repeat(32);
const lecture = `lp-lecture-${run}`;
const id = `lp-part-${run}`;
const part = { provider: 'cloudflare-stream', title: 'The needle angle', durationSec: 68, transcript: `Aim at the umbilicus, bevel up (run ${run}).`, captions: true, source: own, part: { of: lecture, from: 760, to: 828 } };
const stream = new StandInStream();

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';

const call = async (method: 'GET' | 'POST' | 'PUT', path: string, payload?: unknown) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: payload as object | undefined, headers: { authorization: `Bearer ${admin}` } });
  return { status: res.statusCode, json: (res.headers['content-type']?.includes('json') ? res.json() : {}) as Json };
};
const row = async () => (await sql`select status, provider_ref, part_of, part_from, part_to, source_duration_sec from content.media where id = ${id}`)[0];

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] }, [{ token: VIDEO_HOSTS, value: { youtube: new YouTubeVideoHost(), 'cloudflare-stream': stream } }]);
  await call('POST', '/v1/auth/start', { phone: adminPhone });
  const res = await app.getHttpAdapter().getInstance().inject({ method: 'POST', url: '/v1/auth/verify', payload: { phone: adminPhone, code: '000000', termsVersion: TERMS_VERSION } });
  admin = res.json().accessToken as string;
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a part of our own Stream recording', () => {
  it('is cut at import and kept processing, with where it sits', async () => {
    stream.facts$.set(lectureUid, { durationSec: 2880, ready: true, publicPlayback: false });
    expect((await call('PUT', `/v1/admin/media/videos/${lecture}`, { provider: 'cloudflare-stream', ref: lectureUid, title: 'LP lecture', durationSec: 2880, transcript: `The whole lumbar puncture lecture (run ${run}).`, captions: true, source: own })).status).toBe(200);
    const a = await call('PUT', `/v1/admin/media/videos/${id}`, part);
    expect(a.status).toBe(200);
    expect(stream.cuts).toEqual([{ ref: lectureUid, name: expect.stringMatching(new RegExp(`^skillrx:${id}:[0-9a-f]{16}$`)) }]);
    expect(await row()).toEqual({ status: 'processing', provider_ref: a.json.providerRef, part_of: lecture, part_from: 760, part_to: 828, source_duration_sec: 2880 });
    expect((await call('PUT', `/v1/admin/media/videos/${id}`, part)).json.providerRef).toBe(a.json.providerRef);
    expect(stream.cuts).toHaveLength(1);
  });
  it('check_video: unavailable when the encode failed; a re-import cuts again under its own name', async () => {
    const failed = (await row())!.provider_ref as string;
    stream.facts$.set(failed, { durationSec: null, ready: false, publicPlayback: false, failed: true });
    expect((await call('POST', `/v1/admin/media/videos/${id}/check`)).json.status).toBe('unavailable');
    expect((await row())!.status).toBe('unavailable');
    const again = await call('PUT', `/v1/admin/media/videos/${id}`, part);
    expect(again.json.status).toBe('processing');
    expect(again.json.providerRef).not.toBe(failed);
    expect(stream.cuts[1]!.name).toMatch(/:after-/);
    expect((await row())!.provider_ref).toBe(again.json.providerRef);
  });
  it('check_video: stays processing on another length, ready once the host measures ours', async () => {
    const ref = (await row())!.provider_ref as string;
    stream.facts$.set(ref, { durationSec: 90, ready: true, publicPlayback: false });
    expect((await call('POST', `/v1/admin/media/videos/${id}/check`)).status).toBe(400);
    expect((await row())!.status).toBe('processing');
    stream.facts$.set(ref, { durationSec: 69, ready: true, publicPlayback: false });
    expect((await call('POST', `/v1/admin/media/videos/${id}/check`)).json.status).toBe('ready');
    expect((await row())!.status).toBe('ready');
  });
  it('the database refuses a row with only some of a part', async () => {
    await expect(sql`update content.media set part_to = null where id = ${id}`).rejects.toThrow(/media_part_ck/);
  });
});
