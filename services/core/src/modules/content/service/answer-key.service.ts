import { Inject, Injectable } from '@nestjs/common';
import type { OptionKey } from '@skillrx/contracts';
import { TOPICS, type Topics } from '../repository/topics';

/** What another context may know of a live topic to grade answers and anchor positions. Answers stay on the server side of this seam. */
export interface LiveAnswerKey {
  slug: string;
  version: number;
  /** Every block id of the live version, in reading order. */
  blockIds: string[];
  /** Every block's type, in the same order (the first win counts teaching blocks). */
  blockTypes: string[];
  /** The quick checks: the questions the note's question blocks show, in reading order. */
  checkIds: string[];
  /** The warm-up questions, by id. */
  warmup: string[];
  questions: Array<{ id: string; options: OptionKey[]; correct: OptionKey; teaches: string[] }>;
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
      checkIds: d.blocks.flatMap((b) => (b.type === 'question' ? [b.questionId] : [])),
      warmup: d.warmup,
      questions: d.questions.map((q) => ({ id: q.id, options: q.options.map((o) => o.key), correct: q.correct, teaches: q.teaches })),
    };
  }
}
