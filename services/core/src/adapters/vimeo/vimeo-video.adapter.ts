import { type VideoFacts, type VideoHost, VideoHostFailure, type VideoPlayback } from '../../modules/content';
import { hostJson } from '../web/video-host-json';

/**
 * Vimeo through its REST API (fetch, no SDK), as Medico plays its lectures: `GET /videos/{id}?fields=…` with our
 * access token answers short-lived play links (HLS first, else the best progressive file) and the poster sizes.
 * Needs a plan that exposes `play` (Vimeo Advanced or above). https://developer.vimeo.com/api/reference/videos
 */
const API = 'https://api.vimeo.com/videos';
const FIELDS = 'duration,status,play,pictures.sizes';

interface VimeoLink {
  link?: string;
  link_expiration_time?: string;
  width?: number;
}
interface VimeoVideo {
  duration?: number;
  status?: string;
  play?: { hls?: VimeoLink; progressive?: VimeoLink[] };
  pictures?: { sizes?: { width?: number; link?: string }[] };
}

export class VimeoVideoHost implements VideoHost {
  readonly provider = 'vimeo' as const;

  constructor(
    private readonly accessToken: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async facts(ref: string): Promise<VideoFacts> {
    const v = await this.video(ref);
    return { durationSec: typeof v.duration === 'number' && v.duration > 0 ? Math.round(v.duration) : null, ready: v.status === 'available' };
  }

  async playback(ref: string, _range: { start?: number; end?: number }, now: Date): Promise<VideoPlayback> {
    const v = await this.video(ref);
    const hls = v.play?.hls?.link ? v.play.hls : undefined;
    const best = [...(v.play?.progressive ?? [])].filter((p) => p.link).sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0];
    const pick = hls ?? best;
    if (!pick?.link) throw new VideoHostFailure('VIDEO_HOST_REJECTED', 'Vimeo gave no play link (the plan may not expose files)');
    const expires = pick.link_expiration_time ? new Date(pick.link_expiration_time) : new Date(now.getTime() + 60 * 60 * 1000);
    const poster = [...(v.pictures?.sizes ?? [])].filter((s) => s.link).sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.link ?? null;
    return { play: { kind: 'hls', url: pick.link, expiresAt: expires.toISOString() }, poster };
  }

  private async video(ref: string): Promise<VimeoVideo> {
    return (await hostJson(this.fetchImpl, `${API}/${encodeURIComponent(ref)}?fields=${FIELDS}`, {
      headers: { authorization: `bearer ${this.accessToken}`, accept: 'application/vnd.vimeo.*+json;version=3.4' },
    })) as VimeoVideo;
  }
}
