import type { Block, Span, TopicDocument } from '@skillrx/contracts';

/**
 * Where in a note Rx's words come from (R1-21): the texts of a block's parts as the reader draws them, and the place
 * of a quote within them. Pure. A mark's range counts UTF-16 units in one part's text (its spans joined, as stored),
 * which is the same string the app lays out, so the app can draw the mark without searching.
 */
export interface PartText {
  /** The row, item, point, node or step; null for the block's own text. */
  part: string | null;
  /** A table cell's column, from 0. */
  cell: number | null;
  text: string;
}

export interface Place {
  part: string | null;
  cell: number | null;
  range: [number, number] | null;
}

const join = (s: readonly Span[]): string => s.map((x) => x.text).join('');

/** The texts a mark can sit in, in reading order. Media blocks have none: a mark on them is the whole block. */
export function partTexts(b: Block): PartText[] {
  const one = (text: string): PartText[] => [{ part: null, cell: null, text }];
  switch (b.type) {
    case 'heading':
      return one(b.text);
    case 'text':
    case 'pearl':
    case 'india':
    case 'trap':
      return one(join(b.content));
    case 'mnemonic':
      return one(join(b.expansion));
    case 'list':
      return b.items.map((i) => ({ part: i.id, cell: null, text: join(i.text) }));
    case 'summary':
      return b.points.map((p) => ({ part: p.id, cell: null, text: join(p.text) }));
    case 'table':
      return b.rows.flatMap((r) => r.cells.map((c, i) => ({ part: r.id, cell: i, text: join(c) })));
    case 'algorithm':
      return b.nodes.map((n) => ({ part: n.id, cell: null, text: n.text }));
    case 'case':
      // The presentation and the first step only, as the index (a later step builds on a reveal).
      return [...one(join(b.presentation)), ...(b.steps[0] ? [{ part: b.steps[0].id, cell: null, text: join(b.steps[0].prompt) }] : [])];
    default:
      return [];
  }
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * What of a quote to look for, most telling first. The model quotes a passage, and a passage dresses the block's
 * text: a list item starts "- ", a table cell is "Column: cell", cells and items are joined. So: the quote whole, then
 * each of its pieces (split where items or cells were joined) without that dressing, longest first.
 */
function candidates(quote: string): string[][] {
  const words = (x: string) => x.trim().split(/\s+/).filter(Boolean);
  const bare = (x: string) => x.replace(/^-\s+/, '').replace(/^[^:;]{1,60}:\s+/, '');
  const pieces = quote
    .split(/;\s+|\s+-\s+|\n+/)
    .flatMap((x) => [x.replace(/^-\s+/, ''), bare(x)])
    .filter((x) => x.trim().length >= 3)
    .sort((a, b) => b.length - a.length);
  return [quote, ...pieces].map(words).filter((w) => w.length > 0);
}

/**
 * The place of `quote` in the block: the first part whose text holds it (spaces compared loosely, since passages are
 * whitespace-collapsed; case exactly, then loosely), trying `preferPart` first. Not found: no range, on the preferred
 * row of a table (a row is one passage, so the row is right), otherwise on the whole block: a list's passage holds
 * several items, and its first item is not where the words are.
 */
export function locate(b: Block, preferPart: string | null, quote: string | null): Place {
  const fallback: Place = { part: b.type === 'table' ? preferPart : null, cell: null, range: null };
  if (!quote?.trim()) return fallback;
  const parts = partTexts(b);
  const ordered = preferPart ? [...parts.filter((p) => p.part === preferPart), ...parts.filter((p) => p.part !== preferPart)] : parts;
  for (const words of candidates(quote)) {
    for (const flags of ['u', 'iu']) {
      const re = new RegExp(words.map(escape).join('\\s+'), flags);
      for (const p of ordered) {
        const m = re.exec(p.text);
        if (m) return { part: p.part, cell: p.cell, range: [m.index, m.index + m[0].length] };
      }
    }
  }
  return fallback;
}

/** What a doctor selected within a block (the app's anchor): a part, and words in it by table cell and range. */
export interface Selection {
  part: string | null;
  cell: number | null;
  range: [number, number] | null;
}

/**
 * The words of a selection, cut from the block itself (the app never sends note text): a part's own text (a row's
 * cells joined), or the range within it. `ok: false`: the block has no such part, cell or range. `line: null`: the
 * whole block was selected, or the part has no text of its own (a case step past the first).
 */
export function selectedLine(b: Block, sel: Selection): { ok: true; line: string | null } | { ok: false } {
  const media = mediaFacts(b);
  if (sel.part === null && sel.range === null && sel.cell === null) return { ok: true, line: null };
  if (sel.part !== null && media) {
    const named = media.kind === 'labels' ? media.labels.find((l) => l.id === sel.part)?.text : media.chapters.find((c) => c.id === sel.part)?.title;
    return named && sel.range === null && sel.cell === null ? { ok: true, line: named } : { ok: false };
  }
  let texts = partTexts(b).filter((p) => p.part === sel.part);
  if (texts.length === 0) return sel.part !== null && b.type === 'case' && sel.range === null && sel.cell === null && b.steps.some((x) => x.id === sel.part) ? { ok: true, line: null } : { ok: false };
  if (sel.cell !== null) texts = texts.filter((p) => p.cell === sel.cell);
  if (texts.length === 0) return { ok: false };
  if (sel.range === null) return { ok: true, line: texts.map((p) => p.text).join(' · ') };
  if (texts.length !== 1 || sel.range[1] > texts[0]!.text.length) return { ok: false };
  const line = texts[0]!.text.slice(sel.range[0], sel.range[1]).trim();
  return line ? { ok: true, line } : { ok: false };
}

/**
 * A place a doctor's highlight sits on (R1-51), judged as a selection is. `ok: false`: the block has no such part,
 * cell or range. `words`: the words under a range, which the service fingerprints so a later version can be asked
 * whether it still has them there; null without a range (a whole block, row, item, label or step is its own place:
 * it is there for as long as the note has it, whatever is edited inside it).
 */
export function placeWords(b: Block, sel: Selection): { ok: true; words: string | null } | { ok: false } {
  const cut = selectedLine(b, sel);
  if (!cut.ok) return { ok: false };
  return { ok: true, words: sel.range === null ? null : cut.line };
}

/** The ids of a block's text parts, in reading order (rows, items, points, nodes). */
export const partOrder = (b: Block): string[] => [...new Set(partTexts(b).map((p) => p.part).filter((x): x is string => x !== null))];

/**
 * The doctor's depth in one note (canon 07 part 8, and the reader's `visibleBlocks`): their segment when the note
 * serves it, else none. A doctor whose segment the note does not serve reads every block of it: nothing is hidden
 * for want of a lens.
 */
export const depthIn = (served: ReadonlyArray<{ segment: string }>, segment: string | null): string | null => (segment && served.some((s) => s.segment === segment) ? segment : null);

/** Whether a doctor at depth `segment` (see `depthIn`) is shown this block (null: every block). */
export const visibleAt = (b: Block, segment: string | null): boolean => !segment || !b.segments || (b.segments as string[]).includes(segment);

/**
 * "Check me": a real question of this note that teaches the block (its `teaches`), placed where this doctor can see
 * it (a question block, or a case's first step). The first in reading order; null when there is none.
 */
export function checkFor(doc: TopicDocument, blockId: string, segment: string | null): { questionId: string; block: string } | null {
  const teaching = new Set(doc.questions.filter((q) => q.teaches.includes(blockId)).map((q) => q.id));
  if (!teaching.size) return null;
  for (const b of doc.blocks) {
    if (!visibleAt(b, segment)) continue;
    if (b.type === 'question' && teaching.has(b.questionId)) return { questionId: b.questionId, block: b.id };
    if (b.type === 'case' && b.steps[0]?.questionId && teaching.has(b.steps[0].questionId)) return { questionId: b.steps[0].questionId, block: b.id };
  }
  return null;
}

/** What a media block offers an answer: a picture's labels, a video's chapters. */
export type MediaFacts =
  | { kind: 'labels'; labels: Array<{ id: string; text: string }> }
  | { kind: 'video'; title: string; durationSec: number; chapters: Array<{ id: string; number: number; title: string; from: number; to: number }> };

export function mediaFacts(b: Block): MediaFacts | null {
  if (b.type === 'labelled-image') return { kind: 'labels', labels: b.labels.map((l) => ({ id: l.id, text: l.text })) };
  if (b.type === 'video') return { kind: 'video', title: b.title, durationSec: b.durationSec, chapters: b.chapters.map((c, i) => ({ id: c.id, number: i + 1, title: c.title, from: c.from, to: c.to })) };
  return null;
}
