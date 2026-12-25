import type { PublicUpdate, PublicUpdateCard } from '@skillrx/contracts';
import type { LiveVersion } from './model';
import { toArticle, toCard } from './view';

/** A live update as the public website shows it (ADR-0047): the learner's copy without a doctor's own things or the checking doctor's name. */
export function toPublicCard(live: LiveVersion, subjects: PublicUpdateCard['subjects']): PublicUpdateCard {
  const { saved: _saved, correctedSinceRead: _since, ...card } = toCard(live.document, live.publishedAt, false);
  return { ...card, change: live.document.change, subjects };
}

export function toPublicUpdate(live: LiveVersion, subjects: PublicUpdateCard['subjects'], titles: ReadonlyMap<string, string>): PublicUpdate {
  const { saved: _saved, correctedSinceRead: _since, questions: _questions, checkedBy: _by, next: _next, ...article } = toArticle({ ...live, saved: false, titles, questions: [], next: null });
  return { ...article, subjects };
}
