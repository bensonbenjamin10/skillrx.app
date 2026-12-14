import { generateKeyPairSync, verify } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { StreamVideoHost } from './cloudflare-stream/stream-video.adapter';
import { YouTubeVideoHost } from './youtube/youtube-video.adapter';
import { VimeoVideoHost } from './vimeo/vimeo-video.adapter';

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const fake = (...res: Array<Response | Error>) => {
  const f = vi.fn(async () => {
    const r = res.shift()!;
    if (r instanceof Error) throw r;
    return r;
  });
  return f;
};
const now = new Date('2026-12-12T12:00:00Z');

describe('VimeoVideoHost', () => {
  it('reads the length and plays HLS first, with the largest poster', async () => {
    const video = { duration: 312, status: 'available', play: { hls: { link: 'https://player.vimeo.com/play/1/hls.m3u8', link_expiration_time: '2026-12-12T13:00:00Z' }, progressive: [{ link: 'https://x/360.mp4', width: 640 }] }, pictures: { sizes: [{ width: 640, link: 'https://i.vimeocdn.com/a_640' }, { width: 1920, link: 'https://i.vimeocdn.com/a_1920' }] } };
    const f = fake(reply(200, video), reply(200, video));
    const host = new VimeoVideoHost('tok', f as unknown as typeof fetch);
    expect(await host.facts('123456789')).toEqual({ durationSec: 312, ready: true, publicPlayback: false });
    const p = await host.playback('123456789', {}, now);
    expect(p).toEqual({ play: { kind: 'hls', url: 'https://player.vimeo.com/play/1/hls.m3u8', expiresAt: '2026-12-12T13:00:00.000Z' }, poster: 'https://i.vimeocdn.com/a_1920' });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.vimeo.com/videos/123456789?fields=duration,status,play,pictures.sizes');
    expect(init.headers).toMatchObject({ authorization: 'bearer tok' });
  });
  it('falls back to the widest progressive file as a file, and refuses when there is no play link', async () => {
    const f = fake(reply(200, { play: { progressive: [{ link: 'https://x/360.mp4', width: 640 }, { link: 'https://x/1080.mp4', width: 1920 }] } }), reply(200, { duration: 5 }));
    const host = new VimeoVideoHost('tok', f as unknown as typeof fetch);
    expect((await host.playback('123456789', {}, now)).play).toMatchObject({ kind: 'file', url: 'https://x/1080.mp4' });
    await expect(host.playback('987654321', {}, now)).rejects.toMatchObject({ code: 'VIDEO_HOST_REJECTED' });
  });
  it('reuses a play link until shortly before it expires, without asking Vimeo again', async () => {
    const video = { play: { hls: { link: 'https://player.vimeo.com/a.m3u8', link_expiration_time: '2026-12-12T13:00:00Z' } } };
    const f = fake(reply(200, video), reply(200, { ...video, play: { hls: { link: 'https://player.vimeo.com/b.m3u8', link_expiration_time: '2026-12-12T14:00:00Z' } } }));
    const host = new VimeoVideoHost('tok', f as unknown as typeof fetch);
    await host.playback('123456789', {}, now);
    expect((await host.playback('123456789', {}, new Date('2026-12-12T12:30:00Z'))).play).toMatchObject({ url: 'https://player.vimeo.com/a.m3u8' });
    expect(f).toHaveBeenCalledTimes(1);
    expect((await host.playback('123456789', {}, new Date('2026-12-12T12:50:00Z'))).play).toMatchObject({ url: 'https://player.vimeo.com/b.m3u8' });
  });
  it('refuses an id that is not a Vimeo number before any call', async () => {
    const f = fake();
    await expect(new VimeoVideoHost('tok', f as unknown as typeof fetch).facts('../me')).rejects.toMatchObject({ code: 'VIDEO_NOT_FOUND' });
    expect(f).not.toHaveBeenCalled();
  });
  it('maps 404, 401, 5xx and a network error to typed failures', async () => {
    const host = new VimeoVideoHost('tok', fake(reply(404, {}), reply(401, {}), reply(503, {}), new TypeError('fetch failed')) as unknown as typeof fetch);
    await expect(host.facts('123456789')).rejects.toMatchObject({ code: 'VIDEO_NOT_FOUND' });
    await expect(host.facts('123456789')).rejects.toMatchObject({ code: 'VIDEO_HOST_REJECTED' });
    await expect(host.facts('123456789')).rejects.toMatchObject({ code: 'VIDEO_HOST_UNAVAILABLE' });
    await expect(host.facts('123456789')).rejects.toMatchObject({ code: 'VIDEO_HOST_UNAVAILABLE' });
  });
});

describe('StreamVideoHost', () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pem = Buffer.from(privateKey.export({ type: 'pkcs1', format: 'pem' }) as string).toString('base64');
  const cfg = { accountId: 'acc', apiToken: 'cf', customerCode: 'abc123', signingKeyId: 'kid1', signingKeyPem: pem };
  const uid = 'a'.repeat(32);
  it('reads the length, readiness and whether it needs signed urls with the API token', async () => {
    const f = fake(reply(200, { result: { duration: 600.4, readyToStream: true, requireSignedURLs: true } }));
    const host = new StreamVideoHost(cfg, f as unknown as typeof fetch);
    expect(await host.facts(uid)).toEqual({ durationSec: 600, ready: true, publicPlayback: false, failed: false });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://api.cloudflare.com/client/v4/accounts/acc/stream/${uid}`);
    expect(init.headers).toMatchObject({ authorization: 'Bearer cf' });
  });
  it('signs each grant locally (RS256, the key id, 5 hours), with no call to Cloudflare', async () => {
    const f = fake();
    const p = await new StreamVideoHost(cfg, f as unknown as typeof fetch).playback(uid, { start: 42 }, now);
    expect(f).not.toHaveBeenCalled();
    if (p.play.kind !== 'hls') throw new Error('expected hls');
    const token = /cloudflarestream\.com\/([^/]+)\/manifest\/video\.m3u8$/.exec(p.play.url)![1]!;
    expect(p.play.url).toBe(`https://customer-abc123.cloudflarestream.com/${token}/manifest/video.m3u8`);
    expect(p.play.expiresAt).toBe('2026-12-12T17:00:00.000Z');
    expect(p.poster).toBe(`https://customer-abc123.cloudflarestream.com/${token}/thumbnails/thumbnail.jpg?time=42s`);
    const [h, b, sig] = token.split('.') as [string, string, string];
    expect(JSON.parse(Buffer.from(h, 'base64url').toString())).toEqual({ alg: 'RS256', kid: 'kid1' });
    expect(JSON.parse(Buffer.from(b, 'base64url').toString())).toMatchObject({ sub: uid, kid: 'kid1', exp: Math.floor(now.getTime() / 1000) + 5 * 3600, downloadable: false });
    expect(verify('RSA-SHA256', Buffer.from(`${h}.${b}`), publicKey, Buffer.from(sig, 'base64url'))).toBe(true);
  });
  it('says a video still encoding is not ready (duration -1), and one without signed urls is public', async () => {
    const host = new StreamVideoHost(cfg, fake(reply(200, { result: { duration: -1, readyToStream: false } })) as unknown as typeof fetch);
    expect(await host.facts(uid)).toEqual({ durationSec: null, ready: false, publicPlayback: true, failed: false });
  });
  it('says an encode that failed has failed', async () => {
    const host = new StreamVideoHost(cfg, fake(reply(200, { result: { duration: -1, readyToStream: false, requireSignedURLs: true, status: { state: 'error' } } })) as unknown as typeof fetch);
    expect((await host.facts(uid)).failed).toBe(true);
  });
  it('cuts a part as a new video with signed urls and its name, and finds a cut by its exact name, newest first', async () => {
    const clipUid = 'b'.repeat(32);
    const f = fake(reply(200, { result: { uid: clipUid } }));
    const host = new StreamVideoHost(cfg, f as unknown as typeof fetch);
    expect(await host.clip(uid, { from: 760, to: 828 }, 'skillrx:mr-clip:0123')).toEqual({ ref: clipUid });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/acc/stream/clip');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ clippedFromVideoUID: uid, startTimeSeconds: 760, endTimeSeconds: 828, requireSignedURLs: true, meta: { name: 'skillrx:mr-clip:0123' } });
    const list = { result: [
      { uid: 'c'.repeat(32), created: '2026-12-14T10:00:00Z', meta: { name: 'skillrx:mr-clip:0123-old' } },
      { uid: 'd'.repeat(32), created: '2026-12-14T09:00:00Z', meta: { name: 'skillrx:mr-clip:0123' } },
      { uid: clipUid, created: '2026-12-14T11:00:00Z', meta: { name: 'skillrx:mr-clip:0123' } },
    ] };
    const g = fake(reply(200, list));
    expect(await new StreamVideoHost(cfg, g as unknown as typeof fetch).findClip('skillrx:mr-clip:0123')).toBe(clipUid);
    expect((g.mock.calls[0] as unknown as [string])[0]).toBe('https://api.cloudflare.com/client/v4/accounts/acc/stream?video_name=skillrx%3Amr-clip%3A0123');
    expect(await new StreamVideoHost(cfg, fake(reply(200, { result: [] })) as unknown as typeof fetch).findClip('x')).toBeNull();
  });
  it('refuses a clip answer without a video id', async () => {
    const host = new StreamVideoHost(cfg, fake(reply(200, { result: {} })) as unknown as typeof fetch);
    await expect(host.clip(uid, { from: 0, to: 10 }, 'n')).rejects.toMatchObject({ code: 'VIDEO_HOST_UNAVAILABLE' });
  });
});

describe('YouTubeVideoHost', () => {
  it('needs no network, and refuses an id that is not a YouTube id', async () => {
    const p = await new YouTubeVideoHost().playback('abc_DEF-123', {});
    expect(p.play).toMatchObject({ kind: 'youtube', videoId: 'abc_DEF-123' });
    if (p.play.kind === 'youtube') expect(new URL(p.play.embedUrl).searchParams.has('start')).toBe(false);
    await expect(new YouTubeVideoHost().playback('abc"><x', {})).rejects.toMatchObject({ code: 'VIDEO_NOT_FOUND' });
  });
});
