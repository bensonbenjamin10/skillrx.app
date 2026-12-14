import { sql } from 'drizzle-orm';
import { check, integer, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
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
