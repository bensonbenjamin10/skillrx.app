import { RX_QUESTION_MAX } from '@skillrx/contracts';
import type { DemoReply } from './demo-reply';
import type { PublicSource } from './source';

/** The site's /ask-demo answer: 400 for a question that is not one, else 200 with the reply (ADR-0021). */
export type AskAnswer = { status: 400; body: { error: 'VALIDATION_FAILED' } } | { status: 200; body: DemoReply };

export async function askAnswer(raw: unknown, who: { visitor: string; ip?: string }, source: PublicSource): Promise<AskAnswer> {
  const q = raw && typeof raw === 'object' && 'question' in raw && typeof raw.question === 'string' ? raw.question.trim() : '';
  if (q.length < 2 || q.length > RX_QUESTION_MAX) return { status: 400, body: { error: 'VALIDATION_FAILED' } };
  const reply = await source.askDemo({ question: q, visitor: who.visitor, ...(who.ip ? { ip: who.ip } : {}) });
  return { status: 200, body: reply };
}
