import { sql } from 'drizzle-orm';
import { check, index, integer, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/**
 * A doctor's report of a card (POST /v1/cards/:id/report, R1-07 revision 2): something in it looks wrong. Pins what the
 * doctor was shown: the topic's LIVE version at the time (`topic_version`; the card's own creation version is on the
 * card), whether the faces were the live note's or those pinned when the card was made (`shown`), and the source, so
 * the report still names the block after a republish. One per doctor, card and live version: a second report of the
 * same card returns the first until the topic is republished, then the doctor can report it again. `reason` is the
 * doctor's optional words. A report changes nothing about the card or the session; it is the record a reviewer works
 * from (canon 04 step 7; GET /v1/admin/card-reports).
 */
export const cardReports = learning.table(
  'card_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    cardId: uuid('card_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    shown: text('shown').notNull().default('live'),
    sourceKind: text('source_kind').notNull(),
    sourceId: text('source_id').notNull(),
    reason: text('reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('card_reports_card_version_uq').on(t.doctorId, t.cardId, t.topicVersion),
    index('card_reports_doctor_time_idx').on(t.doctorId, t.createdAt),
    index('card_reports_topic_idx').on(t.topicSlug, t.topicVersion, t.sourceId),
    check('card_reports_source_kind_ck', sql`${t.sourceKind} in ('block', 'card', 'question', 'concept')`),
    check('card_reports_shown_ck', sql`${t.shown} in ('live', 'pinned')`),
    check('card_reports_reason_ck', sql`char_length(${t.reason}) <= 500`),
  ],
);

/**
 * "Report an error" in a note (R1-271): something in a question, or in the note where the doctor was reading, looks
 * wrong. `id` is the app's, so a retry is recorded once. `topic_version` is the version the doctor read; `target_id` the
 * question's id, or the block's (`kind` 'block'). A question is reported once per doctor and version; a block as often as
 * the daily limit allows. `what` is the line they picked, `words` their own, optional. Undo deletes the row. It is the
 * record a reviewer works from (GET /v1/admin/note-reports), and changes nothing for the doctor.
 */
export const noteReports = learning.table(
  'note_reports',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    kind: text('kind').notNull(),
    targetId: text('target_id').notNull(),
    what: text('what').notNull(),
    words: text('words'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('note_reports_question_uq').on(t.doctorId, t.topicSlug, t.targetId, t.topicVersion).where(sql`${t.kind} = 'question'`),
    index('note_reports_doctor_time_idx').on(t.doctorId, t.createdAt),
    index('note_reports_topic_idx').on(t.topicSlug, t.topicVersion, t.targetId),
    check('note_reports_kind_ck', sql`${t.kind} in ('question', 'block')`),
    check('note_reports_what_ck', sql`${t.what} in ('answer', 'fact', 'picture', 'outdated', 'other')`),
    check('note_reports_words_ck', sql`char_length(${t.words}) between 1 and 500`),
  ],
);
