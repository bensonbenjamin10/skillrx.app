import type { InkFrameEntry, InkPoint } from '@skillrx/contracts';
import { type as typeScale } from '@skillrx/tokens';
import { writtenWidth, type InkExtent, type InkLine } from '../ink/engine';

/**
 * My marks' ink rows as crops of the page (R1-178, D-88; boards MarksInkTablet, MarksInkPhone, MarksInkWeb): the
 * block's own words laid out as she saw them when she wrote, with her ink on them at the same scale, cut to the lines
 * the ink touches. Pure: which lines, the context line, the margin note's split, the picture's crop and the words a
 * screen reader hears.
 */

/** The row's text size (board: 14/21, 13/19 on a phone): the page is drawn at this scale, so the ink is too. */
export const ROW_TEXT = { tablet: 14, phone: typeScale.caption.size } as const;
/** At most this many lines of words in a row, context included. */
export const MAX_LINES = 3;
/** A context line's words, over the page (board: 45%). */
export const CONTEXT_OPACITY = 0.45;
/** A margin note row: the paragraph's first lines on the left, the note on the right (board: 66% and 34%). */
export const MARGIN_SPLIT = 0.66;
/**
 * The top share of a line box that is the gap above its words: a point there is "between lines". A stroke drawn only
 * there (an underline that dipped low) belongs to the line above; a stroke with points inside a line (a ring round
 * words) is placed by those, so its arc over the gap does not pull in the line above.
 */
export const GAP_SHARE = 0.2;

/** How the block's words stood when she wrote: the reader's note face at her text size, in the width she wrote at. */
export interface PageText {
  width: number;
  size: number;
  line: number;
}

/** The page as written in `frame`: Prose is 17/27 on a phone and 18/29 on a tablet, times her text size then. */
export function pageText(frame: InkFrameEntry, block: string): PageText {
  const base = frame.device === 'phone' ? typeScale.note : typeScale.noteLarge;
  return { width: writtenWidth(frame, block), size: base.size * frame.textScale, line: base.line * frame.textScale };
}

/** The frame the row lays the words out in: the one most of the block's lines were written in (ties: the later one). */
export function cropFrame(lines: readonly InkLine[]): InkFrameEntry | null {
  const count = new Map<string, { frame: InkFrameEntry; n: number; last: number }>();
  lines.forEach((l, i) => {
    const c = count.get(l.frame.id);
    count.set(l.frame.id, { frame: l.frame, n: (c?.n ?? 0) + 1, last: i });
  });
  let best: { frame: InkFrameEntry; n: number; last: number } | null = null;
  for (const c of count.values()) if (!best || c.n > best.n || (c.n === best.n && c.last > best.last)) best = c;
  return best?.frame ?? null;
}

/** Lines written at the same page as `frame` (width, text size, device, platform, typography): drawn on its words. */
export function sameLayout(lines: readonly InkLine[], frame: InkFrameEntry, block: string): InkLine[] {
  const page = pageText(frame, block);
  return lines.filter((l) => {
    const p = pageText(l.frame, block);
    return l.frame.platform === frame.platform && l.frame.layout === frame.layout && Math.abs(p.width - page.width) <= 1 && p.size === page.size && p.line === page.line;
  });
}

/** Which line of the page each point stands on: inside a line (`firm`) or in the gap above one (counted to the line above). */
function linesOfStroke(points: readonly InkPoint[], line: number, count: number): number[] {
  const firm = new Set<number>();
  const loose = new Set<number>();
  const last = Math.max(0, count - 1);
  for (const p of points) {
    if (p.y < 0) firm.add(0);
    else if (p.y >= count * line) firm.add(last);
    else {
      const i = Math.floor(p.y / line);
      if (p.y - i * line >= GAP_SHARE * line) firm.add(i);
      else loose.add(Math.max(0, i - 1));
    }
  }
  return [...(firm.size ? firm : loose)];
}

/** The first and last line her ink touches (lines `line` px tall, `count` of them); null for no ink. */
export function touchedLines(strokes: readonly { points: readonly InkPoint[] }[], line: number, count: number): { first: number; last: number } | null {
  let first = Infinity;
  let last = -Infinity;
  for (const s of strokes)
    for (const i of linesOfStroke(s.points, line, count)) {
      first = Math.min(first, i);
      last = Math.max(last, i);
    }
  return first === Infinity ? null : { first, last };
}

/** The lines a row shows: from `first`, `count` of them; `context` is the one line shown for context (faded), if any. */
export interface Crop {
  first: number;
  count: number;
  context: number | null;
}

/**
 * The lines the ink touches plus one line of context, at most three: the line after the ink, or before it when the
 * ink is on the paragraph's last line. Ink over more than three lines shows its first three, with no context.
 */
export function cropOf(touched: { first: number; last: number }, lineCount: number): Crop {
  const n = Math.max(1, lineCount);
  const first = Math.min(Math.max(0, touched.first), n - 1);
  const last = Math.min(Math.max(first, touched.last), n - 1);
  if (last - first + 1 >= MAX_LINES) return { first, count: MAX_LINES, context: null };
  if (last + 1 < n) return { first, count: last - first + 2, context: last + 1 };
  if (first > 0) return { first: first - 1, count: last - first + 2, context: first - 1 };
  return { first, count: last - first + 1, context: null };
}

/** A margin note row: the paragraph's first lines, up to three, none faded (board MarksInk, "Margin note"). */
export const marginCrop = (lineCount: number): Crop => ({ first: 0, count: Math.max(1, Math.min(MAX_LINES, lineCount)), context: null });

/**
 * Picture ink: the part of the picture round the ink, filling a box `box` px (board: the row's width, 112 high).
 * `ink`: the ink's extent with the picture `1` wide and `ratio` high. The crop keeps room round the ink (a third of its
 * size, at least 6% of the picture), shows at least 30% of the picture's width (a dot is not zoomed into a blur), and
 * never more than the whole picture; it stays inside the picture where it can, else it is centred. Returns the
 * picture's drawn width (`scale`, px for the picture's width) and where its top left goes in the box.
 */
export function pictureCrop(ink: InkExtent, ratio: number, box: { width: number; height: number }): { scale: number; left: number; top: number } {
  const aspect = box.width / box.height;
  const w = ink.maxX - ink.minX;
  const h = ink.maxY - ink.minY;
  const pad = Math.max(0.06, Math.max(w, h) / 3);
  const whole = Math.max(1, ratio * aspect);
  const cw = Math.min(whole, Math.max(w + 2 * pad, (h + 2 * pad) * aspect, 0.3));
  const ch = cw / aspect;
  const into = (start: number, size: number, total: number): number => (size >= total ? (total - size) / 2 : Math.min(Math.max(start, 0), total - size));
  const x = into((ink.minX + ink.maxX) / 2 - cw / 2, cw, 1);
  const y = into((ink.minY + ink.maxY) / 2 - ch / 2, ch, ratio);
  const scale = box.width / cw;
  return { scale, left: 0 - x * scale, top: 0 - y * scale };
}

/** One word as laid out: its line, and where it runs across it (px of the page as written). */
export interface WordBox {
  text: string;
  line: number;
  x0: number;
  x1: number;
}

/** Words across measured lines (the apps' `onTextLayout`): each line's characters share its width evenly. */
export function wordsOfLines(lines: readonly { text: string; x: number; width: number }[]): WordBox[] {
  const out: WordBox[] = [];
  lines.forEach((l, line) => {
    const chars = l.text.trimEnd().length;
    const per = chars ? l.width / chars : 0;
    for (const m of l.text.matchAll(/\S+/g)) out.push({ text: m[0], line, x0: l.x + m.index * per, x1: l.x + (m.index + m[0].length) * per });
  });
  return out;
}

/** The most words read out for one row. */
const MOST_WORDS = 12;

/**
 * The words her ink is on, in reading order: on each line a stroke is on (as `touchedLines` decides), the words its
 * points span across, give or take the stroke's half width (an underline under three words covers all three).
 */
export function wordsUnder(words: readonly WordBox[], strokes: readonly { points: readonly InkPoint[]; width: number }[], line: number, count: number): string {
  const hit = new Set<number>();
  for (const s of strokes) {
    const lines = new Set(linesOfStroke(s.points, line, count));
    const span = new Map<number, { x0: number; x1: number }>();
    for (const p of s.points) {
      const i = Math.min(Math.max(0, Math.floor(p.y / line)), count - 1);
      const on = lines.has(i) ? i : lines.has(i - 1) ? i - 1 : null;
      if (on === null) continue;
      const was = span.get(on);
      span.set(on, was ? { x0: Math.min(was.x0, p.x), x1: Math.max(was.x1, p.x) } : { x0: p.x, x1: p.x });
    }
    const slack = s.width / 2 + 2;
    words.forEach((w, k) => {
      const r = span.get(w.line);
      if (r && w.x1 >= r.x0 - slack && w.x0 <= r.x1 + slack) hit.add(k);
    });
  }
  const picked = [...hit].sort((a, b) => a - b).map((k) => words[k]!.text);
  return picked.length > MOST_WORDS ? `${picked.slice(0, MOST_WORDS).join(' ')}…` : picked.join(' ');
}

/** What a screen reader hears for an ink row (board: "Your ink on: two separate blood cultures"), with where it is. */
export function inkSaid(what: { kind: 'words' | 'margin' | 'picture'; words: string }, heading: string, changed: boolean): string | null {
  if (!what.words) return null;
  const where = heading.split(' · ').slice(1).filter((p) => p !== PICTURE);
  const said = what.kind === 'margin' ? `Margin note beside: ${what.words}` : what.kind === 'picture' ? `Your ink on the picture: ${what.words}` : `Your ink on: ${what.words}`;
  return [said, ...where].join(' · ') + (changed ? `. ${EARLIER}` : '');
}

/** The heading's word for ink on a picture (board: "Your ink · Picture · Echocardiography"). */
export const PICTURE = 'Picture';
/** The line under changed ink (board MarksInk, the last row). */
export const EARLIER = 'Written on an earlier version of this paragraph. Open it to see it as written.';
