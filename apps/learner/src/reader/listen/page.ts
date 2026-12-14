/**
 * How the page behaves around Listen's ends (R1-162 re-walk U2b, N1). Pure.
 */

/** What a scroll event says about the note's view. */
export interface ScrollMetrics {
  y: number;
  view: number;
  content: number;
}

/** The view stands at the foot of the note: it cannot scroll further down. */
export const atFoot = (m: ScrollMetrics): boolean => m.y + m.view >= m.content - 2;

/**
 * A scroll that is the page's, not the doctor's, near the note's end (N1): the view stands at the foot and the line is
 * at or below the reading line, so the page could not have followed further. The voice reading the last blocks, a bar
 * that grows or shrinks, or a scroll clamped at the foot never shows "Back to the reading line".
 */
export function pagesOwnAtEnd(m: ScrollMetrics, ids: readonly string[], line: string | null, here: string | null): boolean {
  if (!line || !atFoot(m)) return false;
  return ids.indexOf(line) >= (here ? ids.indexOf(here) : -1);
}

/**
 * The last block the note shows (U2b). `own` is the reader's rule (null: the whole note). While Listen holds the page
 * (`held` not undefined: on, or its limit card stands) the page stays as it was laid out when Listen began, `held`,
 * and only ever grows to what the voice said (`heard`): at the stop nothing is cut and nothing jumps.
 */
export function shownUpTo(own: number | null, held: number | null | undefined, heard: number | null): number | null {
  if (held === undefined) return own;
  if (held === null) return null;
  return Math.max(held, heard ?? -1);
}
