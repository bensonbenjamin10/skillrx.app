import { hostRange, type VideoPart } from '@skillrx/contracts';
import { clock, type PlayRange } from './videoTime';

/**
 * A video block that is a part of a lecture (R1-159, ADR-0027; plan F, boards ClipPhone, ClipEndPhone, ClipPlayingPhone,
 * ClipStates): the words it is drawn with and the small rules its player keeps. Pure, so they are tested. Our own
 * recordings (Stream) are cut, so the part is its own video and plays from 0; a YouTube part plays a range of the lecture
 * in YouTube's own player, with YouTube's times.
 */

/** "48 min lecture", "1 h 30 min lecture": the lecture a part is taken from. */
export function lectureLength(sourceSec: number): string {
  const min = Math.max(1, Math.round(sourceSec / 60));
  if (min < 90) return `${min} min lecture`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min lecture` : `${h} h lecture`;
}

/** "12:40 to 13:48": where the part sits in its lecture, in the lecture's own clock. */
export const partSpan = (part: VideoPart): string => `${clock(part.from)} to ${clock(part.to)}`;

/**
 * The meta line under a part (plan F): a clip of our own is its own video ("Clip · 1:08 · from a 48 min lecture ·
 * captions and transcript", the captions left out offline as a whole video does); a YouTube part says where it plays
 * ("Plays 12:40 to 13:48 · of a 48 min lecture · YouTube, may show ads").
 */
export function partMeta(part: VideoPart, durationSec: number, youtube: boolean, offline: boolean): string {
  if (youtube) return `Plays ${partSpan(part)} · of a ${lectureLength(part.sourceSec)} · YouTube, may show ads`;
  return `Clip · ${clock(durationSec)} · from a ${lectureLength(part.sourceSec)}${offline ? '' : ' · captions and transcript'}`;
}

/** The line under a YouTube part's meta: what sign-off checked. */
export const CHECKED_LINE = 'Only this part was checked for your note.';

/** The poster's corner: a YouTube part says where it plays instead of its length. */
export const posterBadge = (part: VideoPart | null | undefined, durationSec: number, youtube: boolean): string =>
  part && youtube ? `Plays ${partSpan(part)}` : clock(durationSec);

/** The small line on the end card: "YouTube · 12:40 to 13:48", or "Clip · 1:08". */
export const endLine = (part: VideoPart, durationSec: number, youtube: boolean): string => (youtube ? `YouTube · ${partSpan(part)}` : `Clip · ${clock(durationSec)}`);

/** Rx's "Whole video" reads "Whole clip" when the block is a part. */
export const wholeLabel = (part: unknown): string => (part ? 'Whole clip' : 'Whole video');

/** The shortest part offered a resume (plan F): a shorter one simply starts again. */
export const RESUME_MIN_SECONDS = 120;

/**
 * Where to offer to resume a part, in its own time, or null: only a part of 2 minutes or more, only once she has watched
 * more than a few seconds, and not when she was at its end (that one starts again).
 */
export function resumeAt(durationSec: number, position: number | null | undefined): number | null {
  if (durationSec < RESUME_MIN_SECONDS || position === null || position === undefined) return null;
  if (position < 5 || position > durationSec - 5) return null;
  return Math.floor(position);
}

/** A part's own seconds from the time its player reports (a YouTube part's player counts the lecture's). */
export const ownTime = (part: VideoPart, youtube: boolean, playerSec: number): number => (youtube ? playerSec - part.from : playerSec);

/** A YouTube part's player is somewhere outside the part (a doctor scrubbed away): a second's slack either side. */
export const outsidePart = (part: VideoPart, playerSec: number): boolean => playerSec < part.from - 1 || playerSec > part.to + 1;

/** The part has reached its end (half a second's slack: a player's last report falls just short of it). */
export const atPartEnd = (durationSec: number, ownSec: number): boolean => ownSec >= durationSec - 0.5;

/** ← and → move a clip 5 s, inside it. Null: not a key of the clip's. */
export function keyStep(key: string, currentSec: number, durationSec: number): number | null {
  if (key === 'ArrowLeft') return Math.max(0, currentSec - 5);
  if (key === 'ArrowRight') return Math.min(durationSec, currentSec + 5);
  return null;
}

/** The clip's other keys on the web (board ClipWeb's hint row: Space pause · C captions · T transcript · F full screen). */
export type ClipKey = 'pause' | 'captions' | 'transcript' | 'fullscreen';
export function clipKey(key: string): ClipKey | null {
  if (key === ' ') return 'pause';
  const k = key.toLowerCase();
  return k === 'c' ? 'captions' : k === 't' ? 'transcript' : k === 'f' ? 'fullscreen' : null;
}

/** The hint row under a clip on the web (board ClipWeb): each key, and what it does. Only keys the clip answers. */
export const CLIP_KEYS: readonly { keys: string; does: string }[] = [
  { keys: 'Space', does: 'pause' },
  { keys: '← →', does: '5 s' },
  { keys: 'C', does: 'captions' },
  { keys: 'T', does: 'transcript' },
  { keys: 'F', does: 'full screen' },
];

/** The range the player is told: a YouTube part's own range mapped into the lecture (`hostRange`); anything else as it is. */
export function playerRange(part: VideoPart | null | undefined, youtube: boolean, range: PlayRange): PlayRange {
  if (!part || !youtube) return range;
  const r = hostRange(part, range);
  return { start: r.start, end: r.end };
}

/**
 * What a YouTube part's embed is given (decision on review L4/U2): it always ends at the part's end, so only the part's
 * end raises YouTube's ended state (and our end card); a link's or Rx's range that ends earlier is a stop the player
 * makes itself (`stopAt`, lecture seconds), a pause, as a clip of our own pauses. Anything else plays as it is.
 */
export function tubeRange(part: VideoPart | null | undefined, range: PlayRange): { embed: PlayRange; stopAt: number | null } {
  if (!part) return { embed: range, stopAt: null };
  const r = hostRange(part, range);
  return { embed: { start: r.start, end: part.to }, stopAt: range.end !== null && r.end < part.to - 0.5 ? r.end : null };
}

/** YouTube's privacy-enhanced embed, the only origin our page talks to (review L2). */
export const TUBE_ORIGIN = 'https://www.youtube-nocookie.com';

/** A message really comes from YouTube's embed: the frame's own window, and YouTube's origin. */
export const fromTube = (origin: string): boolean => origin === TUBE_ORIGIN;

/**
 * What YouTube's embed says about itself over postMessage (its `infoDelivery` events, once it is told we listen):
 * the time it is at, and whether it has ended (player state 0). Anything else: null.
 */
export function readTubeMessage(data: unknown): { time: number | null; ended: boolean } | null {
  let m: unknown = data;
  if (typeof data === 'string') {
    try {
      m = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!m || typeof m !== 'object') return null;
  const o = m as { event?: unknown; info?: unknown };
  if (o.event !== 'infoDelivery' && o.event !== 'onStateChange') return null;
  if (o.event === 'onStateChange') return { time: null, ended: o.info === 0 };
  const info = (o.info ?? {}) as { currentTime?: unknown; playerState?: unknown };
  const time = typeof info.currentTime === 'number' && Number.isFinite(info.currentTime) ? info.currentTime : null;
  return { time, ended: info.playerState === 0 };
}

/** What a page tells YouTube's embed so it starts reporting (the IFrame API's own handshake). */
export const TUBE_LISTEN = JSON.stringify({ event: 'listening', id: 1, channel: 'widget' });

/** What a page tells YouTube's embed to pause it (the IFrame API's own command): a range's end. */
export const TUBE_PAUSE = JSON.stringify({ event: 'command', func: 'pauseVideo', args: [], id: 1, channel: 'widget' });

/** The embed with its JS API on, so it reports its time (only a part asks for it; a whole video is left as it was). */
export function withJsApi(embedUrl: string): string {
  const u = new URL(embedUrl);
  u.searchParams.set('enablejsapi', '1');
  return u.toString();
}

/** The same play link (a chapter, or a from/to) of the same block. */
export const sameLink = (a: { block: string; chapter?: string; from?: number; to?: number }, b: typeof a): boolean =>
  a.block === b.block && a.chapter === b.chapter && a.from === b.from && a.to === b.to;
