import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/**
 * A doctor's typed note on one section of a note (R1-24c, Pen plan "Typed notes"): plain text, hers alone. `id` is the
 * app's (unique per doctor: the key holds both). `section`: the level-1 heading's block id, '' before the first.
 * `topic_version` and `heading_print` (content's `b1:` print of the heading, null for '') are where it was written,
 * so a section changed since shows the note as from an earlier version. `step` orders the sends of the note (create 1,
 * then one more per edit, delete or restore); `body_hash` is the last send's body, so the same send again is answered
 * from the row. A note deleted 30 days ago is deleted for good (the notes clock, hourly).
 */
export const sectionNotes = learning.table(
  'section_notes',
  {
    id: uuid('id').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    section: text('section').notNull(),
    text: text('text').notNull(),
    topicVersion: integer('topic_version').notNull(),
    headingPrint: text('heading_print'),
    step: integer('step').notNull(),
    bodyHash: text('body_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.doctorId, t.id] }),
    index('section_notes_note_idx').on(t.doctorId, t.topicSlug),
    check('section_notes_step_ck', sql`${t.step} >= 1`),
    check('section_notes_text_ck', sql`char_length(${t.text}) between 1 and 2000`),
    index('section_notes_deleted_idx').on(t.deletedAt).where(sql`${t.deletedAt} is not null`),
  ],
);
