import { type ConceptCheck, conceptSpans, sectionsOf, type Span, type TopicDocument } from '@skillrx/contracts';

/**
 * What a live note says about concepts (R1-20, ADR-0025), as rows: what it teaches (its declarations), where it links
 * concepts, and which of its questions name one. Pure; the publish transaction writes them.
 */

/** The words around a link shown in the note's "comes up in" list. */
export const LINE_MAX = 160;

export interface HomeRow {
  slug: string;
  blockId: string;
  section: string | null;
  name: string;
  definition: Span[];
}
export interface LinkRow {
  slug: string;
  blockId: string;
  part: string | null;
  /** The id of the level-1 heading whose section holds it; '' before the note's first section. */
  sectionId: string;
  section: string | null;
  line: string;
  seq: number;
  segments: string[] | null;
}
export interface QuestionRow {
  slug: string;
  questionId: string;
  /** The right option as signed: her answer counts on the concept only while it was graded against this (R1-20b). */
  correct: string;
}
export interface ConceptRows {
  homes: HomeRow[];
  links: LinkRow[];
  questions: QuestionRow[];
}

/** A sign-off would make a second live home for these concepts: another live note teaches each. */
export class ConceptTaken extends Error {
  constructor(readonly taken: ConceptCheck['taken']) {
    super(`concepts already taught by another live note: ${taken.map((t) => t.slug).join(', ')}`);
  }
}

/**
 * At most LINE_MAX characters of `text` around [from, to): the link stays in view, cut at spaces where it can, with
 * an ellipsis where words were left out.
 */
export function lineAround(text: string, from0: number, to0: number): string {
  // Squeeze runs of spaces, moving the link's offsets with them (it must stay the same words).
  const squeeze = (x: string) => x.replace(/\s+/g, ' ');
  const t = squeeze(text);
  const from = squeeze(text.slice(0, from0)).length;
  const to = from + squeeze(text.slice(from0, to0)).length;
  if (t.length <= LINE_MAX) return t.trim();
  const room = LINE_MAX - 2; // two ellipses at most
  const span = Math.min(to - from, room);
  let start = Math.max(0, Math.min(from - Math.floor((room - span) / 2), t.length - room));
  let end = start + room;
  if (start > 0) {
    const space = t.indexOf(' ', start);
    if (space !== -1 && space < from) start = space + 1;
  }
  if (end < t.length) {
    const space = t.lastIndexOf(' ', end);
    if (space > Math.max(start, to)) end = space;
  }
  return `${start > 0 ? '…' : ''}${t.slice(start, end).trim()}${end < t.length ? '…' : ''}`;
}

const SEP = ' · ';

/**
 * The line of a link in a table cell: its whole row read across (design thread, 14 Dec 2026), cells joined with " · ",
 * empty cells skipped. Over LINE_MAX, the linked cell stays whole and the cells farthest from it go first; a dropped
 * run is marked "…" at its end, and only the last cell kept on a side may be cut, at a word. A linked cell too long
 * for that is cut around the link as any other line.
 */
export function rowLine(cells: readonly string[], at: number, from: number, to: number): string {
  const squeeze = (x: string) => x.replace(/\s+/g, ' ').trim();
  const own = squeeze(cells[at] ?? '');
  if (own.length > LINE_MAX - 2 * (SEP.length + 1)) return lineAround(cells[at] ?? '', from, to);
  const left = cells.slice(0, at).map(squeeze).filter(Boolean).reverse();
  const right = cells.slice(at + 1).map(squeeze).filter(Boolean);
  const kept = { left: [] as string[], right: [] as string[] };
  // Words kept of the next cell on each side (the cell cut at a word), nearest the link first.
  const part = { left: [] as string[], right: [] as string[] };
  const end = (side: 'left' | 'right') => {
    const more = kept[side].length < (side === 'left' ? left : right).length;
    if (!more) return [];
    if (!part[side].length) return ['…'];
    return [side === 'left' ? `…${[...part[side]].reverse().join(' ')}` : `${part[side].join(' ')}…`];
  };
  const line = () => [...end('left'), ...[...kept.left].reverse(), own, ...kept.right, ...end('right')].join(SEP);
  const fits = () => line().length <= LINE_MAX;
  // Whole cells first, nearest first, a side at a time; a side stops at the first cell that does not fit.
  const open = { left: true, right: true };
  for (let d = 0; open.left || open.right; d++)
    for (const side of ['left', 'right'] as const) {
      const cell = (side === 'left' ? left : right)[d];
      if (!open[side]) continue;
      if (cell === undefined) {
        open[side] = false;
        continue;
      }
      kept[side].push(cell);
      if (fits()) continue;
      kept[side].pop();
      open[side] = false;
    }
  // Then the next cell on each side, cut at a word: a word at a time to each side in turn, so the room is shared.
  const words = {
    left: (left[kept.left.length] ?? '').split(' ').filter(Boolean).reverse(),
    right: (right[kept.right.length] ?? '').split(' ').filter(Boolean),
  };
  for (let grew = true; grew; ) {
    grew = false;
    for (const side of ['left', 'right'] as const) {
      const next = words[side][part[side].length];
      if (next === undefined) continue;
      part[side].push(next);
      if (fits()) grew = true;
      else {
        part[side].pop();
        words[side] = part[side].slice();
      }
    }
  }
  return line();
}

/** A link's line: the row of a table cell, else the words around it in its own text. */
function lineOf(doc: TopicDocument, s: ReturnType<typeof conceptSpans>[number]): string {
  const b = doc.blocks[s.block];
  const [, , rows, r, cells, c] = s.path;
  if (b?.type === 'table' && rows === 'rows' && cells === 'cells' && typeof r === 'number' && typeof c === 'number') {
    const row = b.rows[r];
    if (row) return rowLine(row.cells.map((spans) => spans.map((x) => x.text).join('')), c, s.from, s.to);
  }
  return lineAround(s.text, s.from, s.to);
}

export function conceptRows(doc: TopicDocument): ConceptRows {
  const sections = sectionsOf(doc.blocks);
  const heading = (i: number): { id: string; text: string | null } => {
    const b = i < 0 ? undefined : doc.blocks[i];
    return b?.type === 'heading' ? { id: b.id, text: b.text } : { id: '', text: null };
  };
  const index = new Map(doc.blocks.map((b, i) => [b.id, i] as const));
  const homes = (doc.concepts ?? []).map((c) => ({
    slug: c.slug,
    blockId: c.block,
    section: heading(sections[index.get(c.block)!] ?? -1).text,
    name: c.name,
    definition: c.definition,
  }));
  const links = conceptSpans(doc).map((s, seq) => {
    const h = heading(s.section);
    return {
      slug: s.slug,
      blockId: s.blockId,
      part: s.part,
      sectionId: h.id,
      section: h.text,
      line: lineOf(doc, s),
      seq,
      segments: doc.blocks[s.block]!.segments ?? null,
    };
  });
  const questions = doc.questions.flatMap((q) => (q.concepts ?? []).map((slug) => ({ slug, questionId: q.id, correct: q.correct })));
  return { homes, links, questions };
}

/** The slugs a note declares or links, each once: declarations first, then links in reading order. */
export const conceptSlugsOf = (doc: TopicDocument): string[] => [...new Set([...(doc.concepts ?? []).map((c) => c.slug), ...conceptSpans(doc).map((s) => s.slug)])];

/** Where a concept is taught now (its live home), as the admin checks see it. */
export interface LiveHomeRef {
  slug: string;
  topic: string;
  title: string;
}

/**
 * What a document does with concepts against the live notes now: `homes`, the live homes of the concepts it declares
 * or links; `wasDeclared`, the concepts its topic's live version declares; `linkedBy`, how many other live notes link
 * each of those.
 */
export function conceptCheck(doc: TopicDocument, homes: LiveHomeRef[], wasDeclared: string[], linkedBy: Map<string, number>): ConceptCheck {
  const home = new Map(homes.map((h) => [h.slug, h] as const));
  const declared = (doc.concepts ?? []).map((c) => c.slug);
  const mine = new Set(declared);
  const linked = [...new Set(conceptSpans(doc).map((s) => s.slug))].filter((s) => !mine.has(s));
  return {
    declared,
    // A concept this note links whose only home is this note's live version, and which this draft gives up, has no home after it.
    notYetDefined: linked.filter((s) => !home.has(s) || home.get(s)!.topic === doc.topic.slug),
    taken: declared.flatMap((s) => {
      const h = home.get(s);
      return h && h.topic !== doc.topic.slug ? [h] : [];
    }),
    noLongerDeclared: wasDeclared.filter((s) => !mine.has(s)).map((slug) => ({ slug, linkedBy: linkedBy.get(slug) ?? 0 })),
  };
}

/** The import issues for concepts another live note teaches: sign-off refuses them, at the declaration to change. */
export const takenIssues = (doc: TopicDocument, taken: ConceptCheck['taken']): Array<{ path: string; message: string }> =>
  taken.map((t) => ({
    path: `concepts.${(doc.concepts ?? []).findIndex((c) => c.slug === t.slug)}.slug`,
    message: `"${t.slug}" is already taught in "${t.title}" (${t.topic}); a concept has one home note`,
  }));
