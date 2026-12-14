import { CONCEPT_DEFINITION_MAX, CONCEPT_SPANS_PER_PART } from './concepts';

/**
 * Where a note's concept links sit, and the import rules for them (R1-20, ADR-0025). Pure; `documentIssues`
 * (./content-document) runs `conceptIssues`, and the content context writes its link rows from `conceptSpans`, so
 * the rule and the rows read a note the same way.
 */

type Path = (string | number)[];
type Add = (path: Path, message: string) => void;
type SpanLike = { text: string } & Record<string, unknown>;

interface Doc {
  blocks: ReadonlyArray<{ id: string; type: string; segments?: readonly string[] | undefined } & Record<string, unknown>>;
  questions: ReadonlyArray<{ concepts?: readonly string[] | undefined } & Record<string, unknown>>;
  cards: ReadonlyArray<object>;
  concepts?: ReadonlyArray<{ slug: string; name: string; block: string; definition: readonly SpanLike[] }> | undefined;
}

/** A concept link in a block, with where it sits and the words around it. */
export interface ConceptSpan {
  slug: string;
  /** The block's index and id. */
  block: number;
  blockId: string;
  /** The part (table row, list item, step, label) it sits in; null for the block's own text. */
  part: string | null;
  /** The level-1 heading whose section holds the block: its index, or -1 before the note's first section. */
  section: number;
  path: Path;
  /** The rich text it sits in, joined, and where in it the span starts and ends. */
  text: string;
  from: number;
  to: number;
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isSpan = (x: unknown): x is SpanLike => isObj(x) && typeof x.text === 'string' && !('id' in x);

/** Every rich text (a list of spans) under `value`, with its path and the part it sits in (the nearest object with an id). */
function* richTexts(value: unknown, path: Path, part: string | null): Generator<{ path: Path; part: string | null; spans: SpanLike[] }> {
  if (Array.isArray(value)) {
    if (value.length > 0 && value.every(isSpan)) {
      yield { path, part, spans: value };
      return;
    }
    for (let i = 0; i < value.length; i++) yield* richTexts(value[i], [...path, i], part);
    return;
  }
  if (!isObj(value)) return;
  const here = typeof value.id === 'string' ? value.id : part;
  for (const [k, v] of Object.entries(value)) if (v && typeof v === 'object') yield* richTexts(v, [...path, k], here);
}

/** The level-1 heading above each block (the block itself when it is one), by index; -1 before the first. */
export function sectionsOf(blocks: Doc['blocks']): number[] {
  let at = -1;
  return blocks.map((b, i) => (b.type === 'heading' && b.level === 1 ? (at = i) : at));
}

/** The note's concept links, in reading order. Only spans inside blocks link (questions name concepts in a list). */
export function conceptSpans(d: Pick<Doc, 'blocks'>): ConceptSpan[] {
  const sections = sectionsOf(d.blocks);
  const out: ConceptSpan[] = [];
  d.blocks.forEach((b, i) => {
    const { id: _id, ...fields } = b;
    for (const rt of richTexts(fields, ['blocks', i], null)) {
      let from = 0;
      rt.spans.forEach((s, j) => {
        const to = from + s.text.length;
        if (typeof s.concept === 'string')
          out.push({ slug: s.concept, block: i, blockId: b.id, part: rt.part, section: sections[i]!, path: [...rt.path, j], text: rt.spans.map((x) => x.text).join(''), from, to });
        from = to;
      });
    }
  });
  return out;
}

/** The import rules for declarations, links and the concepts a question names (ADR-0025). */
export function conceptIssues(d: Doc, add: Add): void {
  const blocks = new Map(d.blocks.map((b) => [b.id, b] as const));
  const seen = new Set<string>();
  d.concepts?.forEach((c, i) => {
    const at = ['concepts', i];
    if (seen.has(c.slug)) add([...at, 'slug'], `concept "${c.slug}" is declared more than once`);
    seen.add(c.slug);
    const b = blocks.get(c.block);
    if (!b) add([...at, 'block'], `no block "${c.block}" in this topic`);
    else if (b.type === 'media-slot') add([...at, 'block'], `"${c.block}" is a media slot; name the block that teaches it`);
    else if (b.segments) add([...at, 'block'], `"${c.block}" is shown to some depths only; a concept is taught where every doctor reads it`);
    c.definition.forEach((s, j) => {
      const extra = Object.keys(s).filter((k) => k !== 'text' && k !== 'bold' && k !== 'italic');
      if (extra.length) add([...at, 'definition', j], `a definition is words with bold and italic only; take off ${extra.join(' and ')}`);
    });
    if (!c.name.trim()) add([...at, 'name'], 'a concept needs a name');
    if (!c.definition.some((s) => s.text.trim())) add([...at, 'definition'], 'a definition needs words');
    const length = c.definition.reduce((n, s) => n + s.text.length, 0);
    if (length > CONCEPT_DEFINITION_MAX) add([...at, 'definition'], `${length} characters; a definition is read whole, so it has at most ${CONCEPT_DEFINITION_MAX}`);
  });

  // A link outside the blocks is not drawn: a question names what it tests, a card is shown as written.
  for (const [where, value] of [['questions', d.questions], ['cards', d.cards]] as const)
    for (const rt of richTexts(value, [where], null))
      rt.spans.forEach((s, j) => s.concept !== undefined && add([...rt.path, j, 'concept'], `a concept is linked in the note's blocks; ${where === 'questions' ? 'a question names what it tests in its `concepts`' : 'take the link off the card'}`));
  d.questions.forEach((q, i) => {
    const names = q.concepts ?? [];
    if (new Set(names).size !== names.length) add(['questions', i, 'concepts'], 'a concept is named more than once');
  });

  // Links are sparse (board rule C1): a few per part, and a concept once per section as one doctor reads it (two
  // links whose blocks no depth shows together do not count against each other).
  const perPart = new Map<string, number>();
  const perSection = new Map<string, Array<readonly string[] | undefined>>();
  const together = (a: readonly string[] | undefined, b: readonly string[] | undefined) => !a || !b || a.some((x) => b.includes(x));
  for (const s of conceptSpans(d)) {
    const part = `${s.block}\u0000${s.part ?? ''}`;
    const n = (perPart.get(part) ?? 0) + 1;
    perPart.set(part, n);
    if (n === CONCEPT_SPANS_PER_PART + 1) add(s.path, `more than ${CONCEPT_SPANS_PER_PART} concept links in one ${s.part ? 'row or item' : 'paragraph'}; links are kept for the few that matter`);
    const once = `${s.section}\u0000${s.slug}`;
    const depths = d.blocks[s.block]!.segments;
    const before = perSection.get(once) ?? [];
    if (before.some((x) => together(x, depths))) add([...s.path, 'concept'], `"${s.slug}" is already linked in this section; link a concept once per section`);
    perSection.set(once, [...before, depths]);
  }
}
