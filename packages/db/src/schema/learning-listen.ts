import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/**
 * Where a doctor stopped listening to a note (R1-25 P5, server plan §6): the section and the sentence of the Listen
 * script, so "Resume listening from <section>" works on any device. One row per doctor and note; the newest save by
 * `at` (device time put on the server's clock) wins. `topic_version` is the live version the ids were checked against.
 * `finished_at` is set when the server accepted the last sentence of the doctor's script with reach at its block (the
 * proof of reading for Finish topic); a later save that is not the end clears it. `topic_slug` is content's slug,
 * carried without a foreign key: contexts never join each other's tables.
 */
export const listenPlaces = learning.table(
  'listen_places',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    sectionId: text('section_id').notNull(),
    sentenceId: text('sentence_id').notNull(),
    voice: text('voice').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ name: 'listen_places_pk', columns: [t.doctorId, t.topicSlug] }),
    check('listen_places_voice_ck', sql`${t.voice} in ('standard', 'teacher')`),
  ],
);

/**
 * Watch later (R1-25 P6; server plan §7): the videos and active lessons a doctor means to come back to, one row per
 * doctor, note and block. `kind`, `media_ref` (a video's library id, a lesson's block id), `title` and `duration_sec`
 * are the live note's when it was last added, kept so an item a republish dropped still reads as itself. `add_id` is the
 * app's id of the add that last put it in her list (a send again of that add is the same call; its Undo names it):
 * `prior_state` and `prior_at` are what that add replaced (null: there was no item), so an Undo puts it back. `state`:
 * `waiting` (in her list), `watched`, `removed`, or `undone` (its add undone; add ids no longer on the row are in
 * `watch_later_spent`). `state_at` is when it last changed. `topic_slug` is content's slug, carried without a foreign key: contexts never
 * join each other's tables.
 */
export const watchLater = learning.table(
  'watch_later',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    addId: uuid('add_id').notNull(),
    kind: text('kind').notNull(),
    mediaRef: text('media_ref').notNull(),
    title: text('title').notNull(),
    durationSec: integer('duration_sec').notNull(),
    topicVersion: integer('topic_version').notNull(),
    source: text('source').notNull(),
    state: text('state').notNull(),
    priorState: text('prior_state'),
    priorAt: timestamp('prior_at', { withTimezone: true }),
    addedAt: timestamp('added_at', { withTimezone: true }).notNull(),
    stateAt: timestamp('state_at', { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ name: 'watch_later_pk', columns: [t.doctorId, t.topicSlug, t.blockId] }),
    uniqueIndex('watch_later_add_uq').on(t.addId),
    index('watch_later_waiting_idx').on(t.doctorId).where(sql`${t.state} = 'waiting'`),
    check('watch_later_kind_ck', sql`${t.kind} in ('video', 'lesson')`),
    check('watch_later_source_ck', sql`${t.source} in ('listen', 'tap')`),
    check('watch_later_state_ck', sql`${t.state} in ('waiting', 'watched', 'removed', 'undone')`),
    check('watch_later_prior_ck', sql`${t.priorState} is null or ${t.priorState} in ('watched', 'removed', 'undone')`),
    check('watch_later_duration_ck', sql`${t.durationSec} >= 0`),
  ],
);

/**
 * Add ids of Watch later that no longer sit on the item's row (R1-25 P6, PR 197 review M1/L3): an add that was undone
 * (`undone_at`; also an Undo that came before its add), an add that changed nothing because the item waited already,
 * and an add a later add replaced on the row. A send again of such an add, early or late, never puts the item back: it
 * is answered as the item is now. `doctor_id`, `topic_slug` and `block_id` say whose add it was (another doctor's id is
 * a conflict). Undone ids are kept (an Undo is final); the others go after 30 days, swept under the doctor's lock.
 */
export const watchLaterSpent = learning.table(
  'watch_later_spent',
  {
    addId: uuid('add_id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    blockId: text('block_id').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
    undoneAt: timestamp('undone_at', { withTimezone: true }),
  },
  (t) => [index('watch_later_spent_doctor_idx').on(t.doctorId)],
);
