import { VIDEO_REF } from '@skillrx/contracts';
import { type VideoFacts, type VideoHost, VideoHostFailure, type VideoPlayback } from '../../modules/content';
import { hostJson } from '../web/video-host-json';

/**
 * Vimeo through its REST API (fetch, no SDK), as Medico plays its lectures: `GET /videos/{id}?fields=…` with our
 * access token answers short-lived play links (HLS first, else the best progressive file) and the poster sizes.
 * Needs a plan that exposes `play` (Vimeo Advanced or above). Play links are kept per video until shortly before they
 * expire, so plays do not spend Vimeo's hourly API limit. https://developer.vimeo.com/api/reference/videos
 */
/** A cached play link is used until this long before it expires. */
const REUSE_MARGIN_MS = 15 * 60 * 1000;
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
  private readonly cache = new Map<string, VideoPlayback>();

  constructor(
    private readonly accessToken: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async facts(ref: string): Promise<VideoFacts> {
    const v = await this.video(ref);
    // Vimeo's privacy (embed domains, hidden from vimeo.com) is set in Vimeo for the account; the play links are short-lived.
    return { durationSec: typeof v.duration === 'number' && v.duration > 0 ? Math.round(v.duration) : null, ready: v.status === 'available', publicPlayback: false };
  }

  async playback(ref: string, _range: { start?: number; end?: number }, now: Date): Promise<VideoPlayback> {
    const kept = this.cache.get(ref);
    if (kept && new Date(kept.play.kind === 'youtube' ? 0 : kept.play.expiresAt).getTime() - REUSE_MARGIN_MS > now.getTime()) return kept;
    const v = await this.video(ref);
    const hls = v.play?.hls?.link ? v.play.hls : undefined;
    const best = [...(v.play?.progressive ?? [])].filter((p) => p.link).sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0];
    const pick = hls ?? best;
    if (!pick?.link) throw new VideoHostFailure('VIDEO_HOST_REJECTED', 'Vimeo gave no play link (the plan may not expose files)');
    const expires = pick.link_expiration_time ? new Date(pick.link_expiration_time) : new Date(now.getTime() + 60 * 60 * 1000);
    const poster = [...(v.pictures?.sizes ?? [])].filter((s) => s.link).sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.link ?? null;
    const out: VideoPlayback = { play: { kind: hls ? 'hls' : 'file', url: pick.link, expiresAt: expires.toISOString() }, poster };
    if (this.cache.size > 5_000) this.cache.clear();
    this.cache.set(ref, out);
    return out;
  }

  private async video(ref: string): Promise<VimeoVideo> {
    if (!VIDEO_REF.vimeo.test(ref)) throw new VideoHostFailure('VIDEO_NOT_FOUND', 'not a Vimeo video id');
    return (await hostJson(this.fetchImpl, `${API}/${encodeURIComponent(ref)}?fields=${FIELDS}`, {
      headers: { authorization: `bearer ${this.accessToken}`, accept: 'application/vnd.vimeo.*+json;version=3.4' },
    })) as VimeoVideo;
  }
}
