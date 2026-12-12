import { VIDEO_REF } from '@skillrx/contracts';
import { type VideoFacts, type VideoHost, VideoHostFailure, type VideoPlayback } from '../../modules/content';

/**
 * YouTube (D-33): a public video played in YouTube's own IFrame player on youtube-nocookie.com, never downloaded or
 * rehosted. No API key and no network: the grant is the video id and the range, and the player loads from YouTube.
 * The client adds `origin` (web) and must load the player from an https page that sends a Referer (YouTube refuses
 * embeds without one). https://developers.google.com/youtube/player_parameters
 */
export class YouTubeVideoHost implements VideoHost {
  readonly provider = 'youtube' as const;

  async facts(ref: string): Promise<VideoFacts> {
    this.check(ref);
    return { durationSec: null, ready: true, publicPlayback: false };
  }

  async playback(ref: string, range: { start?: number; end?: number }): Promise<VideoPlayback> {
    this.check(ref);
    const q = new URLSearchParams({ rel: '0', playsinline: '1', cc_load_policy: '1', cc_lang_pref: 'en', enablejsapi: '1' });
    if (range.start !== undefined) q.set('start', String(range.start));
    if (range.end !== undefined) q.set('end', String(range.end));
    return {
      play: { kind: 'youtube', videoId: ref, embedUrl: `https://www.youtube-nocookie.com/embed/${ref}?${q.toString()}` },
      poster: `https://i.ytimg.com/vi/${ref}/hqdefault.jpg`,
    };
  }

  /** The id goes into urls and the client's player: it is checked here too, not only at import. */
  private check(ref: string): void {
    if (!VIDEO_REF.youtube.test(ref)) throw new VideoHostFailure('VIDEO_NOT_FOUND', 'not a YouTube video id');
  }
}
