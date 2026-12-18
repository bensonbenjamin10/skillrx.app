import type { SavedItem, SavedLabel } from '@skillrx/contracts';
import type { CountedAnswer } from './model';

/** One saved thing, by the note and the section or question it is about. */
export const anchorKey = (a: { topicSlug: string; kind: string; anchorId: string }): string => `${a.topicSlug}\n${a.kind}\n${a.anchorId}`;

/**
 * Where a doctor stands on each question: their latest counted answer to it, warm-up or in the note (the rule the
 * margin marks follow). Keyed by `anchorKey` of the question. A question with no counted answer is not in the map;
 * practice answers are never counted, so they do not move it. Two answers with one time: the later in the list wins,
 * and the list comes oldest first (by time answered, then time stored), as the margin's list does.
 */
export function standings(answers: ReadonlyArray<Pick<CountedAnswer, 'topicSlug' | 'questionId' | 'correct' | 'answeredAt'>>): Map<string, 'right' | 'wrong'> {
  const latest = new Map<string, (typeof answers)[number]>();
  for (const a of answers) {
    const key = anchorKey({ topicSlug: a.topicSlug, kind: 'question', anchorId: a.questionId });
    const seen = latest.get(key);
    if (!seen || a.answeredAt.getTime() >= seen.answeredAt.getTime()) latest.set(key, a);
  }
  return new Map([...latest].map(([key, a]) => [key, a.correct ? 'right' : 'wrong']));
}

/** A stored item as the doctor reads it. `now`: the live note's words for it today (title null: it is gone from the live note); undefined: the note is not live. */
export function savedItemView(
  row: {
    id: string;
    kind: SavedItem['kind'];
    topicSlug: string;
    anchorId: string;
    fromBlock: string | null;
    topicTitle: string;
    title: string;
    line: string | null;
    labelId: string | null;
    createdAt: Date;
  },
  now: { topicTitle: string; title: string | null } | undefined,
  labelsInUse: ReadonlySet<string>,
  standing: ReadonlyMap<string, 'right' | 'wrong'>,
): SavedItem {
  return {
    id: row.id,
    kind: row.kind,
    topic: { slug: row.topicSlug, title: now?.topicTitle ?? row.topicTitle },
    anchor: row.anchorId,
    fromBlock: row.fromBlock,
    title: now?.title ?? row.title,
    line: row.line,
    labelId: row.labelId !== null && labelsInUse.has(row.labelId) ? row.labelId : null,
    savedAt: row.createdAt.toISOString(),
    state: now && now.title !== null ? 'ok' : 'changed',
    standing: row.kind === 'question' ? (standing.get(anchorKey(row)) ?? 'notTried') : null,
  };
}

export const savedLabelView = (l: { id: string; name: string; colour: SavedLabel['colour'] }): SavedLabel => ({ id: l.id, name: l.name, colour: l.colour });
