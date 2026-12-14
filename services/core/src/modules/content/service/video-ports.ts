import type { VideoPlay, VideoProvider } from '@skillrx/contracts';

/**
 * Video hosts (ADR-0008 §4, D-33): one port, an adapter per host (services/core/src/adapters/<host>), chosen by
 * config. A host that is not set up is simply absent, and its videos answer DEPENDENCY_UNAVAILABLE.
 */
export const VIDEO_HOSTS = Symbol('VIDEO_HOSTS');

export type VideoHosts = Partial<Record<VideoProvider, VideoHost>>;

export interface VideoFacts {
  /** The host's length in whole seconds; null when the host does not say (YouTube without an API key). */
  durationSec: number | null;
  /** The host can play it now (Stream: encoded; Vimeo: available). */
  ready: boolean;
  /** Anyone with the host's id can play it without our grant (Stream without requireSignedURLs). Refused at import. */
  publicPlayback: boolean;
  /** The host gave up preparing it (a Stream encode in state `error`): it will never be ready. */
  failed?: boolean;
}

export interface VideoPlayback {
  play: VideoPlay;
  poster: string | null;
}

export interface VideoHost {
  readonly provider: VideoProvider;
  /** What the host knows of the video. Throws VideoHostFailure (VIDEO_NOT_FOUND when the host has no such video). */
  facts(ref: string): Promise<VideoFacts>;
  /** How a signed-in doctor's player plays it, from `start` to `end` seconds when given. Throws VideoHostFailure. */
  playback(ref: string, range: { start?: number; end?: number }, now: Date): Promise<VideoPlayback>;
  /**
   * A host that cuts parts (R1-105): makes a new video of `from` to `to` seconds of `ref`, requiring signed urls, named
   * `name` on the host so a retry can find it (`findClip`) instead of cutting again. Answers the new video's id.
   */
  clip?(ref: string, part: { from: number; to: number }, name: string): Promise<{ ref: string }>;
  /** The id of a video this host holds under `name`, if any (the newest when there are several). */
  findClip?(name: string): Promise<string | null>;
  /** Deletes a video we made and will not use (a cut whose import lost a race). */
  remove?(ref: string): Promise<void>;
}

/** Typed failures. UNAVAILABLE: network, a timeout or a 5xx. REJECTED: the host refused our keys. */
export class VideoHostFailure extends Error {
  constructor(
    readonly code: 'VIDEO_HOST_UNAVAILABLE' | 'VIDEO_HOST_REJECTED' | 'VIDEO_NOT_FOUND',
    message: string,
  ) {
    super(message);
    this.name = 'VideoHostFailure';
  }
}
