import type { Block, PageRef, Question, Span, TopicDocument } from '@skillrx/contracts';

/**
 * The search index's passages for one note (ADR-0014): what a doctor's words are matched against, and what Rx is
 * given to answer from. Cut by block type, so a hit lands on the row, item or node that answers (a table by row with
 * its columns named, a list in groups of items), never on half a sentence of a table. Pure.
 *
 * Never in a passage: a case's reveals (search must not give away what happened next), and so nothing after a case's
 * first step either, since a later step's prompt or question usually restates the reveal before it; questions'
 * options, answers and explanations (only the stem); media slots (drafts only); and the question blocks themselves.
 */
export interface PassageDraft {
  kind: 'block' | 'question';
  /** The block id, or the question id for a question. */
  anchorId: string;
  /**
   * The part the passage starts at (a table row, the first list item or algorithm node of a group), when it is one.
   * For a question: the block that asks it (its question block, or the case), so search can open the reader there.
   */
  part: string | null;
  /** 0, 1, 2… within one anchor: a long block gives several passages. */
  seq: number;
  blockType: string;
  /** "Diagnosis › Duke criteria": the level-1 and level-2 headings the passage sits under. */
  section: string | null;
  /**
   * A block: the id of the level-1 heading whose section holds it, '' for the note's opening (what a doctor saves as
   * a section, contracts `sectionAt`). A question: null, it is found by its own id.
   */
  sectionId: string | null;
  text: string;
  pageFrom: number | null;
  pageTo: number | null;
  /** The depths that see it; null: every depth. */
  segments: string[] | null;
  /** What is embedded (topic — section, then the text): equal across versions, it keeps its vector. */
  embedText: string;
}

/** Medico's lesson (AI-009): small enough to stay on one idea, well under the embedding model's input limit. */
export const PASSAGE_MAX_CHARS = 1200;

const spans = (s: readonly Span[]): string => s.map((x) => x.text).join('').replace(/\s+/g, ' ').trim();

/** The text a passage is embedded as: the topic and section name the context, then the passage (Medico's finding). */
export const embedText = (title: string, section: string | null, text: string): string => `${[title, section].filter(Boolean).join(' — ')}\n${text}`;

/** Splits at sentence ends into pieces of at most `max`; a sentence longer than that is cut at a space. */
export function splitText(text: string, max = PASSAGE_MAX_CHARS): string[] {
  if (text.length <= max) return text ? [text] : [];
  const out: string[] = [];
  let cur = '';
  for (const sentence of text.split(/(?<=[.!?;])\s+/)) {
    if (cur && cur.length + 1 + sentence.length > max) {
      out.push(cur);
      cur = '';
    }
    cur = cur ? `${cur} ${sentence}` : sentence;
    while (cur.length > max) {
      const at = cur.lastIndexOf(' ', max);
      const cut = at > max / 2 ? at : max;
      out.push(cur.slice(0, cut).trim());
      cur = cur.slice(cut).trim();
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** Groups parts (list items, algorithm nodes) into passages of at most `max`, each starting at its first part. */
function grouped(head: string | null, items: ReadonlyArray<{ id: string; text: string }>, max = PASSAGE_MAX_CHARS): Array<{ part: string | null; text: string }> {
  const out: Array<{ part: string | null; text: string }> = [];
  let cur: { part: string | null; text: string } | null = null;
  for (const it of items) {
    const line = it.text;
    if (!line) continue;
    if (cur && cur.text.length + 1 + line.length > max) {
      out.push(cur);
      cur = null;
    }
    if (!cur) cur = { part: it.id, text: head ? `${head}\n${line}` : line };
    else cur.text += `\n${line}`;
  }
  if (cur) out.push(cur);
  return out.flatMap((g) => splitText(g.text, max).map((text) => ({ part: g.part, text })));
}

/** The pieces of one block, before section, page and hash are added. Empty for blocks that hold no searchable words. */
export function blockPieces(b: Block): Array<{ part: string | null; text: string }> {
  const whole = (...xs: Array<string | null | undefined>) => splitText(xs.filter(Boolean).join('\n')).map((text) => ({ part: null, text }));
  switch (b.type) {
    case 'heading':
      return whole(b.text);
    case 'text':
    case 'pearl':
    case 'india':
      return whole(spans(b.content));
    case 'trap':
      return whole([b.title, spans(b.content)].filter(Boolean).join(': '));
    case 'mnemonic':
      return whole(`${b.mnemonic}: ${spans(b.expansion)}`);
    case 'list':
      return grouped(null, b.items.map((i) => ({ id: i.id, text: `- ${spans(i.text)}` })));
    case 'summary':
      return grouped(null, b.points.map((p) => ({ id: p.id, text: `- ${spans(p.text)}` })));
    case 'table':
      // One row a passage, each cell named by its column: "Ferritin: often > 3,000", so the row stands on its own.
      return b.rows.flatMap((r) => {
        const cells = r.cells.map((c, i) => `${b.columns[i] ?? ''}: ${spans(c)}`).join('; ');
        return splitText([b.caption, cells].filter(Boolean).join('\n')).map((text) => ({ part: r.id, text }));
      });
    case 'algorithm':
      return grouped(
        b.title ?? null,
        b.nodes.map((n) => ({ id: n.id, text: `${n.text} ${n.branches.map((x) => `[${x.label}${x.outcome ? `: ${x.outcome}` : ''}]`).join(' ')}` })),
      );
    case 'case':
      // The presentation and the first thing the reader is asked: later prompts build on reveals.
      return whole(b.title, spans(b.presentation), b.steps[0] ? spans(b.steps[0].prompt) : null);
    case 'image':
      return whole(b.caption ? spans(b.caption) : null, b.alt, b.longDescription ? spans(b.longDescription) : null);
    case 'labelled-image':
      return whole(b.title, b.caption ? spans(b.caption) : null, b.alt, ...b.labels.map((l) => [l.text, l.detail ? spans(l.detail) : null].filter(Boolean).join(': ')));
    case 'video':
      return whole(b.title, b.listen, ...b.chapters.map((c) => c.title));
    case 'active-lesson':
      return whole(b.title, b.intro, spans(b.fallback));
    default:
      // question (indexed by its stem, below), media-slot (drafts only).
      return [];
  }
}

/**
 * Each block's section, in one pass: the id of the level-1 heading it sits under (the heading itself included), ''
 * before the first one. The same rule as contracts' `sectionAt`, which Saved stores a section by.
 */
export function sectionIds(blocks: ReadonlyArray<{ id: string; type: string; level?: number }>): Map<string, string> {
  const out = new Map<string, string>();
  let at = '';
  for (const b of blocks) {
    if (b.type === 'heading' && b.level === 1) at = b.id;
    out.set(b.id, at);
  }
  return out;
}

const pages = (p: PageRef | undefined) => ({ pageFrom: p?.from ?? null, pageTo: p?.to ?? null });

/** Every passage of a note, in reading order: its blocks, then the stems of the questions it places (with their block's section, page and depths). */
export function passagesOf(doc: TopicDocument): PassageDraft[] {
  const title = doc.topic.title;
  const out: PassageDraft[] = [];
  const placed = new Map<string, Block>();
  const hidden = new Set<string>();
  let h1: string | null = null;
  let h2: string | null = null;
  const sectionOf = (): string | null => [h1, h2].filter(Boolean).join(' › ') || null;
  const sections = new Map<string, string | null>();
  const ids = sectionIds(doc.blocks);
  for (const b of doc.blocks) {
    if (b.type === 'heading') {
      if (b.level === 1) [h1, h2] = [b.text, null];
      else h2 = b.text;
    }
    if (b.type === 'question') placed.set(b.questionId, b);
    // A case's first step may ask a question: it lives with the case. Later steps' questions are not indexed at all.
    if (b.type === 'case')
      b.steps.forEach((st, i) => {
        if (st.questionId && i === 0) placed.set(st.questionId, b);
        else if (st.questionId) hidden.add(st.questionId);
      });
    const section = sectionOf();
    sections.set(b.id, section);
    blockPieces(b).forEach((p, seq) =>
      out.push({ kind: 'block', anchorId: b.id, part: p.part, seq, blockType: b.type, section, sectionId: ids.get(b.id) ?? '', text: p.text, ...pages(b.page), segments: b.segments ?? null, embedText: embedText(title, section, p.text) }),
    );
  }
  for (const q of doc.questions as Question[]) {
    if (hidden.has(q.id) && !placed.has(q.id)) continue;
    const at = placed.get(q.id);
    const section = at ? (sections.get(at.id) ?? null) : null;
    splitText(spans(q.stem)).forEach((text, seq) =>
      out.push({ kind: 'question', anchorId: q.id, part: at?.id ?? null, seq, blockType: 'question', section, sectionId: null, text, ...pages(at?.page), segments: at?.segments ?? null, embedText: embedText(title, section, text) }),
    );
  }
  return out;
}
