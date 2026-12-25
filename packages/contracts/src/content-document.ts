import { z } from 'zod';
import { Block, CONTENT_SCHEMA_VERSION, ContentId, PageRef, ReadRichText, RichText as AuthoringRichText, Slug } from './content-blocks';
import { type Obj, strictObject, stripObject } from './schema-mode';
import { SegmentId } from './curriculum';
import { warmupReturnIssues } from './warmup';
import { mediaIssues } from './content-media-issues';
import { foldForFind } from './library-fold';
import { ConceptDecl } from './concepts';
import { conceptIssues } from './concept-issues';

/** Option keys, in the order shown. */
export const OptionKey = z.enum(['A', 'B', 'C', 'D', 'E']);
export type OptionKey = z.infer<typeof OptionKey>;

/** The question, card and segment schemas, built per mode from one set of definitions (see ./schema-mode). */
function defineParts(obj: Obj, RichText: typeof AuthoringRichText) {
  /** A citation on the References tab. */
  const Reference = obj({ source: z.string().min(1).max(300), page: z.number().int().positive().optional() });

  /** One card of the "Still confused?" micro-deck (canon 07 part 5): a short lesson, then back to the same place. */
  const MicroCard = obj({
    kind: z.enum(['opener', 'concept', 'compare', 'case', 'pearl', 'recap']),
    title: z.string().min(1).max(120),
    body: RichText,
  });

  /**
   * A question with Medico's tabbed explanation (canon 07 part 2). Tabs: why your pick felt right (one per WRONG
   * option), why the answer is right, memory cues, all options (one per option), references.
   */
  const Question = obj({
    id: ContentId,
    stem: RichText,
    options: z.array(obj({ key: OptionKey, text: RichText })).min(2).max(5),
    correct: OptionKey,
    explanation: obj({
      whyYourPickFeltRight: z.partialRecord(OptionKey, RichText),
      whyRight: RichText,
      memoryCues: z.array(RichText).min(1).max(5),
      allOptions: z.partialRecord(OptionKey, RichText),
      references: z.array(Reference).max(10).default([]),
    }),
    /** Up to 8 cards, offered after two misses on this concept. */
    stillConfused: z.array(MicroCard).min(2).max(8).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    tags: z.array(z.string().min(1).max(60)).max(20).default([]),
    /** The blocks that teach this. A wrong pick links back to the first. */
    teaches: z.array(ContentId).min(1).max(10),
    /** The concepts it tests (R1-20): a doctor's record on a concept is read from her answers to the questions naming it. */
    concepts: z.array(Slug).min(1).max(5).optional(),
  });

  /**
   * A card for spaced recall. `auto`: made by the pipeline from a pearl, mnemonic or missed block; `manual`: written by
   * an editor. `sourcePart`: the part of the source block it comes from (a table row, a label), when it is one.
   */
  const Card = obj({
    id: ContentId,
    front: RichText,
    back: RichText,
    sourceBlockId: ContentId,
    sourcePart: ContentId.optional(),
    kind: z.enum(['auto', 'manual']),
  });

  /** Each segment the topic serves, with its estimated reading time at that depth (canon 07 part 8). */
  const TopicSegment = obj({ segment: SegmentId, minutes: z.number().int().min(1).max(240) });

  return { Reference, MicroCard, Question, Card, TopicSegment };
}

export const { Reference, MicroCard, Question, Card, TopicSegment } = defineParts(strictObject, AuthoringRichText);
export type Question = z.infer<typeof Question>;
export type Card = z.infer<typeof Card>;

/** The same parts for reading: an unknown key is dropped, never refused (TopicRead). */
export const { Question: ReadQuestion, Card: ReadCard, TopicSegment: ReadTopicSegment } = defineParts(stripObject, ReadRichText);

/** A note has at most this many other names, each this long at most. */
export const TOPIC_ALIASES_MAX = 12;
export const TOPIC_ALIAS_MAX = 60;
/** The most other chapters one note may cover (`topic.alsoCovers`). */
export const TOPIC_ALSO_COVERS_MAX = 12;

/**
 * The canonical import format: one JSON document per topic version. It is what the pipeline writes, what an
 * editor replaces, what the reviewing doctor signs off (by its hash) and what the reader is served.
 */
export const TopicDocumentShape = z
  .object({
    schemaVersion: z.literal(CONTENT_SCHEMA_VERSION),
    topic: z
      .object({
        slug: Slug,
        title: z.string().min(1).max(200),
        /** The book (by slug) and chapter number it belongs to. Both must exist (PUT them first). */
        book: Slug,
        chapter: z.number().int().positive(),
        /** Position within the chapter; ties are broken by slug. */
        order: z.number().int().min(0).max(10_000),
        highYield: z.boolean(),
        segments: z.array(TopicSegment).min(1).max(4),
        /**
         * Other names a doctor may type to find this note in the Library: abbreviations ("AKI"), eponyms, old names.
         * Not the title again, nor the printed chapter name (Find reads both already). Signed off with the note.
         * Left out when there are none (an empty list is refused, so one meaning has one hash).
         */
        aliases: z.array(z.string().min(1).max(TOPIC_ALIAS_MAX)).min(1).max(TOPIC_ALIASES_MAX).optional(),
        /**
         * Other chapters of the same book this note also covers, by number (Benson, 18 Dec 2026: one note for short related chapters).
         * The Library and the book's contents show each as covered, opening this note. Not the note's own chapter, no
         * number twice; each must exist in the book, and no other note may cover it already (checked at import).
         * Left out when there are none (an empty list is refused, so one meaning has one hash).
         */
        alsoCovers: z.array(z.number().int().positive()).min(1).max(TOPIC_ALSO_COVERS_MAX).optional(),
      })
      .strict(),
    source: z
      .object({
        pages: PageRef,
        /** Guideline sources named on the trust line ("ICMR 2024", "NTEP 2025"). */
        guidelines: z.array(z.string().min(1).max(120)).max(10).default([]),
      })
      .strict(),
    drafting: z
      .object({
        /** The model that drafted it ("gemini-2.5-pro"), or "editor" when written by hand. */
        model: z.string().min(1).max(100),
        draftedAt: z.iso.datetime({ offset: true }),
        /** The stronger model that reviewed the draft (canon 04 step 3), if any. */
        reviewModel: z.string().min(1).max(100).optional(),
      })
      .strict(),
    /** Up to 3 warm-up questions (canon 07 part 4), by id. */
    warmup: z.array(ContentId).max(3).default([]),
    blocks: z.array(Block).min(1).max(300),
    questions: z.array(Question).max(100).default([]),
    cards: z.array(Card).max(200).default([]),
    /**
     * The concepts this note teaches (R1-20, ADR-0025): other notes link them, and the peek shows the definition.
     * Left out when there are none (an empty list is refused, so one meaning has one hash).
     */
    concepts: z.array(ConceptDecl).min(1).max(30).optional(),
  })
  .strict();

type Doc = z.infer<typeof TopicDocumentShape>;
type Issue = { path: (string | number)[]; message: string };

type AlgorithmBlockT = Extract<Doc['blocks'][number], { type: 'algorithm' }>;

/** An algorithm is a tree: unique node ids, each branch goes to a node or ends in an outcome, no cycles, all reachable. */
function algorithmIssues(b: AlgorithmBlockT, at: (string | number)[], add: (path: Issue['path'], m: string) => void): void {
  const ids = new Map(b.nodes.map((n, i) => [n.id, i] as const));
  const bad = dupes(b.nodes.map((n) => n.id));
  b.nodes.forEach((n, i) => {
    if (bad.has(n.id)) add([...at, 'nodes', i, 'id'], `node id "${n.id}" is used more than once`);
    n.branches.forEach((br, j) => {
      const p = [...at, 'nodes', i, 'branches', j];
      if ((br.to === undefined) === (br.outcome === undefined)) add(p, 'a branch has either `to` (a node) or `outcome`, not both or neither');
      else if (br.to !== undefined && !ids.has(br.to)) add([...p, 'to'], `no node "${br.to}" in this algorithm`);
    });
  });
  if (bad.size) return;
  // Walk from the first node: a node seen again on the current path is a cycle; a node never seen is unreachable.
  const state = new Map<string, 'open' | 'done'>();
  let cycle = false;
  const visit = (id: string): void => {
    state.set(id, 'open');
    for (const br of b.nodes[ids.get(id)!]!.branches) {
      if (br.to === undefined || !ids.has(br.to)) continue;
      const s = state.get(br.to);
      if (s === 'open') cycle = true;
      else if (!s) visit(br.to);
    }
    state.set(id, 'done');
  };
  visit(b.nodes[0]!.id);
  if (cycle) add([...at, 'nodes'], 'the algorithm loops back on itself; it must be a tree');
  b.nodes.forEach((n, i) => !state.has(n.id) && add([...at, 'nodes', i], `node "${n.id}" cannot be reached from the first node`));
}

const dupes = (ids: string[]): Set<string> => {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) (seen.has(id) ? out : seen).add(id);
  return out;
};

/**
 * Aliases are what a doctor types into Find, so they are judged as Find reads them (./library-fold): no stray
 * spaces, something left once punctuation is gone, no two the same, and none that only repeats the title.
 */
function aliasIssues(d: Doc, add: (path: Issue['path'], m: string) => void): void {
  const seen = new Map<string, string>([[foldForFind(d.topic.title), '']]);
  d.topic.aliases?.forEach((alias, i) => {
    const at = ['topic', 'aliases', i];
    const folded = foldForFind(alias);
    const first = seen.get(folded);
    if (alias === '') return; // the schema has said so
    if (alias !== alias.trim() || /\s{2,}/.test(alias)) add(at, 'stray spaces in the alias');
    else if (folded === '') add(at, 'an alias needs a letter or a digit');
    else if (first === '') add(at, 'this is the title again; Find reads the title already');
    else if (first !== undefined) add(at, `"${alias}" and "${first}" read the same to Find; keep one`);
    else seen.set(folded, alias);
  });
}

/** A covered chapter is another chapter, named once. */
function coverIssues(d: Doc, add: (path: Issue['path'], m: string) => void): void {
  const seen = new Set<number>();
  d.topic.alsoCovers?.forEach((n, i) => {
    if (n === d.topic.chapter) add(['topic', 'alsoCovers', i], `chapter ${n} is this note's own chapter`);
    else if (seen.has(n)) add(['topic', 'alsoCovers', i], `chapter ${n} is listed more than once`);
    seen.add(n);
  });
}

/** The cross-reference rules a per-field schema cannot say. Pure; exported for tests. Paths point at the field to fix. */
export function documentIssues(d: Doc): Issue[] {
  const out: Issue[] = [];
  const add = (path: Issue['path'], message: string) => out.push({ path, message });
  const blockIdx = new Map(d.blocks.map((b, i) => [b.id, i] as const));
  const qIds = new Set(d.questions.map((q) => q.id));
  const segs = new Set(d.topic.segments.map((s) => s.segment));

  const dupeCheck = (ids: string[], at: 'blocks' | 'questions' | 'cards', what: string) => {
    const bad = dupes(ids);
    ids.forEach((id, i) => bad.has(id) && add([at, i, 'id'], `${what} id "${id}" is used more than once`));
  };
  dupeCheck(d.blocks.map((b) => b.id), 'blocks', 'block');
  dupeCheck(d.questions.map((q) => q.id), 'questions', 'question');
  dupeCheck(d.cards.map((c) => c.id), 'cards', 'card');
  if (dupes(d.topic.segments.map((s) => s.segment)).size) add(['topic', 'segments'], 'a segment is listed more than once');
  if (d.source.pages.from < 1) add(['source', 'pages'], 'pages start at 1');
  aliasIssues(d, add);
  coverIssues(d, add);

  d.blocks.forEach((b, i) => {
    b.segments?.forEach((s, j) => !segs.has(s) && add(['blocks', i, 'segments', j], `"${s}" is not one of the topic's segments`));
    if (b.type === 'table' && b.rowHeaders && b.columns.length < 2) add(['blocks', i, 'rowHeaders'], 'a table with row headers needs a column of values beside them');
    if (b.type === 'table')
      b.rows.forEach((r, j) => r.cells.length !== b.columns.length && add(['blocks', i, 'rows', j, 'cells'], `a row has ${r.cells.length} cells; the table has ${b.columns.length} columns`));
    if (b.type === 'heading' && b.level !== 1 && b.minutes !== undefined) add(['blocks', i, 'minutes'], 'only a level-1 heading has minutes');
    // A section is the same for every depth: the reader's "In this note" and the first win's "5 sections read" count
    // the level-1 headings, so one shown to some segments only would be counted for a doctor who never sees it.
    if (b.type === 'heading' && b.level === 1 && b.segments !== undefined)
      add(['blocks', i, 'segments'], 'a level-1 heading (a section) is shown to every segment; put `segments` on the blocks under it');
    if (b.type === 'algorithm') algorithmIssues(b, ['blocks', i], add);
    if (b.type === 'case')
      b.steps.forEach((s, j) => s.questionId && !qIds.has(s.questionId) && add(['blocks', i, 'steps', j, 'questionId'], `no question "${s.questionId}" in this topic`));
    if (b.type !== 'question') return;
    const q = d.questions.find((x) => x.id === b.questionId);
    if (!q) {
      add(['blocks', i, 'questionId'], `no question "${b.questionId}" in this topic`);
      return;
    }
    // Retention, not recognition: never directly under the block that teaches it, and after it.
    const prev = d.blocks[i - 1];
    if (prev && q.teaches.includes(prev.id))
      add(['blocks', i], `question "${q.id}" sits directly under "${prev.id}", which teaches it; move it one or two blocks later`);
    const taught = q.teaches.map((t) => blockIdx.get(t)).filter((x): x is number => x !== undefined);
    if (taught.length && Math.min(...taught) > i) add(['blocks', i], `question "${q.id}" comes before the block that teaches it`);
  });

  d.questions.forEach((q, i) => {
    const keys = q.options.map((o) => o.key);
    if (dupes(keys).size) add(['questions', i, 'options'], 'option keys must be different');
    if (!keys.includes(q.correct)) add(['questions', i, 'correct'], `"${q.correct}" is not one of the options`);
    const wrong = keys.filter((k) => k !== q.correct);
    const why = q.explanation.whyYourPickFeltRight;
    wrong.forEach((k) => !why[k] && add(['questions', i, 'explanation', 'whyYourPickFeltRight', k], `explain why ${k} felt right`));
    Object.keys(why).forEach((k) => !wrong.includes(k as never) && add(['questions', i, 'explanation', 'whyYourPickFeltRight', k], `${k} is not a wrong option`));
    const all = q.explanation.allOptions;
    keys.forEach((k) => !all[k] && add(['questions', i, 'explanation', 'allOptions', k], `say something about option ${k}`));
    Object.keys(all).forEach((k) => !keys.includes(k as never) && add(['questions', i, 'explanation', 'allOptions', k], `${k} is not an option`));
    q.teaches.forEach((t, j) => !blockIdx.has(t) && add(['questions', i, 'teaches', j], `no block "${t}" in this topic`));
  });

  d.warmup.forEach((id, i) => !qIds.has(id) && add(['warmup', i], `no question "${id}" in this topic`));
  if (dupes(d.warmup).size) add(['warmup'], 'a warm-up question is listed more than once');
  // Rule L9: each warm-up question is asked again after the last block it teaches (one definition, ./warmup.ts).
  out.push(...warmupReturnIssues(d));
  d.cards.forEach((c, i) => !blockIdx.has(c.sourceBlockId) && add(['cards', i, 'sourceBlockId'], `no block "${c.sourceBlockId}" in this topic`));
  mediaIssues(d, add);
  conceptIssues(d, add);
  return out;
}

/** A topic document, field by field and cross-checked against these rules. This is the import contract. */
export const TopicDocument = TopicDocumentShape.superRefine((d, ctx) => {
  for (const i of documentIssues(d)) ctx.addIssue({ code: 'custom', path: i.path, message: i.message });
});
export type TopicDocument = z.infer<typeof TopicDocument>;
export type TopicDocumentInput = z.input<typeof TopicDocument>;

/** Every place in a note that names a page of a source (a block's page ref, a question's reference): none may while its book's pages are not verified. */
export const pagesNamed = (d: Pick<TopicDocument, 'blocks' | 'questions'>): string[] => [
  ...d.blocks.flatMap((b, i) => (b.page ? [`blocks.${i}.page`] : [])),
  ...d.questions.flatMap((q, i) => q.explanation.references.flatMap((r, n) => (r.page !== undefined ? [`questions.${i}.explanation.references.${n}.page`] : []))),
];
