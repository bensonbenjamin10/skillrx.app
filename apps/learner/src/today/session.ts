import type { Today } from '@skillrx/contracts';

type Session = NonNullable<Today['session']>;

/** "Recall 5 cards, 2 min": the same words wherever today's cards are offered. */
export const recallLabel = (r: { cards: number; minutes: number }): string => `Recall ${r.cards} ${r.cards === 1 ? 'card' : 'cards'}, ${r.minutes} min`;

export interface SessionWords {
  title: string;
  line: string;
  /** Said once today's cards are all rated, so a done recall is never simply missing. */
  note: string | null;
  start: string;
  recall: string | null;
  /** How much of the note is behind her, 0 to 1; null before she has begun. */
  progress: number | null;
}

/** The words of Today's ink card with a session on it (ADR-0045). Pure; every number is the server's. */
export function sessionWords(i: { session: Session; left: NonNullable<Today['page']>['left']; recall: Today['recall']; firstDay: boolean; listening: boolean }): SessionWords {
  const { topic, recall: due, questions } = i.session;
  const checks = topic.checks ? `, ${topic.checks} ${topic.checks === 1 ? 'check' : 'checks'} inside` : '';
  const after = questions ? ` ${questions.title}: ${questions.count} questions, ${questions.minutes} min.` : '';
  const at = i.left?.section ? ` At “${i.left.section}”.` : '';
  return {
    title: i.left ? `About ${i.left.minutes} min left` : `${topic.minutes} min${checks}`,
    line: `${topic.title}${at || after ? '.' : ''}${at}${after}`,
    note: !due && !!i.recall && i.recall.answered > 0 ? 'Today’s recall is done.' : null,
    start: i.listening ? 'Resume listening' : i.left ? 'Carry on reading' : i.firstDay ? 'Read my first note' : 'Read today’s note',
    recall: due ? recallLabel(due) : null,
    progress: i.left ? Math.max(0.04, Math.min(0.98, 1 - i.left.minutes / topic.minutes)) : null,
  };
}
