import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { ASK_SYSTEM, type AskPassage, askPrompt, type AskReply, type AskTurn, fitAskPassages, keepAsk, keepOpeners, type KeptAsk, OPENERS_SYSTEM } from '../domain/ask';
import { log } from '../../../platform/log';
import { AiService } from './ai.service';
import type { AiFailureCode } from './port';

const key = z.string().describe('a passage key such as p3');
const AskReplySchema: z.ZodType<AskReply> = z.object({
  answerable: z.boolean().describe('false when the passages do not answer the question'),
  lead: z.string().describe('the answer in one short sentence; empty when not answerable'),
  points: z.array(z.object({ text: z.string(), passage: key, quote: z.string().describe('words copied exactly from that passage'), label: z.string().describe('3 to 6 words naming what that place shows') })),
  compare: z
    .object({
      columns: z.array(z.string()).describe('exactly two column names'),
      rows: z.array(z.object({ label: z.string(), a: z.string(), aPassage: key.nullable(), b: z.string(), bPassage: key.nullable() })),
    })
    .nullable()
    .describe('only when the question is how two things differ; else null'),
  show: z.object({ passage: key, item: z.string().describe('one of that passage\'s Items, exactly as listed') }).nullable(),
  askNext: z.array(z.string()).describe('two follow-up questions, at most 20 characters each'),
  missing: z.string().describe('when not answerable: what the notes do not give; else empty'),
  says: z.string().describe('when not answerable: the nearest thing the notes say about the same disease, drug or topic; empty when no passage is about it, and when answerable'),
  saysPassage: key.nullable(),
});
const OpenersSchema = z.object({ questions: z.array(z.string()).describe('two short questions about the selected line') });

/**
 * The model's time for an answer (the boards' "Reading, up to 8 s"); the app waits a little longer (contracts'
 * RX_ANSWER_WAIT_MS). Asked at low effort: left on the model's default thinking, even a refusal took 7 to 8 s on
 * staging and 6 of 8 real questions ran out of time (eval of 13 Dec 2026). The answer is checked here, not trusted.
 */
export const ASK_TIMEOUT_MS = 8_000;
const OPENERS_TIMEOUT_MS = 5_000;

export type AskResult = KeptAsk | { kind: 'failed'; code: AiFailureCode | 'AI_NO_PASSAGES' };

/**
 * Ask Rx's model calls (R1-21): an answer in typed pieces from passages the caller retrieved, and the two opening
 * questions for a selected line. The caller owns what the doctor may read and maps passage keys back to places; this
 * service never reads content and never sees a block id.
 */
@Injectable()
export class GroundedAskService {
  constructor(@Inject(AiService) private readonly ai: AiService) {}

  /**
   * `as`: the website's demo (ADR-0021) names its calls in the `AI_CALL` log, so its spend can be told from doctors'
   * asks, and gives the reply less room, so one call cannot cost more than the day's ceiling was priced at.
   */
  async ask(question: string, turns: readonly AskTurn[], passages: readonly AskPassage[], selectedLine: string | null = null, as: { purpose: 'ask.demo'; maxOutputTokens: number } | null = null): Promise<AskResult> {
    const fitted = fitAskPassages(passages);
    if (fitted.length === 0) return { kind: 'failed', code: 'AI_NO_PASSAGES' };
    const reply = await this.ai.structured({ purpose: as?.purpose ?? 'ask.rx', ...(as ? { maxOutputTokens: as.maxOutputTokens } : {}), system: ASK_SYSTEM, prompt: askPrompt(question, turns, fitted, selectedLine), schema: AskReplySchema, timeoutMs: ASK_TIMEOUT_MS, effort: 'low' });
    if (!reply.ok) return { kind: 'failed', code: reply.code };
    const kept = keepAsk(reply.value, fitted, question);
    if (kept.kind === 'ungrounded') log.warn('RX_ANSWER_UNGROUNDED', 'an answer was withheld: it did not rest on the passages', { why: kept.why });
    return kept;
  }

  /** Two opening questions about the selected passage; empty when the model is slow or down (the sheet shows none). */
  async openers(passages: readonly AskPassage[], selectedLine: string | null = null): Promise<string[]> {
    const fitted = fitAskPassages(passages, 8_000);
    if (!fitted.some((p) => p.selected)) return [];
    const reply = await this.ai.structured({ purpose: 'ask.openers', system: OPENERS_SYSTEM, prompt: askPrompt('What would help with this line?', [], fitted, selectedLine), schema: OpenersSchema, timeoutMs: OPENERS_TIMEOUT_MS, effort: 'low' });
    return reply.ok ? keepOpeners(reply.value.questions) : [];
  }
}
