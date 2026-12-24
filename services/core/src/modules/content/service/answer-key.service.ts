import { Inject, Injectable } from '@nestjs/common';
import { SegmentId, warmupPlaces, type OptionKey, type WarmupPlace } from '@skillrx/contracts';
import { TOPICS, type NoteFacts, type Topics } from '../repository/topics';

export type { NoteFacts };

/** What another context may know of a live topic to grade answers and anchor positions. Answers stay on the server side of this seam. */
export interface LiveAnswerKey {
  slug: string;
  version: number;
  /** Every block id of the live version, in reading order. */
  blockIds: string[];
  /** Every block's type, in the same order. */
  blockTypes: string[];
  /** The note's sections: its top-level headings, the list the reader shows as "In this note" (the first win counts them). */
  sectionIds: string[];
  /**
   * The note's end: the last two blocks of the whole note, and the last two a doctor sees at each depth. A
   * reading position on one of these is a doctor who reached the end (learning's proof of reading before Finish).
   */
  endBlockIds: string[];
  /** The quick checks: the questions the note's question blocks show, in reading order. */
  checkIds: string[];
  /** The block that shows each quick check, in the same order as `checkIds` (the meter places an answer by it). */
  checkBlockIds: string[];
  /** The warm-up questions, by id. */
  warmup: string[];
  /**
   * Rule L9: where each warm-up question comes back (after the last block it teaches) and the question block or case
   * block that asks it there. The same definition the import check and the content validator run (contracts warmup.ts).
   */
  warmupPlaces: WarmupPlace[];
  questions: Array<{ id: string; options: OptionKey[]; correct: OptionKey; teaches: string[] }>;
  /** The note's active lessons (ADR-0012) and their step ids in order, so a lesson run names real steps. */
  lessons: Array<{ blockId: string; stepIds: string[] }>;
}

/** How many blocks from the end of a note count as "at the end". */
export const END_BLOCKS = 2;

/** The ids of the last `END_BLOCKS` blocks overall and at each depth (a block without `segments` shows at every depth). */
export function endBlocksOf(blocks: ReadonlyArray<{ id: string; segments?: readonly string[] }>): string[] {
  const out = new Set(blocks.slice(-END_BLOCKS).map((b) => b.id));
  for (const seg of SegmentId.options) {
    const seen = blocks.filter((b) => !b.segments || b.segments.includes(seg));
    for (const b of seen.slice(-END_BLOCKS)) out.add(b.id);
  }
  return [...out];
}

/**
 * The answer key of a topic's live, signed-off version, for the learning context (grading, margin marks, positions).
 * Never a draft: never published, withdrawn and unknown are all null, as for the reader.
 */
@Injectable()
export class AnswerKeyService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  async liveKey(slug: string): Promise<LiveAnswerKey | null> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return null;
    const d = live.document;
    return {
      slug: live.slug,
      version: live.version.version,
      blockIds: d.blocks.map((b) => b.id),
      blockTypes: d.blocks.map((b) => b.type),
      sectionIds: d.blocks.flatMap((b) => (b.type === 'heading' && b.level === 1 ? [b.id] : [])),
      endBlockIds: endBlocksOf(d.blocks),
      checkIds: d.blocks.flatMap((b) => (b.type === 'question' ? [b.questionId] : [])),
      checkBlockIds: d.blocks.flatMap((b) => (b.type === 'question' ? [b.id] : [])),
      warmup: d.warmup,
      warmupPlaces: warmupPlaces(d),
      questions: d.questions.map((q) => ({ id: q.id, options: q.options.map((o) => o.key), correct: q.correct, teaches: q.teaches })),
      lessons: d.blocks.flatMap((b) => (b.type === 'active-lesson' ? [{ blockId: b.id, stepIds: b.steps.map((s) => s.id) }] : [])),
    };
  }

  /**
   * For live notes a doctor has touched (learning's reading states): each note's length in blocks, where the asked
   * block sits in it, its sections and which segments see which blocks, and the answers to its quick checks. One query, no document read; a note that is not live is
   * left out.
   */
  noteFacts(asks: ReadonlyArray<{ slug: string; blockId: string | null }>): Promise<NoteFacts[]> {
    return this.topics.noteFacts(asks);
  }
}
