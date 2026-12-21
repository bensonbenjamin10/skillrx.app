import type { Block } from '@skillrx/contracts';
import type { InkLine } from '../ink/engine';
import { removedAnchor } from '../ink/plan';
import { sectionIndexAt, type Section } from '../model';
import { PICTURE } from './inkCrop';
import type { MarkRow } from './markRows';

/**
 * Her handwriting in My marks (R1-170; boards PenMarksPhone, PenMarksPortrait, PenMarksTablet, PenWeb2): one row per
 * block she wrote on, "Your ink · <section>", with a small picture of the ink, among her other marks in the note's
 * order. A row is a place: a tap opens the block. The rows come from the ink the reader holds (the list it loaded, the
 * ink still waiting on the device and this visit's strokes), so offline ink is listed as it is drawn. Pure.
 */

/**
 * A block with ink on it, as My marks lists it. `changed`: some of its ink was written before the block changed.
 * `margin`: its margin notes (R1-174; board PenAcrossApp, "Margin note · Duke criteria"), a row of their own beside the
 * block's ink on the page.
 */
export interface InkSpot {
  block: string;
  changed: boolean;
  margin?: boolean;
}

/** Each block with ink, once (its margin notes once more), in the order its ink first comes (the rows are put in the note's order after). */
export function inkSpots(lines: readonly InkLine[] | null): InkSpot[] {
  const at = new Map<string, InkSpot>();
  for (const l of lines ?? []) {
    const key = l.side ? `m:${l.block}` : l.block;
    const s = at.get(key);
    if (!s) at.set(key, l.side ? { block: l.block, changed: !l.fits, margin: true } : { block: l.block, changed: !l.fits });
    else if (!l.fits) s.changed = true;
  }
  return [...at.values()];
}

/**
 * The spots as one string, so the reader is drawn again only when the blocks with ink change, never at each stroke
 * (`useSyncExternalStore` compares it by value; review M2 of R1-167). `spotsOf` reads it back.
 */
export const spotsKey = (spots: readonly InkSpot[]): string => spots.map((s) => `${s.margin ? '^' : ''}${s.changed ? '~' : ''}${s.block}`).join('\n');
export const spotsOf = (key: string): InkSpot[] =>
  key
    ? key.split('\n').map((k) => {
        const margin = k.startsWith('^');
        const rest = margin ? k.slice(1) : k;
        const changed = rest.startsWith('~');
        return { block: changed ? rest.slice(1) : rest, changed, ...(margin ? { margin } : {}) };
      })
    : [];

/** The key of an ink row (a margin notes' row: `ink:margin:`): never a highlight's (`markKey`) or a typed note's (`note:`). */
export const inkKey = (block: string, margin = false): string => (margin ? `ink:margin:${block}` : `ink:${block}`);
export const isInkKey = (key: string): boolean => key.startsWith('ink:');

/**
 * The rows. `lines`: her lines on each block, for where ink on a block the note no longer has now stands (after the
 * block before it, as the reader draws its card). A block at another depth than hers is listed, not opened, as a
 * highlight there is ("not in your note").
 */
export function inkRows(spots: readonly InkSpot[], blocks: readonly Block[], sections: readonly Section[], every: ReadonlySet<string>, lines: ReadonlyMap<string, Pick<InkLine, 'after' | 'section'>>): MarkRow[] {
  return spots.map(({ block, changed, margin = false }) => {
    const i = blocks.findIndex((b) => b.id === block);
    const gone = i < 0 && !every.has(block);
    const elsewhere = i < 0 && !gone;
    const where = gone ? 'no longer in the note' : elsewhere ? 'not in your note' : (sections[sectionIndexAt(sections, i)]?.title ?? null);
    const line = lines.get(block);
    const opens = i >= 0 ? block : gone && line ? removedAnchor(line, blocks, sections) : undefined;
    // Ink on a picture says so (board MarksInk: "Your ink · Picture · Echocardiography"); a margin note beside one does not.
    const type = blocks[i]?.type;
    const picture = !margin && (type === 'image' || type === 'labelled-image');
    return {
      id: inkKey(block, margin),
      key: inkKey(block, margin),
      rx: false,
      heading: `${margin ? 'Margin note' : 'Your ink'}${picture ? ` · ${PICTURE}` : ''}${where ? ` · ${where}` : ''}`,
      body: { kind: 'ink', block, changed: changed || gone, ...(margin ? { margin } : {}) },
      rxLine: null,
      opens: opens ? { block: opens } : null,
    };
  });
}

/**
 * Her other marks with the ink rows, in the note's order: an ink row stands after the marks on its block (her words
 * marked first, then what she wrote on them) and before the typed notes at its section's end; a row that opens nothing
 * stays last, in the order it came. `rows`: My marks' rows (highlights, then typed notes placed by `withNotes`), already
 * in reading order: they keep that order, and each ink row is put in before the first of them that stands after it
 * (review L4), so having ink never moves a typed note or a highlight.
 */
export function withInk(rows: readonly MarkRow[], ink: readonly MarkRow[], blocks: readonly Block[], sections: readonly Section[]): MarkRow[] {
  if (ink.length === 0) return [...rows];
  const index = new Map(blocks.map((b, i) => [b.id, i] as const));
  const LAST = Number.MAX_SAFE_INTEGER;
  const blockAt = (id: string): number => index.get(id) ?? LAST;
  /** Where an existing row stands: a typed note at its section's end (before the first heading for ''), a mark at its block. */
  const rowAt = (r: MarkRow): number => {
    if (r.body.kind === 'note') {
      if (!r.opens) return LAST;
      const section = r.body.section;
      const k = section === '' ? -1 : sections.findIndex((s) => s.blockId === section);
      return (sections[k + 1]?.start ?? blocks.length) - 1 + 0.75;
    }
    // A highlight that opens nothing (a removed part) still stands at its block when the note has it (`markRows`).
    return blockAt(r.opens ? r.opens.block : r.key.split('|')[0]!);
  };
  const queue = ink.map((row, n) => ({ row, at: row.opens ? blockAt(row.opens.block) + 0.5 : LAST, n })).sort((x, y) => x.at - y.at || x.n - y.n);
  const out: MarkRow[] = [];
  let q = 0;
  for (const r of rows) {
    const at = rowAt(r);
    while (q < queue.length && queue[q]!.at < at) out.push(queue[q++]!.row);
    out.push(r);
  }
  for (; q < queue.length; q++) out.push(queue[q]!.row);
  return out;
}

/** Where "Show my ink" is turned off: the web writes nothing; a phone draws with "Draw with a finger" as well as a pen. */
export type InkWhere = 'web' | 'phone' | 'tablet';

/** The switch's hint while the ink is hidden: what stays, and what shows the ink again where something can (review L7). */
export function inkOffHint(where: InkWhere): string {
  const stays = 'Your highlights and typed notes stay.';
  if (where === 'web') return stays;
  if (where === 'phone') return `${stays} Drawing on the note, with a pen or Draw with a finger, shows your ink again`;
  return `${stays} A pen touching the note, or Draw with a finger, shows your ink again`;
}

/** The doors' count: her ink joins her other marks only once the list they open has loaded (review L5). */
export const doorCount = (marks: { ready: boolean; count: number }, ink: number): number => (marks.ready ? marks.count + ink : 0);
