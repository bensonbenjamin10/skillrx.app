import type { LibraryCounts } from '@skillrx/contracts';
import { countOf, SHOW_ALL, type Show } from './show';

/** What a filter with nothing in it says, and its one way back (board LibStates). */
export interface FilterEmpty {
  title: string;
  body: string | null;
  /** `today`: open today's topic instead of changing the choice. */
  action: { label: string; show: Show; today?: true };
}

/**
 * A part (or Home, `where` null) whose notes all fall outside the choice (board StatePartNone). Up to 15 min with none
 * that short: she can stop at any section. Read with nothing read, To read with everything read, and High yield with no
 * high-yield note each say so with the one way on. On Home, nothing read yet offers today's topic when there is one.
 */
export function filterEmpty(c: LibraryCounts, s: Show, where: string | null, today = false): FilterEmpty | null {
  if (countOf(c, s) > 0 || c.notes === 0) return null;
  const all = { label: 'Show all', show: SHOW_ALL };
  // What the same choice holds without its 15 minutes: then the length is what empties it.
  if (s.short && countOf(c, { ...s, short: false }) > 0) {
    const n = countOf(c, { ...s, short: false });
    const what = s.pick === 'toRead' ? ' to read' : s.pick === 'read' ? ' you have read' : '';
    return { title: `Nothing up to 15 minutes${where ? ' here' : ''}`, body: `${n === 1 ? `The one note${what} takes` : `The ${n} notes${what} take`} longer. You can stop at any section and it keeps your place.`, action: all };
  }
  const hy = s.hy ? 'high-yield ' : '';
  const scope = where ? ` in ${where}` : '';
  if (s.hy && c.highYield === 0) return { title: `No high-yield note${scope} yet`, body: null, action: all };
  if (s.pick === 'read') {
    const back = { label: 'Show the notes to read', show: { ...s, pick: 'toRead', short: false } as Show };
    if (where || s.hy) return { title: `No ${hy}note${scope} is read yet`, body: 'Notes you finish gather here, with your first score.', action: back };
    return { title: 'Nothing read yet', body: `Notes you finish gather here, with your first score.${today ? ' Today’s topic is a good start.' : ''}`, action: today ? { label: 'Open today’s topic', show: s, today: true } : back };
  }
  // To read, with every note (or every high-yield note) read.
  return { title: `Every ${hy}note${scope} is read`, body: 'Read shows each with your first score.', action: { label: 'Show the read notes', show: { ...s, pick: 'read', short: false } } };
}
