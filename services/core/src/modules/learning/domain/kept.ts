import type { KeptIn } from '@skillrx/contracts';
import { anchorKey, standings } from './saved';
import type { CountedAnswer } from './model';

/** A note's count, before its title is known. */
export interface NoteCount {
  topicSlug: string;
  count: number;
}

/** The counts of the live notes, titled, most first; a note that is not live (no title) is left out, of the total too. */
export function keptIn(counts: ReadonlyArray<NoteCount>, titles: ReadonlyMap<string, string>): KeptIn {
  const notes = counts
    .flatMap((c) => (c.count > 0 && titles.has(c.topicSlug) ? [{ slug: c.topicSlug, title: titles.get(c.topicSlug)!, count: c.count }] : []))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
  return { total: notes.reduce((n, x) => n + x.count, 0), notes };
}

/**
 * How many questions of each live note stand wrong: the latest counted answer (the margin's rule, {@link standings})
 * among those graded against the note's answer today. `checks`: the questions each live note asks, with their answers.
 */
export function wrongIn(
  answers: ReadonlyArray<Pick<CountedAnswer, 'topicSlug' | 'questionId' | 'correct' | 'correctOption' | 'answeredAt'>>,
  checks: ReadonlyArray<{ slug: string; checks: ReadonlyArray<{ id: string; correct: string }> }>,
): NoteCount[] {
  const keyNow = new Map(checks.flatMap((n) => n.checks.map((c) => [anchorKey({ topicSlug: n.slug, kind: 'question', anchorId: c.id }), c.correct] as const)));
  const applying = answers.filter((a) => {
    const correct = keyNow.get(anchorKey({ topicSlug: a.topicSlug, kind: 'question', anchorId: a.questionId }));
    return correct !== undefined && (a.correctOption === null || a.correctOption === correct);
  });
  const counts = new Map<string, number>();
  for (const [key, standing] of standings(applying)) {
    const slug = key.split('\n')[0]!;
    if (standing === 'wrong') counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return [...counts].map(([topicSlug, count]) => ({ topicSlug, count }));
}
