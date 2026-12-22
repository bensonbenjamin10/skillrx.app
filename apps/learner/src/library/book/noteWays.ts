import type { FindRow } from './findView';

/**
 * Where a tap in the Library leads (R1-179 follow-up, design pass). Pure, so it is tested that every way into a note goes
 * through the daily-limit gate (`LimitContext`'s `gate`: the note, the limit sheet at once, or the tap held until the
 * meter and Today have answered) or into its part, where the part's own gate and preview foot hold it. `note` is the
 * only way that reaches the reader, and the screens send it through the gate.
 */
export type Way =
  /** The reader, through the gate. */
  | { to: 'note'; slug: string }
  /** Beside the parts, with no pane to show it in: the note's part, with the note chosen. */
  | { to: 'choose'; slug: string; part: number }
  /** Beside the open note: shown there (`OpenPage`, whose Resume is gated). */
  | { to: 'peek'; slug: string; part: number }
  | { to: 'chapter'; number: number }
  /** A section of the part Find was opened in: jump there. */
  | { to: 'section-here'; number: number }
  | { to: 'part'; number: number; section?: number }
  /** The part Find was opened in: back to its top. */
  | { to: 'top' };

/** A Find row, tapped (`here`: the part Find was opened in; `peeks`: two columns with a pane to preview in). */
export function rowWay(row: FindRow, wide: boolean, here: number | null, peeks: boolean): Way {
  if (row.kind === 'section') return here !== null && row.part === here ? { to: 'section-here', number: row.number } : { to: 'part', number: row.part, section: row.number };
  if (row.kind === 'note') return wide && peeks ? { to: 'peek', slug: row.slug, part: row.part } : wide ? { to: 'choose', slug: row.slug, part: row.part } : { to: 'note', slug: row.slug };
  if (row.kind === 'chapter') return { to: 'chapter', number: row.number };
  return here !== null && row.number === here ? { to: 'top' } : { to: 'part', number: row.number };
}
