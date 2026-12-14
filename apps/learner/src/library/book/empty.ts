import type { LibraryCounts } from '@skillrx/contracts';
import { countOf, SHOW_ALL, type Show } from './show';

/** What a filter with nothing in it says, and its one way back (board LibStates). */
export interface FilterEmpty {
  title: string;
  body: string | null;
  /** `today`: open today's topic instead of changing the choice. */
  action: { label: string; show: Show; today?: true };
}

const are = (n: number) => (n === 1 ? 'It is' : n === 2 ? 'Both are' : `All ${n} are`);

/**
 * A part (or Home, `where` null) whose notes all fall outside the choice. Read with nothing read: how many are still
 * to read, the plan's week for the first when it has one, and "Show the n to read". To read with everything read:
 * "Show the read notes". On Home, nothing read yet offers today's topic when there is one (`today`). High yield with no high-yield note: "Show all notes".
 */
export function filterEmpty(c: LibraryCounts, s: Show, where: string | null, firstWeek: number | null, today = false): FilterEmpty | null {
  if (countOf(c, s) > 0 || c.notes === 0) return null;
  const hy = s.hy ? 'high-yield ' : '';
  const scope = where ? ` in ${where}` : '';
  if (s.hy && c.highYield === 0) return { title: `No high-yield note${scope} yet`, body: null, action: { label: 'Show all notes', show: SHOW_ALL } };
  if (s.pick === 'read') {
    const left = countOf(c, { ...s, pick: 'toRead' });
    const week = firstWeek ? ` Your plan reaches the first in week ${firstWeek}.` : '';
    if (!where && !s.hy)
      return today
        ? { title: 'Nothing read yet', body: 'Notes you finish gather here, with your first score. Today’s topic is a good start.', action: { label: 'Open today’s topic', show: s, today: true } }
        : { title: 'Nothing read yet', body: 'Notes you finish gather here, with your first score.', action: { label: `Show the ${left} to read`, show: { ...s, pick: 'toRead' } } };
    return { title: `No ${hy}note${scope} is read yet`, body: `${are(left)} still to read.${week}`, action: { label: `Show the ${left} to read`, show: { ...s, pick: 'toRead' } } };
  }
  // To read, with every note (or every high-yield note) read.
  return { title: `Every ${hy}note${scope} is read`, body: 'Read shows each with your first score.', action: { label: 'Show the read notes', show: { ...s, pick: 'read' } } };
}
