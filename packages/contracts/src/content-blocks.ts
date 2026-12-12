import { z } from 'zod';
import { SegmentId } from './curriculum';

/**
 * The typed blocks a topic note is made of (canon 07, part 1). Defined ONCE here: the importer validates against it,
 * the API serves it, and the reader renders it. Changing a block's shape means a new CONTENT_SCHEMA_VERSION.
 * The authoring guide with every block and an example is docs/domains/content.md.
 */
export const CONTENT_SCHEMA_VERSION = 1;

/** A stable id inside one topic: lowercase letters, digits and dashes. Kept across versions so ink, saves and progress stay anchored. */
export const ContentId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$|^[a-z0-9]$/, 'an id is 1–64 lowercase letters, digits or dashes, not starting or ending with a dash');
export type ContentId = z.infer<typeof ContentId>;

/** A slug for a topic, book or concept: the same shape as an id. */
export const Slug = ContentId;

/**
 * One run of inline text. `concept` links the run to a concept (by slug) for the peek card (R1-20); the pipeline
 * builds those links from the curriculum map, never live.
 */
export const Span = z
  .object({
    text: z.string().min(1).max(4000),
    bold: z.literal(true).optional(),
    italic: z.literal(true).optional(),
    concept: Slug.optional(),
  })
  .strict();
export type Span = z.infer<typeof Span>;

/** Rich inline text: a list of spans. A plain string is accepted on import as one unstyled span. */
export const RichText = z.union([
  z.string().min(1).max(4000).transform((text): Span[] => [{ text }]),
  z.array(Span).min(1).max(200),
]);
export type RichText = z.infer<typeof RichText>;

/** Where in the source book a block comes from ("H21 p.134"). `to` only for a range. */
export const PageRef = z
  .object({ from: z.number().int().positive(), to: z.number().int().positive().optional() })
  .strict()
  .refine((p) => p.to === undefined || p.to >= p.from, { message: 'a page range ends on or after its first page', path: ['to'] });
export type PageRef = z.infer<typeof PageRef>;

/** Every block has these. `segments`: the depths (canon 07 part 8) that show this block; left out, every segment does. */
const base = {
  id: ContentId,
  page: PageRef.optional(),
  segments: z.array(SegmentId).min(1).optional(),
};

const block = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) =>
  z.object({ type: z.literal(type), ...base, ...shape }).strict();

/**
 * A section heading. Level 1 starts a numbered section ("1 · What counts as FUO"); level 2 is a sub-heading.
 * `minutes`: the section's estimated reading time, on level 1 only.
 */
export const HeadingBlock = block('heading', {
  level: z.union([z.literal(1), z.literal(2)]),
  text: z.string().min(1).max(200),
  minutes: z.number().int().min(1).max(120).optional(),
});
/** Teaching prose (a concept). */
export const TextBlock = block('text', { content: RichText });
/** A high-yield pearl. Pearls become cards automatically (canon 07 part 7). */
export const PearlBlock = block('pearl', { content: RichText });
/** "Where people go wrong": the distractor analysis written into the note (canon 07 part 3). */
export const TrapBlock = block('trap', { title: z.string().min(1).max(120).optional(), content: RichText });
/** "India vs the textbook": where Indian practice differs (NTEP, ICMR, drug cost). Names its sources. */
export const IndiaBlock = block('india', { content: RichText, sources: z.array(z.string().min(1).max(120)).min(1).max(10) });
/**
 * A table. Every row has exactly one cell per column. `rowHeaders` (default false) says the first column names its row
 * ("Infective · … · …"), so a phone may draw each row as a card titled by it. Leave it off when the columns are
 * independent lists (major and minor criteria): a card titled by one column would pair cells that are not a pair.
 */
export const TableBlock = block('table', {
  caption: z.string().min(1).max(300).optional(),
  rowHeaders: z.boolean().optional(),
  columns: z.array(z.string().min(1).max(120)).min(1).max(8),
  rows: z.array(z.array(RichText).min(1).max(8)).min(1).max(60),
});
/** SHA-256 (hex, lowercase) of some bytes. */
export const Sha256 = z.string().regex(/^[0-9a-f]{64}$/, 'a sha256 is 64 lowercase hex characters');

/**
 * A picture: a photograph or scan (`image`), a redrawn schematic (`diagram`) or a flowchart (`algorithm`). `credit`
 * names the source and licence ("Redrawn from Harrison's Fig. 20-1"); real images first (canon 04 step 4). The url's
 * host must be an allowed asset host (CONTENT_ASSET_HOSTS) and `sha256` is the image file's hash, so the picture a
 * reviewer signed off cannot be swapped behind the same url.
 */
export const FigureBlock = block('figure', {
  kind: z.enum(['image', 'diagram', 'algorithm']),
  url: z.url({ protocol: /^https$/, error: 'a figure url is https' }),
  sha256: Sha256,
  alt: z.string().min(1).max(500),
  caption: RichText.optional(),
  credit: z.string().min(1).max(300),
});
export const ListBlock = block('list', { style: z.enum(['bullet', 'number']), items: z.array(RichText).min(1).max(40) });
/** A mnemonic and what it stands for. Mnemonics become cards automatically. */
export const MnemonicBlock = block('mnemonic', { mnemonic: z.string().min(1).max(120), expansion: RichText });
/**
 * A case walked as a patient (canon 07 part 6): a presentation, then steps where the reader decides. A step may ask
 * one of the topic's questions; its `reveal` is what happened next.
 */
export const CaseBlock = block('case', {
  title: z.string().min(1).max(200).optional(),
  presentation: RichText,
  steps: z
    .array(z.object({ prompt: RichText, questionId: ContentId.optional(), reveal: RichText }).strict())
    .min(1)
    .max(12),
});
/** An in-note question: shows one of the topic's questions here. It must sit one or two blocks after what it tests. */
export const QuestionBlock = block('question', { questionId: ContentId });
/**
 * A small decision tree drawn as an interactive algorithm (canon 07). The reader starts at the first node; each
 * branch either goes to another node (`to`) or ends in an `outcome`. No cycles; every node is reachable.
 */
export const AlgorithmNode = z
  .object({
    id: ContentId,
    text: z.string().min(1).max(300),
    branches: z
      .array(
        z
          .object({ label: z.string().min(1).max(120), to: ContentId.optional(), outcome: z.string().min(1).max(500).optional() })
          .strict(),
      )
      .min(1)
      .max(6),
  })
  .strict();
export const AlgorithmBlock = block('algorithm', { title: z.string().min(1).max(200).optional(), nodes: z.array(AlgorithmNode).min(1).max(30) });
/** The topic's summary points. */
export const SummaryBlock = block('summary', { points: z.array(RichText).min(1).max(20) });

export const Block = z.discriminatedUnion('type', [
  HeadingBlock,
  TextBlock,
  PearlBlock,
  TrapBlock,
  IndiaBlock,
  TableBlock,
  FigureBlock,
  ListBlock,
  MnemonicBlock,
  CaseBlock,
  QuestionBlock,
  SummaryBlock,
  AlgorithmBlock,
]);
export type Block = z.infer<typeof Block>;
export type BlockInput = z.input<typeof Block>;
export type BlockType = Block['type'];
export const BLOCK_TYPES = Block.options.map((o) => o.shape.type.value) as readonly BlockType[];
