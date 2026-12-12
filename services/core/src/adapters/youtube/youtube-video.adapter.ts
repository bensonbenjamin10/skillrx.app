import type { VideoFacts, VideoHost, VideoPlayback } from '../../modules/content';

/**
 * YouTube (D-33): a public video played in YouTube's own IFrame player on youtube-nocookie.com, never downloaded or
 * rehosted. No API key and no network: the grant is the video id and the range, and the player loads from YouTube.
 * https://developers.google.com/youtube/player_parameters
 */
export class YouTubeVideoHost implements VideoHost {
  readonly provider = 'youtube' as const;

  facts(): Promise<VideoFacts> {
    return Promise.resolve({ durationSec: null, ready: true });
  }

  playback(ref: string, range: { start?: number; end?: number }): Promise<VideoPlayback> {
    const q = new URLSearchParams({ rel: '0', playsinline: '1', modestbranding: '1', cc_load_policy: '1', cc_lang_pref: 'en', enablejsapi: '1' });
    if (range.start !== undefined) q.set('start', String(range.start));
    if (range.end !== undefined) q.set('end', String(range.end));
    const id = encodeURIComponent(ref);
    return Promise.resolve({
      play: { kind: 'youtube', videoId: ref, embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${q.toString()}` },
      poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }
}
