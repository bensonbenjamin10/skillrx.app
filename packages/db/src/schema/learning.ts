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
 * doctor's marks. Later answers are practice and are kept for mastery. `id` is made by the app, so a retried or
 * re-synced answer is recorded once.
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
