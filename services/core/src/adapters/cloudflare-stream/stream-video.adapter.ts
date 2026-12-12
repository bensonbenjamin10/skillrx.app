import { type VideoFacts, type VideoHost, VideoHostFailure, type VideoPlayback } from '../../modules/content';
import { hostJson } from '../web/video-host-json';

/**
 * Cloudflare Stream through its REST API (fetch, no SDK). Videos require signed urls: each grant asks Stream for a
 * token that expires (`POST /accounts/{id}/stream/{uid}/token`), and the player loads HLS from the customer subdomain.
 * https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/
 */
const API = 'https://api.cloudflare.com/client/v4/accounts';
/** A grant lasts long enough to watch a 4-hour lecture once, and no longer. */
const TOKEN_SECONDS = 5 * 60 * 60;

export interface StreamConfig {
  accountId: string;
  apiToken: string;
  /** The `customer-<code>` part of the account's Stream subdomain. */
  customerCode: string;
}

interface StreamVideo {
  result?: { duration?: number; readyToStream?: boolean };
}
interface StreamToken {
  result?: { token?: string };
}

export class StreamVideoHost implements VideoHost {
  readonly provider = 'cloudflare-stream' as const;

  constructor(
    private readonly cfg: StreamConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async facts(ref: string): Promise<VideoFacts> {
    const body = (await hostJson(this.fetchImpl, `${API}/${this.cfg.accountId}/stream/${encodeURIComponent(ref)}`, { headers: this.auth() })) as StreamVideo;
    const d = body.result?.duration;
    return { durationSec: typeof d === 'number' && d > 0 ? Math.round(d) : null, ready: body.result?.readyToStream === true };
  }

  async playback(ref: string, range: { start?: number; end?: number }, now: Date): Promise<VideoPlayback> {
    const exp = Math.floor(now.getTime() / 1000) + TOKEN_SECONDS;
    const body = (await hostJson(this.fetchImpl, `${API}/${this.cfg.accountId}/stream/${encodeURIComponent(ref)}/token`, {
      method: 'POST',
      headers: { ...this.auth(), 'content-type': 'application/json' },
      body: JSON.stringify({ exp, downloadable: false }),
    })) as StreamToken;
    const token = body.result?.token;
    if (!token) throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', 'Stream sent no token');
    const base = `https://customer-${this.cfg.customerCode}.cloudflarestream.com/${token}`;
    const t = range.start !== undefined ? `?time=${range.start}s` : '';
    return {
      play: { kind: 'hls', url: `${base}/manifest/video.m3u8`, expiresAt: new Date(exp * 1000).toISOString() },
      poster: `${base}/thumbnails/thumbnail.jpg${t}`,
    };
  }

  private auth(): Record<string, string> {
    return { authorization: `Bearer ${this.cfg.apiToken}` };
  }
}
