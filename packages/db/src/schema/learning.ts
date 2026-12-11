import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, pgSchema, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** The learning context owns this schema. No other context reads these tables (CLAUDE.md §2). */
export const learning = pgSchema('learning');

/**
 * Where a doctor is in a topic's note: the block at the top of their screen, synced across devices. One row per
 * doctor and topic. `at` is when the device saw that block (the device's clock, never later than the server's), and a
 * save only lands if it is newer than the stored one: last write wins by `at`, so a slow request from an old device
 * cannot move a doctor back. `doctor_id` is identity's id and `topic_slug` content's slug for good, both carried
 * without a foreign key: contexts never join each other's tables.
 */
export const positions = learning.table(
  'positions',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    /** The topic version the block was read in. */
    topicVersion: integer('topic_version').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
    /**
     * The furthest block reached in this topic (R1-08 review): never moves back when the doctor scrolls up. For a
     * metered doctor it moves forward at most one block per 10 s of wall time (learning's domain/reach.ts); the meter's
     * limit opens reading up to it. Null on rows saved before it existed (the saved block stands in).
     */
    furthestBlockId: text('furthest_block_id'),
    /** The reach clock: when `furthest_block_id` last moved, carried forward like the meter's cursor. */
    furthestAt: timestamp('furthest_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ name: 'positions_pk', columns: [t.doctorId, t.topicSlug] })],
);

/**
 * Every answer a doctor gives to a topic's question, in the warm-up or in the note. `correct` is decided by the server
 * from the live, signed-off version, never taken from the app, and `correct_option` is the key it was graded against,
 * so a replay returns the verdict the doctor was given even after the question leaves the note. The first answer per
 * (doctor, topic, question, phase) counts (`counted`, at most one by a partial unique index), across versions: a kept
 * question keeps its id and answer (content refuses a changed answer under the same id), so a republish keeps the
 * doctor's marks. Later answers are practice, kept for "Still confused?" and never weighed in mastery. `id` is made by
 * the app, so a retried or re-synced answer is recorded once.
 */
export const attempts = learning.table(
  'attempts',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    questionId: text('question_id').notNull(),
    /** 'warmup': the optional strip at the top; 'note': an in-note question or a case step. */
    phase: text('phase').notNull(),
    chosen: text('chosen').notNull(),
    /** 'sure' or 'guess', given before the reveal. */
    confidence: text('confidence').notNull(),
    correct: boolean('correct').notNull(),
    /** The right option when it was graded. Null only on answers recorded before migration 0007. */
    correctOption: text('correct_option'),
    counted: boolean('counted').notNull(),
    /** When the doctor answered (the device's clock, never later than the server's: answers can sync later). */
    answeredAt: timestamp('answered_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('attempts_counted_question_uq').on(t.doctorId, t.topicSlug, t.questionId, t.phase).where(sql`${t.counted}`),
    index('attempts_doctor_topic_idx').on(t.doctorId, t.topicSlug, t.answeredAt),
    check('attempts_phase_ck', sql`${t.phase} in ('warmup', 'note')`),
    check('attempts_confidence_ck', sql`${t.confidence} in ('sure', 'guess')`),
    check('attempts_chosen_ck', sql`${t.chosen} in ('A', 'B', 'C', 'D', 'E')`),
    check('attempts_correct_option_ck', sql`${t.correctOption} in ('A', 'B', 'C', 'D', 'E')`),
  ],
);

/**
 * A topic the doctor finished: they reached the end of its note and tapped Finish (spine steps 9 and 10). One row per
 * doctor and topic, the first finish; finishing again changes nothing. `reading_seconds` is the time the app saw the
 * note open and in front of the doctor in the session that finished it (capped), used only to make the planner's time
 * estimates personal; it decides no access.
 */
export const completions = learning.table(
  'completions',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    readingSeconds: integer('reading_seconds'),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ name: 'completions_pk', columns: [t.doctorId, t.topicSlug] }),
    check('completions_reading_seconds_ck', sql`${t.readingSeconds} is null or ${t.readingSeconds} between 0 and 14400`),
  ],
);
