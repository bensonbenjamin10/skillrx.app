import { createPrivateKey, createSign, type KeyObject } from 'node:crypto';
import { VIDEO_REF } from '@skillrx/contracts';
import { type VideoFacts, type VideoHost, VideoHostFailure, type VideoPlayback } from '../../modules/content';
import { hostJson } from '../web/video-host-json';

/**
 * Cloudflare Stream through its REST API (fetch, no SDK). Videos require signed urls: each grant is a token we sign
 * ourselves with the account's Stream signing key (RS256, no call to Cloudflare per play; the `/token` endpoint is for
 * under 1,000 tokens a day), and the player loads HLS from the customer subdomain. The API token is used only at
 * import, to read the video's length, readiness and whether it requires signed urls.
 * https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/
 */
const API = 'https://api.cloudflare.com/client/v4/accounts';
/** A grant lasts long enough to watch a 4-hour lecture once, and no longer. */
const TOKEN_SECONDS = 5 * 60 * 60;

export interface StreamConfig {
  accountId: string;
  apiToken: string;
  /** The `<code>` in customer-<code>.cloudflarestream.com. */
  customerCode: string;
  /** The signing key's id and its private key as Cloudflare gives it (`pem`: a base64-encoded PEM). */
  signingKeyId: string;
  signingKeyPem: string;
}

interface StreamVideo {
  result?: { duration?: number; readyToStream?: boolean; requireSignedURLs?: boolean; status?: { state?: string } };
}
interface StreamClip {
  result?: { uid?: string };
}
interface StreamList {
  result?: Array<{ uid?: string; created?: string; meta?: { name?: string } }>;
}

const b64url = (v: Buffer | string): string => Buffer.from(v).toString('base64url');

export class StreamVideoHost implements VideoHost {
  readonly provider = 'cloudflare-stream' as const;
  private readonly key: KeyObject;

  constructor(
    private readonly cfg: StreamConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.key = createPrivateKey(Buffer.from(cfg.signingKeyPem, 'base64').toString('utf8'));
  }

  async facts(ref: string): Promise<VideoFacts> {
    this.check(ref);
    const body = (await hostJson(this.fetchImpl, `${API}/${this.cfg.accountId}/stream/${ref}`, { headers: { authorization: `Bearer ${this.cfg.apiToken}` } })) as StreamVideo;
    const d = body.result?.duration;
    return {
      durationSec: typeof d === 'number' && d > 0 ? Math.round(d) : null,
      ready: body.result?.readyToStream === true,
      publicPlayback: body.result?.requireSignedURLs !== true,
      failed: body.result?.status?.state === 'error',
    };
  }

  /** A clip is a new Stream video (https://developers.cloudflare.com/stream/edit-videos/video-clipping/), signed urls on. */
  async clip(ref: string, part: { from: number; to: number }, name: string): Promise<{ ref: string }> {
    this.check(ref);
    const body = (await hostJson(this.fetchImpl, `${API}/${this.cfg.accountId}/stream/clip`, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.cfg.apiToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ clippedFromVideoUID: ref, startTimeSeconds: part.from, endTimeSeconds: part.to, requireSignedURLs: true, meta: { name } }),
    })) as StreamClip;
    const uid = body.result?.uid;
    if (!uid || !VIDEO_REF['cloudflare-stream'].test(uid)) throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', 'Stream answered the clip without a video id');
    return { ref: uid };
  }

  async findClip(name: string): Promise<string | null> {
    // `video_name` is Stream's exact match on meta.name (not `search`, a slow partial match that large libraries may refuse).
    const q = new URLSearchParams({ video_name: name });
    const body = (await hostJson(this.fetchImpl, `${API}/${this.cfg.accountId}/stream?${q.toString()}`, { headers: { authorization: `Bearer ${this.cfg.apiToken}` } })) as StreamList;
    // Keep only this exact name, newest first.
    const hits = (body.result ?? []).filter((v) => v.meta?.name === name && v.uid && VIDEO_REF['cloudflare-stream'].test(v.uid));
    hits.sort((a, b) => (b.created ?? '').localeCompare(a.created ?? ''));
    return hits[0]?.uid ?? null;
  }

  /** Stream's DELETE answers 200 with no JSON body promised: only the status is read. */
  async remove(ref: string): Promise<void> {
    this.check(ref);
    let res: Response;
    try {
      res = await this.fetchImpl(`${API}/${this.cfg.accountId}/stream/${ref}`, { method: 'DELETE', headers: { authorization: `Bearer ${this.cfg.apiToken}` }, signal: AbortSignal.timeout(10_000) });
    } catch {
      throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', 'the video host could not be reached');
    }
    if (!res.ok && res.status !== 404) throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', `the video host answered ${res.status}`);
  }

  async playback(ref: string, range: { start?: number; end?: number }, now: Date): Promise<VideoPlayback> {
    this.check(ref);
    const exp = Math.floor(now.getTime() / 1000) + TOKEN_SECONDS;
    const token = this.sign({ sub: ref, kid: this.cfg.signingKeyId, exp, nbf: Math.floor(now.getTime() / 1000) - 60, downloadable: false });
    const base = `https://customer-${this.cfg.customerCode}.cloudflarestream.com/${token}`;
    const t = range.start !== undefined ? `?time=${range.start}s` : '';
    return {
      play: { kind: 'hls', url: `${base}/manifest/video.m3u8`, expiresAt: new Date(exp * 1000).toISOString() },
      poster: `${base}/thumbnails/thumbnail.jpg${t}`,
    };
  }

  /** An RS256 JWT with the signing key's id in the header, as Stream expects. */
  private sign(claims: Record<string, unknown>): string {
    const head = b64url(JSON.stringify({ alg: 'RS256', kid: this.cfg.signingKeyId }));
    const body = b64url(JSON.stringify(claims));
    const sig = createSign('RSA-SHA256').update(`${head}.${body}`).sign(this.key);
    return `${head}.${body}.${b64url(sig)}`;
  }

  private check(ref: string): void {
    if (!VIDEO_REF['cloudflare-stream'].test(ref)) throw new VideoHostFailure('VIDEO_NOT_FOUND', 'not a Stream video uid');
  }
}
