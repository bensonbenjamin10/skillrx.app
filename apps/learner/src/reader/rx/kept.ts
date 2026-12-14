import type { Highlight, RxAnchor } from '@skillrx/contracts';
import type { PartAnchor } from './anchor';
import { isWhole } from './noteMarks';

/**
 * The doctor's own highlights as the note draws them (board KeepLook; Decision Log D-59): words on the yellow wash, a
 * whole thing (a table row, a table, a list, a picture, a box) with a small yellow tab where Rx's number stood, a
 * picture's label with a yellow ring on its pin. A highlight is a place, never words: the note it is drawn over is the
 * one on screen. One the live note no longer has (`fits` false) is not drawn. Pure.
 */
export interface Kept {
  id: string;
  anchor: RxAnchor;
  /** Kept from one of Rx's answers; otherwise the doctor's own highlighter. */
  rx: boolean;
}

export interface KeptMarks {
  words: readonly Kept[];
  whole: readonly Kept[];
  /** Labels of the note's labelled pictures. */
  labels: readonly Kept[];
}

export const NO_KEPT: KeptMarks = { words: [], whole: [], labels: [] };

/** The highlights the note can draw, apart by how each is drawn. `typeOf`: the type of a block this doctor is shown. */
export function keptOf(highlights: readonly Highlight[], typeOf: (block: string) => string | undefined): KeptMarks {
  const out = { words: [] as Kept[], whole: [] as Kept[], labels: [] as Kept[] };
  for (const h of highlights) {
    const type = typeOf(h.anchor.block);
    if (!h.fits || type === undefined) continue;
    const k: Kept = { id: h.id, anchor: h.anchor, rx: h.origin === 'rx' };
    if (type === 'labelled-image' && h.anchor.part && !h.anchor.range) out.labels.push(k);
    else (isWhole(h.anchor, type) ? out.whole : out.words).push(k);
  }
  return out.words.length + out.whole.length + out.labels.length === 0 ? NO_KEPT : out;
}

/** The kept stretches of the part at `anchor` (the same block, part and cell). Null: the whole of the part. */
export function keptOn(anchor: PartAnchor, words: readonly Kept[]): Array<[number, number] | null> {
  return words.flatMap(({ anchor: a }) => (a.block === anchor.block && (a.part ?? '') === (anchor.part ?? '') && a.cell === anchor.cell ? [a.range ?? null] : []));
}
