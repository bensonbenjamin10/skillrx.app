import type { RxAnswer } from '@skillrx/contracts';
import type { DemoReply } from './demo-reply';

/**
 * The demo's conversation, in time order, as plain data (boards DemoWeb and its sizes). The stored first answer is
 * free, so the count starts at the visitor's full share; after that every number is the server's.
 */
export interface Turn {
  id: number;
  question: string;
  reply: DemoReply | 'pending';
}
export interface Thread {
  turns: readonly Turn[];
  left: number;
  /** Set once the server says a share ran out: the field gives way to the limit card. */
  limit: 'visitor' | 'shared' | null;
}

export const startThread = (question: string, answer: RxAnswer, perVisitor: number): Thread => ({
  turns: [{ id: 0, question, reply: { kind: 'answer', answer, left: perVisitor } }],
  left: perVisitor,
  limit: null,
});

export const busy = (t: Thread) => t.turns.some((x) => x.reply === 'pending');

/** A new question, or "Try again" on one Rx could not answer (that turn is asked again in place). */
export function ask(t: Thread, question: string, retryId?: number): { thread: Thread; id: number } {
  if (retryId !== undefined)
    return { thread: { ...t, turns: t.turns.map((x) => (x.id === retryId ? { ...x, reply: 'pending' as const } : x)) }, id: retryId };
  const id = Math.max(...t.turns.map((x) => x.id)) + 1;
  return { thread: { ...t, turns: [...t.turns, { id, question, reply: 'pending' }] }, id };
}

/** The server's reply. A limit takes the unanswered question away (it was not answered) and shows the limit card. */
export function settle(t: Thread, id: number, reply: DemoReply): Thread {
  if (reply.kind === 'limit') return { turns: t.turns.filter((x) => x.id !== id), left: reply.left, limit: reply.cap };
  const turns = t.turns.map((x) => (x.id === id ? { ...x, reply } : x));
  return reply.kind === 'unavailable' ? { ...t, turns } : { ...t, turns, left: reply.left };
}

/** Rx's two follow-ups, from the latest answer that has them; none while Rx is answering or after a limit. */
export function askNextOf(t: Thread): readonly string[] {
  if (busy(t) || t.limit) return [];
  for (let i = t.turns.length - 1; i >= 0; i--) {
    const r = t.turns[i]!.reply;
    if (r !== 'pending' && r.kind === 'answer' && r.answer.askNext.length > 0) return r.answer.askNext;
  }
  return [];
}
