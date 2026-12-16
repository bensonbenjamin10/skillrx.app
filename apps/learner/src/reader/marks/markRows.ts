import type { Block, Highlight, RxAnchor, Span } from '@skillrx/contracts';
import { sectionIndexAt, type Section } from '../model';
import { isWhole, markKey } from '../rx/noteMarks';

/**
 * My marks (boards PenMarksPhone, PenMarksPortrait, PenMarksTablet and KeepLook; rules 10 to 12 of the "Keep them"
 * boards, Decision Log D-50 and D-59): the doctor's highlights in the open note as rows, in the note's own order. A
 * highlight is a place, never words (`RxAnchor`), so each row's words are cut here from the note on screen. Words are
 * shown on the highlight's yellow; a whole thing (a table, a row, a list, a picture, a label, a box) is named by what
 * it is, with Rx's line for it when it was kept from Rx. A highlight the note no longer has stays in the list, not
 * shown: its place is there but the words are not as they were, or the place is gone. Pure.
 */
export type MarkBody =
  | { kind: 'words'; text: string }
  /** `what`: "Table", "Row", "Label 2"; `name`: its title or first words. */
  | { kind: 'thing'; what: string; name: string }
  /** The place is in the note, the words are not as they were: the row still opens it. */
  | { kind: 'changed' }
  /** The place is gone: the row opens nothing. */
  | { kind: 'removed' }
  /** The place is in the note, in a part this doctor's depth does not show: the row opens nothing. */
  | { kind: 'hidden' }
  /** A typed note on a section (R1-158, `notes/noteRows`): her words in the ink colour, no wash. `fits`: false when written on an earlier version. `section`: its section ('' before the first heading). */
  | { kind: 'note'; text: string; fits: boolean; section: string }
  /** Her handwriting on a block (R1-170, `inkRows`): drawn small from the reader's ink. `changed`: written before the block changed, or the block is gone. */
  | { kind: 'ink'; block: string; changed: boolean; margin?: boolean };

export interface MarkRow {
  /** The highlight's id. */
  id: string;
  /** `markKey` of its place: the name the note's tab opens it by. */
  key: string;
  /** Kept from one of Rx's answers; otherwise the doctor's own highlighter. */
  rx: boolean;
  /** "Kept from Rx · The four causes"; "Highlight · no longer in the note" when the place is gone. */
  heading: string;
  body: MarkBody;
  /** Rx's line for the mark, under a whole thing and under a mark that is not shown. Words say it themselves. */
  rxLine: string | null;
  /** Where a tap on the row goes in the note; null: it opens nothing. */
  opens: RxAnchor | null;
}

const join = (s: readonly Span[]): string => s.map((x) => x.text).join('');
/** The first words of a text, for a name: cut at a word's end, with an ellipsis. */
export function firstWords(text: string, max = 60): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > max / 2 ? cut.slice(0, at) : cut.slice(0, max)).replace(/[\s,;:.–-]+$/, '')}…`;
}

/** A block's parts that a mark can name, in reading order (rows, items, points, nodes, steps, a picture's labels). */
function partIds(b: Block): string[] {
  switch (b.type) {
    case 'list':
      return b.items.map((i) => i.id);
    case 'summary':
      return b.points.map((p) => p.id);
    case 'table':
      return b.rows.map((r) => r.id);
    case 'algorithm':
      return b.nodes.map((n) => n.id);
    case 'case':
      return b.steps.map((s) => s.id);
    case 'labelled-image':
      return b.labels.map((l) => l.id);
    case 'video':
      return b.chapters.map((c) => c.id);
    default:
      return [];
  }
}

/**
 * The stored text a mark's range counts in: the block's own text, or that of one row's cell, item, point or node (the
 * same strings the server cuts from, `grounding-places`). Null: the block has no such text.
 */
export function partText(b: Block, a: RxAnchor): string | null {
  if (!a.part) {
    if (b.type === 'heading') return b.text;
    if (b.type === 'text' || b.type === 'pearl' || b.type === 'india' || b.type === 'trap') return join(b.content);
    if (b.type === 'mnemonic') return join(b.expansion);
    if (b.type === 'case') return join(b.presentation);
    return null;
  }
  if (b.type === 'list') return textOf(b.items.find((i) => i.id === a.part)?.text);
  if (b.type === 'summary') return textOf(b.points.find((p) => p.id === a.part)?.text);
  if (b.type === 'algorithm') return b.nodes.find((n) => n.id === a.part)?.text ?? null;
  if (b.type === 'case') return textOf(b.steps.find((s) => s.id === a.part)?.prompt);
  if (b.type === 'table') return a.cell === undefined ? null : textOf(b.rows.find((r) => r.id === a.part)?.cells[a.cell]);
  return null;
}
const textOf = (s: readonly Span[] | undefined): string | null => (s ? join(s) : null);

/** A whole thing by what it is and its own name (rule 10: "Table · its title", "Row · Inflammatory", "List · its first words"). */
function thingOf(b: Block, a: RxAnchor): MarkBody | null {
  const named = nameOf(b, a);
  return named ? { kind: 'thing', ...named } : null;
}
function nameOf(b: Block, a: RxAnchor): { what: string; name: string } | null {
  if (a.part) {
    if (b.type === 'table') {
      const row = b.rows.find((r) => r.id === a.part);
      return row ? { what: 'Row', name: firstWords(join(row.cells[0] ?? [])) } : null;
    }
    if (b.type === 'labelled-image') {
      const i = b.labels.findIndex((l) => l.id === a.part);
      return i < 0 ? null : { what: `Label ${i + 1}`, name: b.labels[i]!.text };
    }
    if (b.type === 'video') {
      const c = b.chapters.find((x) => x.id === a.part);
      return c ? { what: 'Video part', name: c.title } : null;
    }
    return null;
  }
  switch (b.type) {
    case 'table':
      return { what: 'Table', name: b.caption ?? b.columns.join(', ') };
    case 'list':
      return { what: 'List', name: firstWords(join(b.items[0]?.text ?? [])) };
    case 'summary':
      return { what: 'Summary', name: firstWords(join(b.points[0]?.text ?? [])) };
    case 'image':
      return { what: 'Picture', name: b.caption ? firstWords(join(b.caption)) : b.alt };
    case 'labelled-image':
      return { what: 'Picture', name: b.title ?? (b.caption ? firstWords(join(b.caption)) : b.alt) };
    case 'video':
      return { what: 'Video', name: b.title };
    case 'trap':
      return { what: 'Trap', name: b.title ?? firstWords(join(b.content)) };
    case 'pearl':
      return { what: 'Pearl', name: firstWords(join(b.content)) };
    case 'india':
      return { what: 'India vs the textbook', name: firstWords(join(b.content)) };
    case 'mnemonic':
      return { what: 'Mnemonic', name: b.mnemonic };
    case 'case':
      return { what: 'Case', name: b.title ?? firstWords(join(b.presentation)) };
    case 'algorithm':
      return { what: 'Algorithm', name: b.title ?? firstWords(b.nodes[0]?.text ?? '') };
    case 'active-lesson':
      return { what: 'Lesson', name: b.title };
    default:
      return null;
  }
}

/** What the row shows for a highlight whose block the doctor is shown. */
function bodyOf(b: Block, h: Highlight): MarkBody {
  const a = h.anchor;
  const placed = !a.part || partIds(b).includes(a.part);
  if (!placed) return { kind: 'removed' };
  if (!h.fits) return { kind: 'changed' };
  if (isWhole(a, b.type) || (b.type === 'labelled-image' && !a.range) || (b.type === 'video' && !a.range)) return thingOf(b, a) ?? { kind: 'changed' };
  const text = partText(b, a);
  if (text === null) return thingOf(b, a) ?? { kind: 'changed' };
  const words = a.range ? (a.range[1] <= text.length ? text.slice(a.range[0], a.range[1]).trim() : '') : text.trim();
  return words ? { kind: 'words', text: words } : { kind: 'changed' };
}

/** Where in the note a mark stands, for the list's order: its block, then its part, cell and first character. */
function placeOf(blocks: readonly Block[], a: RxAnchor): number[] {
  const at = blocks.findIndex((b) => b.id === a.block);
  if (at < 0) return [Number.MAX_SAFE_INTEGER];
  // A mark on the whole block comes before the marks inside it.
  const part = a.part ? partIds(blocks[at]!).indexOf(a.part) + 1 : 0;
  return [at, part === 0 && a.part ? Number.MAX_SAFE_INTEGER : part, (a.cell ?? -1) + 1, a.range ? a.range[0] + 1 : 0];
}

/**
 * The rows of My marks, in reading order. `blocks`: the blocks this doctor is shown; `sections`: the note's sections
 * over them; `every`: every block of the note. A highlight whose block is not among the shown ones is listed last, in
 * the order made: as a part the note no longer has, or, when the note has it for another depth, as a part this doctor
 * is not shown.
 */
export function markRows(highlights: readonly Highlight[], blocks: readonly Block[], sections: readonly Section[], every: readonly Block[] = blocks): MarkRow[] {
  const placed = highlights.map((h, i) => ({ h, i, at: placeOf(blocks, h.anchor) }));
  placed.sort((x, y) => {
    for (let k = 0; k < 4; k++) {
      const d = (x.at[k] ?? 0) - (y.at[k] ?? 0);
      if (d !== 0) return d;
    }
    return x.i - y.i;
  });
  return placed.map(({ h }) => {
    const index = blocks.findIndex((b) => b.id === h.anchor.block);
    const block = blocks[index];
    const body: MarkBody = block ? bodyOf(block, h) : every.some((b) => b.id === h.anchor.block) ? { kind: 'hidden' } : { kind: 'removed' };
    const rx = h.origin === 'rx';
    const section = body.kind === 'removed' ? 'no longer in the note' : body.kind === 'hidden' ? 'not in your note' : (sections[sectionIndexAt(sections, index)]?.title ?? null);
    const label = h.label?.trim() || null;
    return {
      id: h.id,
      key: markKey(h.anchor),
      rx,
      heading: `${rx ? 'Kept from Rx' : 'Highlight'}${section ? ` · ${section}` : ''}`,
      body,
      rxLine: rx && body.kind !== 'words' ? label : null,
      opens: body.kind === 'removed' || body.kind === 'hidden' ? null : body.kind === 'changed' ? { block: h.anchor.block, ...(h.anchor.part ? { part: h.anchor.part } : {}) } : h.anchor,
    };
  });
}

/** "5 marks, in reading order"; "1 mark". */
export const countLine = (n: number): string => (n === 1 ? '1 mark' : `${n} marks, in reading order`);
/** The door's words: "My marks (5)"; with none yet, "My marks". */
export const doorLabel = (n: number): string => (n > 0 ? `My marks (${n})` : 'My marks');

const NOT_SHOWN = { changed: 'Not shown. The note has changed here.', removed: 'Not shown. This part was removed from the note.', hidden: 'Not shown. This part is not in the note for where you stand.' } as const;
/** An ink row as a screen reader says it: handwriting cannot be read out (no handwriting vendor yet). */
const inkLine = (changed: boolean, margin = false): string => `Handwriting${margin ? ' in the margin' : ''}${changed ? ', written before the note changed here' : ''}`;
/** The row's own line: its words, its name, or why it is not shown. */
export const bodyLine = (b: MarkBody): string => (b.kind === 'words' || b.kind === 'note' ? b.text : b.kind === 'thing' ? `${b.what} · ${b.name}` : b.kind === 'ink' ? inkLine(b.changed, b.margin) : NOT_SHOWN[b.kind]);

/** The tab's name in the note (rule 8): "Kept from Rx: Row, Inflammatory. Opens in My marks". */
export function tabName(row: MarkRow | undefined, rx: boolean): string {
  const lead = rx ? 'Kept from Rx' : 'Your highlight';
  return row?.body.kind === 'thing' ? `${lead}: ${row.body.what}, ${row.body.name}. Opens in My marks` : `${lead}. Opens in My marks`;
}

/** The row as a screen reader says it, before "Remove". */
export const spokenRow = (r: MarkRow): string => [r.heading, bodyLine(r.body), r.rxLine ? `Rx: ${r.rxLine}` : null].filter(Boolean).join('. ');

/**
 * How far My marks' list scrolls to bring a row wholly into view, 12 clear of the edge; null when it already is (the
 * list does not move for a row the doctor can see). `row` and `view`: top and height, in the list's own measure. The
 * last `foot` of the view is where a toast may stand, so a row is not left under it.
 */
export function nudge(row: { y: number; h: number }, view: { y: number; h: number }, foot = 72): number | null {
  if (view.h <= 0) return null;
  const room = view.h - foot;
  if (row.y < view.y) return Math.max(0, row.y - 12);
  if (row.y + row.h > view.y + room) return Math.max(0, row.h + 12 > room ? row.y - 12 : row.y + row.h + 12 - room);
  return null;
}

/**
 * How a lit row (a note just sent, a Remove undone, the row a tab opened) shows (design pass T1): teal, held long enough
 * to be found, then faded back to a plain row. Never amber: amber is only for traps and misses.
 */
export const LIT_FADE = { holdMs: 1200, fadeMs: 1400 } as const;
/** How long a row stays lit: its whole hold and fade, and a little more, so the fade ends before the light is cleared (review L2). */
export const LIT_MS = LIT_FADE.holdMs + LIT_FADE.fadeMs + 200;
