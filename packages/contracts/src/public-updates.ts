import { z } from 'zod';
import { UpdateArticle, UpdateCard } from './updates';

/**
 * Daily updates as anyone may read them on the public website (ADR-0047): the same signed-off words a doctor reads in the
 * app, without what belongs to a doctor (saves, questions, what they opened) and without the checking doctor's name,
 * because no doctor is named on the site (ADR-0020 §3).
 */
export const PUBLIC_UPDATES_MAX = 60;

/** The subjects an update is for, as headings say them ("Medicine"). */
const Subjects = z.array(z.object({ id: z.string(), name: z.string() }));

export const PublicUpdateCard = UpdateCard.omit({ saved: true, correctedSinceRead: true }).extend({ change: z.string(), subjects: Subjects });
export type PublicUpdateCard = z.infer<typeof PublicUpdateCard>;

export const PublicUpdates = z.object({
  /** Newest first, at most `PUBLIC_UPDATES_MAX`. */
  updates: z.array(PublicUpdateCard),
});
export type PublicUpdates = z.infer<typeof PublicUpdates>;

export const PublicUpdate = UpdateArticle.omit({ saved: true, correctedSinceRead: true, questions: true, checkedBy: true, next: true }).extend({ subjects: Subjects });
export type PublicUpdate = z.infer<typeof PublicUpdate>;
