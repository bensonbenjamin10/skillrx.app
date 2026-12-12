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
 * The place of `quote` in the block: the first part whose text holds it (spaces compared loosely, since passages are
 * whitespace-collapsed; case exactly, then loosely), trying `preferPart` first. Not found: the preferred part (or the
 * block) with no range, so the mark still lands on the right row or item.
 */
export function locate(b: Block, preferPart: string | null, quote: string | null): Place {
  const fallback: Place = { part: preferPart, cell: null, range: null };
  const words = quote?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (!words.length) return fallback;
  const parts = partTexts(b);
  const ordered = preferPart ? [...parts.filter((p) => p.part === preferPart), ...parts.filter((p) => p.part !== preferPart)] : parts;
  for (const flags of ['u', 'iu']) {
    const re = new RegExp(words.map(escape).join('\\s+'), flags);
    for (const p of ordered) {
      const m = re.exec(p.text);
      if (m) return { part: p.part, cell: p.cell, range: [m.index, m.index + m[0].length] };
    }
  }
  return fallback;
}

/** Whether a doctor at `segment` is shown this block (null: no depth yet, every block). */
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
