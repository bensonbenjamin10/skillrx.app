/**
 * Times and ranges of a video in a note (boards "Reader with media: video"). Pure, so the reader, its links and the
 * tests share one rule.
 */

/** A part of a video to play, in seconds. `end` null plays on to the end. */
export interface PlayRange {
  start: number;
  end: number | null;
}

/** "6:12", "0:42", "1:02:03": the clock a video's length and chapters are written in. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** "0:42–1:30" for a range, or "from 0:42" when it plays on to the end. */
export const rangeLabel = (r: PlayRange): string => (r.end === null ? `from ${clock(r.start)}` : `${clock(r.start)}–${clock(r.end)}`);

/** A span's play link as the note writes it: a chapter, a from/to, or the whole video. */
export interface PlayLink {
  block: string;
  chapter?: string;
  from?: number;
  to?: number;
}

/**
 * The seconds a play link stands for: a chapter's own range, the from/to it gives (a missing end plays on), or the
 * whole video. A chapter the video no longer has plays the whole video, never nothing.
 */
export function rangeOf(link: PlayLink, chapters: ReadonlyArray<{ id: string; from: number; to: number }>): PlayRange {
  if (link.chapter !== undefined) {
    const c = chapters.find((x) => x.id === link.chapter);
    return c ? { start: c.from, end: c.to } : { start: 0, end: null };
  }
  return { start: link.from ?? 0, end: link.to ?? null };
}

/**
 * The YouTube embed the server granted, set to play `range` now. `origin` is the page the player sits in (the web
 * app's origin, or the https base a native WebView loads from): YouTube's player API needs it to answer.
 */
export function embedFor(embedUrl: string, range: PlayRange, origin: string): string {
  const u = new URL(embedUrl);
  u.searchParams.delete('start');
  u.searchParams.delete('end');
  if (range.start > 0) u.searchParams.set('start', String(Math.floor(range.start)));
  if (range.end !== null) u.searchParams.set('end', String(Math.ceil(range.end)));
  u.searchParams.set('autoplay', '1');
  u.searchParams.set('origin', origin);
  return u.toString();
}

/** A signed stream link is good for at least another minute (Stream and Vimeo links run out; a YouTube embed never does). */
export const linkFresh = (expiresAt: string | null, now: number): boolean => expiresAt === null || Date.parse(expiresAt) - now > 60_000;
