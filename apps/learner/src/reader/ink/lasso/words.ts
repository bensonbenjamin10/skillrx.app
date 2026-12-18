import type { Highlight, InkPoint, RxAnchor } from '@skillrx/contracts';
import type { PartAnchor, Picked } from '../../rx/anchor';
import { pickedFrom } from '../../rx/anchor';
import { WORD_SHARE, isLoop, shareInside, type Bounds } from './loop';

/**
 * Where the note's words are, for the lasso (R1-169). In the apps a run of text is not a view and cannot be measured:
 * the `Text` that holds a part reports its lines (`onTextLayout`), and a stretch of characters is placed on its lines
 * by counting characters, each line's width shared evenly among its characters. That is an estimate (letters are not
 * all one width), good enough for "more than half inside the loop"; only the tablet proves how good (R1-171).
 */

/** One laid-out line of a part's `Text`, as `onTextLayout` reports it, in px from the `Text`'s top left. */
export interface TextLine {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A part's text as laid out now, placed in the pen surface's px (`x`, `y`: the `Text`'s top left there). */
export interface PlacedText {
  anchor: PartAnchor;
  /** The part's stored text (its runs joined): ranges count its UTF-16 units. */
  text: string;
  x: number;
  y: number;
  lines: readonly TextLine[];
}

/** The most characters the app draws between two stored ones: a play link's ' ► ', a missed concept's ' •'. */
const DRAWN_EXTRA = 4;
const same = (a: string | undefined, b: string | undefined) => a === b || ((a === ' ' || a === '\u00a0') && (b === ' ' || b === '\u00a0'));
const drawnMaps = new WeakMap<PlacedText, number[]>();

/**
 * Where each stored character (and the end) is in the drawn lines (review L3). The lines hold what is drawn, which is
 * the stored text with a few characters added: a play link's ' ► ' before its words and ' ' after them, a missed
 * concept's ' •'. Each stored character is matched to the next drawn one within those few; one that is not (a playing
 * link's label stands in for its words) keeps its place. Where nothing was added, the places are the same.
 */
export function drawnPlaces(t: PlacedText): number[] {
  const known = drawnMaps.get(t);
  if (known) return known;
  const drawn = t.lines.map((l) => l.text).join('');
  const at: number[] = [];
  let d = 0;
  for (let i = 0; i < t.text.length; i++) {
    if (drawn.length !== t.text.length) {
      let k = 0;
      while (k <= DRAWN_EXTRA && d + k < drawn.length && !same(t.text[i], drawn[d + k])) k++;
      if (k <= DRAWN_EXTRA && d + k < drawn.length) d += k;
    }
    at.push(d);
    d = Math.min(d + 1, drawn.length);
  }
  at.push(d);
  drawnMaps.set(t, at);
  return at;
}

/** The boxes (one per line) that hold characters `[from, to)` of the stored text, in the pen surface's px. */
export function rangeBoxes(t: PlacedText, storedFrom: number, storedTo: number): Bounds[] {
  const places = drawnPlaces(t);
  const clamp = (i: number) => places[Math.max(0, Math.min(i, places.length - 1))]!;
  const from = clamp(storedFrom);
  const to = storedTo > storedFrom ? clamp(storedTo - 1) + 1 : from;
  const out: Bounds[] = [];
  let at = 0;
  for (const l of t.lines) {
    const start = at;
    const end = at + l.text.length;
    at = end;
    const s = Math.max(from, start);
    const e = Math.min(to, end);
    if (e <= s || !l.text.length) continue;
    const per = l.width / l.text.length;
    out.push({ x: t.x + l.x + (s - start) * per, y: t.y + l.y, width: (e - s) * per, height: l.height });
  }
  return out;
}

/** Points along the middle of each box, one every few px (at least three a box): what is tested against the loop. */
export function samplesOf(boxes: readonly Bounds[], every = 6): InkPoint[] {
  const out: InkPoint[] = [];
  for (const b of boxes) {
    const n = Math.max(3, Math.ceil(b.width / every));
    for (let i = 0; i < n; i++) out.push({ x: b.x + ((i + 0.5) * b.width) / n, y: b.y + b.height / 2 });
  }
  return out;
}

const samePart = (a: PartAnchor | RxAnchor, b: PartAnchor | RxAnchor): boolean => a.block === b.block && (a.part ?? '') === (b.part ?? '') && a.cell === b.cell;

/** A word mark of hers the loop caught: the highlight, and the words it holds (shown back by Ask Rx, never sent). */
export interface CaughtMark {
  highlight: Highlight;
  quote: string;
}

/**
 * Her word marks (highlights, rings, underlines) more than half inside the loop, in the order the texts are given (the
 * note's order). A mark on a part that is not laid out on screen is not caught.
 */
export function caughtMarks(loop: readonly InkPoint[], texts: readonly PlacedText[], marks: readonly Highlight[]): CaughtMark[] {
  if (!isLoop(loop)) return [];
  const out: CaughtMark[] = [];
  for (const t of texts) {
    for (const h of marks) {
      if (!samePart(h.anchor, t.anchor)) continue;
      const [from, to] = h.anchor.range ?? [0, t.text.length];
      const pts = samplesOf(rangeBoxes(t, from, to));
      if (pts.length && shareInside(pts, loop) > WORD_SHARE) out.push({ highlight: h, quote: t.text.slice(from, to).trim() });
    }
  }
  return out;
}

const WORD = /[\p{L}\p{N}’'-]+/gu;

/**
 * The printed words caught (PenLassoStates, "Printed words caught, no marks"): whole words more than half inside the
 * loop, from the first to the last caught, in the first part that has any (Ask Rx is asked about one place). Null: none.
 */
export function caughtWords(loop: readonly InkPoint[], texts: readonly PlacedText[]): Picked | null {
  if (!isLoop(loop)) return null;
  for (const t of texts) {
    let first = -1;
    let last = -1;
    for (const m of t.text.matchAll(WORD)) {
      const from = m.index;
      const to = from + m[0].length;
      const pts = samplesOf(rangeBoxes(t, from, to), 3);
      if (pts.length && shareInside(pts, loop) > WORD_SHARE) {
        if (first < 0) first = from;
        last = to;
      }
    }
    if (first >= 0) return pickedFrom(t.anchor, t.text, first, last);
  }
  return null;
}
