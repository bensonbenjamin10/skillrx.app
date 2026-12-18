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
  /** The clip's own length (`clipLength`): our foot shows it, never the file's (design pass V1, V3). Left out: the grant's. */
  length?: number;
  /** Rx's stretch while it plays a range (board "Rx plays a range inside it"): a teal band on our foot's track. */
  stretch?: { from: number; to: number } | null;
  /** The stream could not be played (an expired link, a stream the browser cannot play, a host error). */
  onError: () => void;
  /** The stream began to play, or stopped playing (paused, or at its part's end). YouTube's own player does not say. */
  onPlaying?: (on: boolean) => void;
  /**
   * A part only (R1-159): the time the player is at, in its own clock (a YouTube part's player counts the lecture's
   * seconds), and that it ended. A whole video is not asked, so it plays as it always has.
   */
  onTime?: (playerSec: number) => void;
  onEnd?: () => void;
  /** A whole video of our own (not a part) played to its own end (R1-165: it leaves Watch later). YouTube's whole video is not heard. */
  onDone?: () => void;
  /** A clip on the web: its T key opens or closes the transcript (board ClipWeb's hint row). */
  onTranscript?: () => void;
  /** Our own clip: the doctor scrubbed or stepped out of the range being played, so it no longer stops at its end (review L1). */
  onLeaveRange?: () => void;
}

/**
 * The https page the native YouTube player is loaded as (YouTube's embed needs a real page and Referer; a WebView's
 * inline page has none). The web app's own address; set per build with EXPO_PUBLIC_WEB_URL.
 */
export const PLAYER_ORIGIN = process.env.EXPO_PUBLIC_WEB_URL ?? 'https://skillrx.app';
