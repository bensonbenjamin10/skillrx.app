import type { Block } from '@skillrx/contracts';
import type { InkLine } from '../ink/engine';
import { removedAnchor } from '../ink/plan';
import { sectionIndexAt, type Section } from '../model';
import type { MarkRow } from './markRows';

/**
 * Her handwriting in My marks (R1-170; boards PenMarksPhone, PenMarksPortrait, PenMarksTablet, PenWeb2): one row per
 * block she wrote on, "Your ink · <section>", with a small picture of the ink, among her other marks in the note's
 * order. A row is a place: a tap opens the block. The rows come from the ink the reader holds (the list it loaded, the
 * ink still waiting on the device and this visit's strokes), so offline ink is listed as it is drawn. Pure.
 */

/** A block with ink on it, as My marks lists it. `changed`: some of its ink was written before the block changed. */
export interface InkSpot {
  block: string;
  changed: boolean;
}

/** Each block with ink, once, in the order its ink first comes (the rows are put in the note's order after). */
export function inkSpots(lines: readonly InkLine[] | null): InkSpot[] {
  const at = new Map<string, InkSpot>();
  for (const l of lines ?? []) {
    const s = at.get(l.block);
    if (!s) at.set(l.block, { block: l.block, changed: !l.fits });
    else if (!l.fits) s.changed = true;
  }
  return [...at.values()];
}

/**
 * The spots as one string, so the reader is drawn again only when the blocks with ink change, never at each stroke
 * (`useSyncExternalStore` compares it by value; review M2 of R1-167). `spotsOf` reads it back.
 */
export const spotsKey = (spots: readonly InkSpot[]): string => spots.map((s) => `${s.changed ? '~' : ''}${s.block}`).join('\n');
export const spotsOf = (key: string): InkSpot[] => (key ? key.split('\n').map((k) => (k.startsWith('~') ? { block: k.slice(1), changed: true } : { block: k, changed: false })) : []);

/** The key of an ink row: never a highlight's (`markKey`) or a typed note's (`note:`). */
export const inkKey = (block: string): string => `ink:${block}`;
export const isInkKey = (key: string): boolean => key.startsWith('ink:');

/**
 * The rows. `lines`: her lines on each block, for where ink on a block the note no longer has now stands (after the
 * block before it, as the reader draws its card). A block at another depth than hers is listed, not opened, as a
 * highlight there is ("not in your note").
 */
export function inkRows(spots: readonly InkSpot[], blocks: readonly Block[], sections: readonly Section[], every: ReadonlySet<string>, lines: ReadonlyMap<string, Pick<InkLine, 'after' | 'section'>>): MarkRow[] {
  return spots.map(({ block, changed }) => {
    const i = blocks.findIndex((b) => b.id === block);
    const gone = i < 0 && !every.has(block);
    const elsewhere = i < 0 && !gone;
    const where = gone ? 'no longer in the note' : elsewhere ? 'not in your note' : (sections[sectionIndexAt(sections, i)]?.title ?? null);
    const line = lines.get(block);
    const opens = i >= 0 ? block : gone && line ? removedAnchor(line, blocks, sections) : undefined;
    return {
      id: inkKey(block),
      key: inkKey(block),
      rx: false,
      heading: `Your ink${where ? ` · ${where}` : ''}`,
      body: { kind: 'ink', block, changed: changed || gone },
      rxLine: null,
      opens: opens ? { block: opens } : null,
    };
  });
}

/**
 * Her other marks with the ink rows, in the note's order: an ink row stands after the marks on its block (her words
 * marked first, then what she wrote on them) and before the typed notes at its section's end; a row that opens nothing
 * stays last, in the order it came. `rows`: My marks' rows (highlights, then typed notes placed by `withNotes`).
 */
export function withInk(rows: readonly MarkRow[], ink: readonly MarkRow[], blocks: readonly Block[], sections: readonly Section[]): MarkRow[] {
  if (ink.length === 0) return [...rows];
  const index = new Map(blocks.map((b, i) => [b.id, i] as const));
  const LAST = Number.MAX_SAFE_INTEGER;
  /** A typed note stands at its section's end: after the section's last block. */
  const noteAt = (block: string): number => {
    const i = index.get(block);
    if (i === undefined) return LAST;
    const k = sectionIndexAt(sections, i);
    return (sections[k + 1]?.start ?? blocks.length) - 1 + 0.75;
  };
  const placeOf = (r: MarkRow, isInk: boolean): number => {
    if (!r.opens) return LAST;
    if (r.body.kind === 'note') return noteAt(r.opens.block);
    const i = index.get(r.opens.block);
    return i === undefined ? LAST : i + (isInk ? 0.5 : 0);
  };
  const keyed = [...rows.map((row, n) => ({ row, at: placeOf(row, false), n })), ...ink.map((row, n) => ({ row, at: placeOf(row, true), n: rows.length + n }))];
  keyed.sort((x, y) => x.at - y.at || x.n - y.n);
  return keyed.map((k) => k.row);
}
