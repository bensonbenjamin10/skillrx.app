import { z } from 'zod';
import { SegmentId } from './curriculum';
import { type Obj, strictObject, stripObject } from './schema-mode';
import { defineLinks, defineMedia } from './content-media';
import { defineLesson } from './content-lesson';

/**
 * The typed blocks a topic note is made of (canon 07, part 1). Defined ONCE here: the importer validates against it
 * (strict), the API serves it, and the reader parses (the Read* variants, which drop unknown keys) and renders it.
 * Removing or changing a field means a new CONTENT_SCHEMA_VERSION; an added optional field does not.
 * The authoring guide with every block and an example is docs/domains/content.md.
 */
export const CONTENT_SCHEMA_VERSION = 2;

/** A stable id inside one topic: lowercase letters, digits and dashes. Kept across versions so ink, saves and progress stay anchored. */
export const ContentId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$|^[a-z0-9]$/, 'an id is 1–64 lowercase letters, digits or dashes, not starting or ending with a dash');
export type ContentId = z.infer<typeof ContentId>;

/** A slug for a topic, book or concept: the same shape as an id. */
export const Slug = ContentId;

/** SHA-256 (hex, lowercase) of some bytes. */
export const Sha256 = z.string().regex(/^[0-9a-f]{64}$/, 'a sha256 is 64 lowercase hex characters');

/**
 * The block schemas, built twice from this one set of definitions: strict for authoring (import, validate), and
 * stripping unknown keys for reading (see ./schema-mode).
 */
function defineBlocks(obj: Obj, readsV1 = false) {
  const links = defineLinks(obj);
  /**
   * One run of inline text. `concept` links the run to a concept (by slug) for the peek card (R1-20); the pipeline
   * builds those links from the curriculum map, never live.
   */
  const Span = obj({
    text: z.string().min(1).max(4000),
    bold: z.literal(true).optional(),
    italic: z.literal(true).optional(),
    concept: Slug.optional(),
    /** A place in this note (v2, ADR-0008 §2): "see the Duke table, row 3". */
    go: links.Anchor.optional(),
    /** A range of a video in this note (v2): "watch the murmur, 0:40–1:10". At most one of concept, go and play. */
    play: links.PlayRange.optional(),
  });

  /** Rich inline text: a list of spans. A plain string is accepted on import as one unstyled span. */
  const RichText = z.union([
    z.string().min(1).max(4000).transform((text): z.infer<typeof Span>[] => [{ text }]),
    z.array(Span).min(1).max(200),
  ]);

  /** Where in the source book a block comes from ("H21 p.134"). `to` only for a range. */
  const PageRef = obj({ from: z.number().int().positive(), to: z.number().int().positive().optional() }).refine(
    (p) => p.to === undefined || p.to >= p.from,
    { message: 'a page range ends on or after its first page', path: ['to'] },
  );

  /** Every block has these. `segments`: the depths (canon 07 part 8) that show this block; left out, every segment does. */
  const base = {
    id: ContentId,
    page: PageRef.optional(),
    segments: z.array(SegmentId).min(1).optional(),
  };

  const block = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) =>
    obj({ type: z.literal(type), ...base, ...shape });

  /**
   * A section heading. Level 1 starts a numbered section ("1 · What counts as FUO"); level 2 is a sub-heading.
   * `minutes`: the section's estimated reading time, on level 1 only.
   */
  const HeadingBlock = block('heading', {
    level: z.union([z.literal(1), z.literal(2)]),
    text: z.string().min(1).max(200),
    minutes: z.number().int().min(1).max(120).optional(),
  });
  /** Teaching prose (a concept). */
  const TextBlock = block('text', { content: RichText });
  /** A high-yield pearl. Pearls become cards automatically (canon 07 part 7). */
  const PearlBlock = block('pearl', { content: RichText });
  /** "Where people go wrong": the distractor analysis written into the note (canon 07 part 3). */
  const TrapBlock = block('trap', { title: z.string().min(1).max(120).optional(), content: RichText });
  /** "India vs the textbook": where Indian practice differs (NTEP, ICMR, drug cost). Names its sources. */
  const IndiaBlock = block('india', { content: RichText, sources: z.array(z.string().min(1).max(120)).min(1).max(10) });
  /**
   * A table. Every row has exactly one cell per column. `rowHeaders` (default false) says the first column names its row
   * ("Infective · … · …"), so a phone may draw each row as a card titled by it. Leave it off when the columns are
   * independent lists (major and minor criteria): a card titled by one column would pair cells that are not a pair.
   */
  /**
   * Reading only (`readsV1`): a learner build may meet a core that still serves v1 parts (no ids) during a deploy, so
   * the read schema gives a part without an id the positional id the API's upgrade gives it (`r1…`, `i1…`, `p1…`,
   * `s1…`; ./content-upgrade). Authoring never does: import takes v2 only.
   */
  const parts = <S extends z.ZodType>(schema: S, prefix: string, key: string): S => {
    if (!readsV1) return schema;
    const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
    const up = (x: unknown, i: number) => (isObj(x) ? ('id' in x || key === 'cells' || key === 'text' ? x : { id: `${prefix}${i + 1}`, ...x }) : { id: `${prefix}${i + 1}`, [key]: x });
    return z.preprocess((xs) => (Array.isArray(xs) ? xs.map(up) : xs), schema) as unknown as S;
  };

  /** v2 gives every part an id (ADR-0008 §2): table rows, list items, summary points and case steps. */
  const Cells = z.array(RichText).min(1).max(8);
  const Item = obj({ id: ContentId, text: RichText });
  const TableBlock = block('table', {
    caption: z.string().min(1).max(300).optional(),
    rowHeaders: z.boolean().optional(),
    columns: z.array(z.string().min(1).max(120)).min(1).max(8),
    rows: parts(z.array(obj({ id: ContentId, cells: Cells })).min(1).max(60), 'r', 'cells'),
  });

  const ListBlock = block('list', { style: z.enum(['bullet', 'number']), items: parts(z.array(Item).min(1).max(40), 'i', 'text') });
  /** A mnemonic and what it stands for. Mnemonics become cards automatically. */
  const MnemonicBlock = block('mnemonic', { mnemonic: z.string().min(1).max(120), expansion: RichText });
  /**
   * A case walked as a patient (canon 07 part 6): a presentation, then steps where the reader decides. A step may ask
   * one of the topic's questions; its `reveal` is what happened next.
   */
  const CaseBlock = block('case', {
    title: z.string().min(1).max(200).optional(),
    presentation: RichText,
    steps: z
      .array(obj({ id: ContentId, prompt: RichText, questionId: ContentId.optional(), reveal: RichText }))
      .min(1)
      .max(12)
      .apply((steps) => parts(steps, 's', 'prompt')),
  });
  /** An in-note question: shows one of the topic's questions here. It must sit one or two blocks after what it tests. */
  const QuestionBlock = block('question', { questionId: ContentId });
  /**
   * A small decision tree drawn as an interactive algorithm (canon 07). The reader starts at the first node; each
   * branch either goes to another node (`to`) or ends in an `outcome`. No cycles; every node is reachable.
   */
  const AlgorithmNode = obj({
    id: ContentId,
    text: z.string().min(1).max(300),
    branches: z
      .array(obj({ label: z.string().min(1).max(120), to: ContentId.optional(), outcome: z.string().min(1).max(500).optional() }))
      .min(1)
      .max(6),
  });
  const AlgorithmBlock = block('algorithm', { title: z.string().min(1).max(200).optional(), nodes: z.array(AlgorithmNode).min(1).max(30) });
  /** The topic's summary points. */
  const SummaryBlock = block('summary', { points: parts(z.array(Item).min(1).max(20), 'p', 'text') });
  const { ImageBlock, LabelledImageBlock, VideoBlock, MediaSlotBlock } = defineMedia(obj, base, RichText, links);
  const { ActiveLessonBlock } = defineLesson(obj, base, RichText, readsV1);

  const Block = z.discriminatedUnion('type', [
    HeadingBlock,
    TextBlock,
    PearlBlock,
    TrapBlock,
    IndiaBlock,
    TableBlock,
    ListBlock,
    MnemonicBlock,
    CaseBlock,
    QuestionBlock,
    SummaryBlock,
    AlgorithmBlock,
    ImageBlock,
    LabelledImageBlock,
    VideoBlock,
    ActiveLessonBlock,
    MediaSlotBlock,
  ]);

  return {
    Span, RichText, PageRef, HeadingBlock, TextBlock, PearlBlock, TrapBlock, IndiaBlock, TableBlock, ListBlock, MnemonicBlock,
    CaseBlock, QuestionBlock, AlgorithmNode, AlgorithmBlock, SummaryBlock, ImageBlock, LabelledImageBlock, VideoBlock,
    ActiveLessonBlock, MediaSlotBlock, Block, Item, Cells,
  };
}

const authoring = defineBlocks(strictObject);
/** Internal: the pieces the frozen v1 schema (./content-v1) reuses. */
export const v2Pieces = authoring;
export const {
  Span, RichText, PageRef, HeadingBlock, TextBlock, PearlBlock, TrapBlock, IndiaBlock, TableBlock, ListBlock, MnemonicBlock,
  CaseBlock, QuestionBlock, AlgorithmNode, AlgorithmBlock, SummaryBlock, ImageBlock, LabelledImageBlock, VideoBlock,
  ActiveLessonBlock, MediaSlotBlock, Block,
} = authoring;
export type Span = z.infer<typeof Span>;
export type RichText = z.infer<typeof RichText>;
export type PageRef = z.infer<typeof PageRef>;

/** The same blocks for reading: an unknown key is dropped, never refused (TopicRead, recall cards). */
export const { Span: ReadSpan, RichText: ReadRichText, PageRef: ReadPageRef, Block: ReadBlock } = defineBlocks(stripObject, true);

export type Block = z.infer<typeof Block>;
export type BlockInput = z.input<typeof Block>;
export type BlockType = Block['type'];
export const BLOCK_TYPES = Block.options.map((o) => o.shape.type.value) as readonly BlockType[];
