import type { RxAnswer, RxMark, RxNotInNote, RxPart, RxReading, RxSource } from '@skillrx/contracts';

/**
 * Ask Rx's reply, as the app draws it (R1-21; boards "Ask Rx, richer"). Pure: turns what Rx kept of the model's reply
 * (lines resting on passage keys) into typed parts, numbered marks in the open note, and source chips. Marks, labels
 * and clips only ever point into the note the doctor has open; a line from another note becomes a source chip.
 */
export type Media =
  | { kind: 'labels'; labels: ReadonlyArray<{ id: string; text: string }> }
  | { kind: 'video'; title: string; durationSec: number; chapters: ReadonlyArray<{ id: string; number: number; title: string; from: number; to: number }> };

/** A passage Rx read (content's grounding passage, as this domain needs it). */
export interface ReadPassage {
  topic: { slug: string; title: string };
  open: boolean;
  block: string;
  part: string | null;
  blockType: string;
  section: string | null;
  text: string;
  selected: boolean;
  media: Media | null;
}

export interface Place {
  part: string | null;
  cell: number | null;
  range: [number, number] | null;
}
export type PlaceOf = (block: string, part: string | null, quote: string | null) => Place | null;

/** What Rx kept of the model's answer (ai's KeptAsk, structurally). */
export interface KeptAnswer {
  lead: string;
  points: ReadonlyArray<{ text: string; key: string; quote: string | null; label: string }>;
  compare: { columns: [string, string]; rows: ReadonlyArray<{ label: string; cells: [{ text: string; key: string | null }, { text: string; key: string | null }] }> } | null;
  show: { key: string; item: string } | null;
  askNext: readonly string[];
}

/** Most marks one answer draws in the note: more is noise, and the walk through them stays short. */
export const MARKS_MAX = 6;
/** Of those, the most a comparison's cells may take (whole rows), so the lines after it keep their exact marks. */
export const COMPARE_MARKS_MAX = 4;
export const READING_MAX = 4;

/** The per-request key a passage goes to the model under. Block ids never reach it. */
export const keyOf = (index: number): string => `p${index + 1}`;

/** The passages as the model is given them. */
export function askPassages(passages: readonly ReadPassage[]): Array<{ key: string; note: string; section: string | null; text: string; selected: boolean; items: string[] }> {
  return passages.map((p, i) => ({
    key: keyOf(i),
    note: p.topic.title,
    section: p.section,
    text: p.text,
    selected: p.selected,
    items: p.media ? (p.media.kind === 'labels' ? p.media.labels.map((l) => l.text) : p.media.chapters.map((c) => c.title)) : [],
  }));
}

const leaf = (section: string | null): string | null => section?.split(' › ').at(-1)?.trim() || null;

const WHAT: Record<string, string> = {
  table: 'table',
  list: 'list',
  summary: 'summary',
  algorithm: 'steps',
  case: 'case',
  image: 'picture',
  'labelled-image': 'labelled picture',
  video: 'video',
  'active-lesson': 'lesson',
  pearl: 'pearl',
  trap: 'trap',
  mnemonic: 'mnemonic',
  india: 'India note',
  heading: 'heading',
};

/** What Rx is reading, for the wait: the selected line's section first, then the next sections in the order read. */
export function readingOf(passages: readonly ReadPassage[], max = READING_MAX): RxReading[] {
  const out: RxReading[] = [];
  const seen = new Set<string>();
  for (const p of passages) {
    const section = leaf(p.section) ?? p.topic.title;
    const key = `${p.topic.slug}|${section}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ topic: p.topic, section, what: WHAT[p.blockType] ?? 'text' });
    if (out.length === max) break;
  }
  return out;
}

function sourcesOf(cited: readonly ReadPassage[]): RxSource[] {
  const out: RxSource[] = [];
  const seen = new Set<string>();
  for (const p of cited) {
    const label = leaf(p.section) ?? p.topic.title;
    const key = `${p.topic.slug}|${label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ topic: p.topic, label, block: p.block });
  }
  return out;
}

/** The answer as sent: parts in order (a comparison, then the lines, then what to show), marks numbered as they come. */
export function toAnswer(kept: KeptAnswer, passages: readonly ReadPassage[], place: PlaceOf): RxAnswer {
  const byKey = new Map(passages.map((p, i) => [keyOf(i), p]));
  const marks: RxMark[] = [];
  const numbered = new Map<string, number>();
  const cited: ReadPassage[] = [];
  /** The mark's number for a place in the open note; null for another note, an unknown block, or past the most marks. */
  const mark = (key: string | null, quote: string | null, label: string, most = MARKS_MAX): number | null => {
    const p = key ? byKey.get(key) : undefined;
    if (!p) return null;
    cited.push(p);
    if (!p.open) return null;
    const at = place(p.block, p.part, quote);
    if (!at) return null;
    const id = `${p.block}|${at.part ?? ''}|${at.cell ?? ''}|${at.range?.join('-') ?? ''}`;
    const had = numbered.get(id);
    if (had) return had;
    if (marks.length >= most) return null;
    const n = marks.length + 1;
    marks.push({ n, block: p.block, part: at.part, cell: at.cell, range: at.range, label });
    numbered.set(id, n);
    return n;
  };
  const parts: RxPart[] = [];
  if (kept.compare) {
    const { columns, rows } = kept.compare;
    parts.push({
      type: 'compare',
      columns,
      rows: rows.map((r) => ({
        label: r.label,
        cells: [
          { text: r.cells[0].text, mark: mark(r.cells[0].key, null, `${columns[0]}: ${r.label}`, COMPARE_MARKS_MAX) },
          { text: r.cells[1].text, mark: mark(r.cells[1].key, null, `${columns[1]}: ${r.label}`, COMPARE_MARKS_MAX) },
        ],
      })),
    });
  }
  for (const pt of kept.points) parts.push({ type: 'point', text: pt.text, mark: mark(pt.key, pt.quote, pt.label) });
  const shown = kept.show ? byKey.get(kept.show.key) : undefined;
  if (kept.show && shown?.open && shown.media) {
    const item = kept.show.item.toLowerCase();
    if (shown.media.kind === 'labels') {
      const l = shown.media.labels.find((x) => x.text.toLowerCase() === item);
      if (l) parts.push({ type: 'label', block: shown.block, label: l.id, text: l.text });
      if (l) cited.push(shown);
    } else {
      const c = shown.media.chapters.find((x) => x.title.toLowerCase() === item);
      if (c && c.to > c.from) {
        parts.push({ type: 'clip', block: shown.block, title: shown.media.title, chapter: { id: c.id, number: c.number, title: c.title }, from: c.from, to: c.to, durationSec: shown.media.durationSec });
        cited.push(shown);
      }
    }
  }
  return { lead: kept.lead, parts, marks, sources: sourcesOf(cited), askNext: [...kept.askNext] };
}

export function toNotInNote(kept: { missing: string; says: string | null; key: string | null }, passages: readonly ReadPassage[]): RxNotInNote {
  const index = kept.key ? passages.findIndex((_, i) => keyOf(i) === kept.key) : -1;
  const p = index >= 0 ? passages[index] : undefined;
  return { missing: kept.missing, says: p ? kept.says : null, sources: p && kept.says ? sourcesOf([p]) : [] };
}

/** Rx's reply could not be kept as resting on the notes (ADR-0014 §6): it says so and guesses nothing. */
export const UNGROUNDED: RxNotInNote = { missing: 'I can\'t answer that from your notes without guessing.', says: null, sources: [] };
/** Asked from Search and nothing in the doctor's notes matched. */
export const NOTHING_FOUND: RxNotInNote = { missing: 'Nothing in your notes covers that yet.', says: null, sources: [] };

export const isAnswer = (reply: RxAnswer | RxNotInNote): reply is RxAnswer => 'lead' in reply;

/** The reply as plain text: what a follow-up is told was said, and what a reviewer reads in a report. */
export function replyText(reply: RxAnswer | RxNotInNote): string {
  if (!isAnswer(reply)) return [reply.missing, reply.says].filter(Boolean).join(' ');
  const lines = [reply.lead];
  for (const p of reply.parts) {
    if (p.type === 'compare') {
      lines.push(`${p.columns[0]} | ${p.columns[1]}`);
      for (const r of p.rows) lines.push(`${r.label}: ${r.cells[0].text} | ${r.cells[1].text}`);
    } else if (p.type === 'clip') lines.push(`Video: ${p.chapter?.title ?? p.title}`);
    else lines.push(p.text);
  }
  return lines.join('\n');
}

/**
 * The answer once its note was republished: it stays as text, but nothing in it points into the note any more (the
 * lines it marked may have moved or gone). A label becomes its text; a clip is dropped.
 */
export function withheld(a: RxAnswer): RxAnswer {
  const parts: RxPart[] = [];
  for (const p of a.parts) {
    if (p.type === 'point') parts.push({ ...p, mark: null });
    else if (p.type === 'compare') parts.push({ ...p, rows: p.rows.map((r) => ({ label: r.label, cells: [{ text: r.cells[0].text, mark: null }, { text: r.cells[1].text, mark: null }] })) });
    else if (p.type === 'label') parts.push({ type: 'text', text: p.text });
    else if (p.type === 'text') parts.push(p);
  }
  return { ...a, parts, marks: [] };
}
