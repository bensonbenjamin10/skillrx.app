import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { fitPassages, GROUNDED_SYSTEM, groundedPrompt, type GroundedReply, keepGrounded, QUESTION_MAX_CHARS, type Grounded, type Passage } from '../domain/grounding';
import { AiService } from './ai.service';
import type { AiFailureCode } from './port';

/** The reply's schema, sent to the model as JSON Schema and checked on return. */
const GroundedReplySchema: z.ZodType<GroundedReply> = z.object({
  answerable: z.boolean().describe('false when the passages do not answer the question'),
  answer: z.string().describe('the answer in plain words, at most 120 words; empty when not answerable'),
  citations: z.array(z.string()).describe('the ids of the passages the answer uses, most important first'),
});

/** `omitted`: passages left out (blank, or past the budget): a not-in-note answer with omissions may be in the note after all. */
export type GroundedResult = (Grounded & { omitted: number }) | { kind: 'failed'; code: AiFailureCode | 'AI_NO_PASSAGES' | 'AI_QUESTION_INVALID' };

/**
 * Answers a doctor's question from passages the caller chose (the note's live blocks: the caller owns what the doctor
 * may read; this service never reads content). The caller orders them by priority (the block being read and its
 * neighbours first): past the budget the later ones are left out. Scaffolding for Ask Rx (R1-21) and Rx in recall until their boards land.
 */
@Injectable()
export class GroundedAnswerService {
  constructor(@Inject(AiService) private readonly ai: AiService) {}

  async answer(question: string, passages: readonly Passage[]): Promise<GroundedResult> {
    const q = question.trim();
    if (!q || q.length > QUESTION_MAX_CHARS) return { kind: 'failed', code: 'AI_QUESTION_INVALID' };
    const fitted = fitPassages(passages);
    if (fitted.length === 0) return { kind: 'failed', code: 'AI_NO_PASSAGES' };
    const reply = await this.ai.structured({
      purpose: 'ask.grounded',
      system: GROUNDED_SYSTEM,
      prompt: groundedPrompt(q, fitted),
      schema: GroundedReplySchema,
      effort: 'low',
    });
    if (!reply.ok) return { kind: 'failed', code: reply.code };
    return { ...keepGrounded(reply.value, fitted), omitted: passages.length - fitted.length };
  }
}
