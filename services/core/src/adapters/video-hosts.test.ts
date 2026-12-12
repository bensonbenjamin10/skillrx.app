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
    expect(await host.facts('123456789')).toEqual({ durationSec: 312, ready: true });
    const p = await host.playback('123456789', {}, now);
    expect(p).toEqual({ play: { kind: 'hls', url: 'https://player.vimeo.com/play/1/hls.m3u8', expiresAt: '2026-12-12T13:00:00.000Z' }, poster: 'https://i.vimeocdn.com/a_1920' });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.vimeo.com/videos/123456789?fields=duration,status,play,pictures.sizes');
    expect(init.headers).toMatchObject({ authorization: 'bearer tok' });
  });
  it('falls back to the widest progressive file, and refuses when there is no play link', async () => {
    const f = fake(reply(200, { play: { progressive: [{ link: 'https://x/360.mp4', width: 640 }, { link: 'https://x/1080.mp4', width: 1920 }] } }), reply(200, { duration: 5 }));
    const host = new VimeoVideoHost('tok', f as unknown as typeof fetch);
    expect((await host.playback('123456789', {}, now)).play).toMatchObject({ url: 'https://x/1080.mp4' });
    await expect(host.playback('123456789', {}, now)).rejects.toMatchObject({ code: 'VIDEO_HOST_REJECTED' });
  });
  it('maps 404, 401, 5xx and a network error to typed failures', async () => {
    const host = new VimeoVideoHost('tok', fake(reply(404, {}), reply(401, {}), reply(503, {}), new TypeError('fetch failed')) as unknown as typeof fetch);
    await expect(host.facts('1')).rejects.toMatchObject({ code: 'VIDEO_NOT_FOUND' });
    await expect(host.facts('1')).rejects.toMatchObject({ code: 'VIDEO_HOST_REJECTED' });
    await expect(host.facts('1')).rejects.toMatchObject({ code: 'VIDEO_HOST_UNAVAILABLE' });
    await expect(host.facts('1')).rejects.toMatchObject({ code: 'VIDEO_HOST_UNAVAILABLE' });
  });
});

describe('StreamVideoHost', () => {
  const cfg = { accountId: 'acc', apiToken: 'cf', customerCode: 'abc123' };
  it('reads the length and readiness, and signs a token for each grant', async () => {
    const f = fake(reply(200, { result: { duration: 600.4, readyToStream: true } }), reply(200, { result: { token: 'TOKEN' } }));
    const host = new StreamVideoHost(cfg, f as unknown as typeof fetch);
    expect(await host.facts('u'.repeat(32))).toEqual({ durationSec: 600, ready: true });
    const p = await host.playback('u'.repeat(32), { start: 42 }, now);
    expect(p.play).toEqual({ kind: 'hls', url: 'https://customer-abc123.cloudflarestream.com/TOKEN/manifest/video.m3u8', expiresAt: '2026-12-12T17:00:00.000Z' });
    expect(p.poster).toBe('https://customer-abc123.cloudflarestream.com/TOKEN/thumbnails/thumbnail.jpg?time=42s');
    const [url, init] = f.mock.calls[1] as unknown as [string, RequestInit];
    expect(url).toBe(`https://api.cloudflare.com/client/v4/accounts/acc/stream/${'u'.repeat(32)}/token`);
    expect(init.headers).toMatchObject({ authorization: 'Bearer cf' });
    expect(JSON.parse(init.body as string)).toEqual({ exp: Math.floor(now.getTime() / 1000) + 5 * 3600, downloadable: false });
  });
  it('says a video still encoding is not ready (duration -1)', async () => {
    const host = new StreamVideoHost(cfg, fake(reply(200, { result: { duration: -1, readyToStream: false } })) as unknown as typeof fetch);
    expect(await host.facts('u'.repeat(32))).toEqual({ durationSec: null, ready: false });
  });
});

describe('YouTubeVideoHost', () => {
  it('needs no network and escapes nothing it should not', async () => {
    const p = await new YouTubeVideoHost().playback('abc_DEF-123', {});
    expect(p.play).toMatchObject({ kind: 'youtube', videoId: 'abc_DEF-123' });
    if (p.play.kind === 'youtube') expect(new URL(p.play.embedUrl).searchParams.has('start')).toBe(false);
  });
});
