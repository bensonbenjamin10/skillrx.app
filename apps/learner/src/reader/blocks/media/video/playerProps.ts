import type { VideoGrant } from '@skillrx/contracts';
import type { PlayRange } from './videoTime';

/** What a player is given: the grant, the part to play and the box. A new `n` restarts it at its range. */
export interface PlayerProps {
  grant: VideoGrant;
  range: PlayRange;
  n: number;
  width: number;
  height: number;
  /** The video's title, for a screen reader. */
  title: string;
  /** The stream could not be played (an expired link, a stream the browser cannot play, a host error). */
  onError: () => void;
  /** The stream began to play, or stopped playing (paused, or at its part's end). YouTube's own player does not say. */
  onPlaying?: (on: boolean) => void;
}

/**
 * The https page the native YouTube player is loaded as (YouTube's embed needs a real page and Referer; a WebView's
 * inline page has none). The web app's own address; set per build with EXPO_PUBLIC_WEB_URL.
 */
export const PLAYER_ORIGIN = process.env.EXPO_PUBLIC_WEB_URL ?? 'https://skillrx.app';
