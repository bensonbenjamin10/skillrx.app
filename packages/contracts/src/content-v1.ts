import { z } from 'zod';
import { ContentId, Sha256, v2Pieces } from './content-blocks';
import { TopicDocumentShape } from './content-document';

/**
 * Schema version 1, frozen (ADR-0008 §1). Nothing authors v1 any more; the API still reads it, because a version
 * stored before the cut-over keeps its document and its signed-off hash exactly as they were. Two places use it:
 * publish (a v1 draft is parsed as v1, then upgraded and checked as v2) and `upgradeV1`, which every read goes through.
 *
 * v1 differs from v2 in four parts without ids (table rows, list items, summary points, case steps) and in `figure`,
 * which v2 replaced with `image`. Spans are v2's: their `go` and `play` links are optional, so a v1 span parses.
 */
const { RichText, Cells, HeadingBlock, TextBlock, PearlBlock, TrapBlock, IndiaBlock, MnemonicBlock, QuestionBlock, AlgorithmBlock } = v2Pieces;
const { TableBlock, ListBlock, SummaryBlock, CaseBlock } = v2Pieces;

const TableBlockV1 = TableBlock.extend({ rows: z.array(Cells).min(1).max(60) });
const ListBlockV1 = ListBlock.extend({ items: z.array(RichText).min(1).max(40) });
const SummaryBlockV1 = SummaryBlock.extend({ points: z.array(RichText).min(1).max(20) });
const CaseBlockV1 = CaseBlock.extend({
  steps: z.array(z.strictObject({ prompt: RichText, questionId: ContentId.optional(), reveal: RichText })).min(1).max(12),
});
/** v1's picture. No committed pack and no published version ever held one; it cannot be upgraded (no source, no size). */
const FigureBlockV1 = HeadingBlock.pick({ id: true, page: true, segments: true }).extend({
  type: z.literal('figure'),
  kind: z.enum(['image', 'diagram', 'algorithm']),
  url: z.url({ protocol: /^https$/ }),
  sha256: Sha256,
  alt: z.string().min(1).max(500),
  caption: RichText.optional(),
  credit: z.string().min(1).max(300),
});

export const BlockV1 = z.discriminatedUnion('type', [
  HeadingBlock,
  TextBlock,
  PearlBlock,
  TrapBlock,
  IndiaBlock,
  TableBlockV1,
  FigureBlockV1,
  ListBlockV1,
  MnemonicBlock,
  CaseBlockV1,
  QuestionBlock,
  SummaryBlockV1,
  AlgorithmBlock,
]);
export type BlockV1 = z.infer<typeof BlockV1>;


/** A v1 document, field by field (publish parses a stored v1 draft with this, then upgrades it). */
export const TopicDocumentShapeV1 = TopicDocumentShape.extend({ schemaVersion: z.literal(1), blocks: z.array(BlockV1).min(1).max(300) });
export type TopicDocumentV1 = z.infer<typeof TopicDocumentShapeV1>;
