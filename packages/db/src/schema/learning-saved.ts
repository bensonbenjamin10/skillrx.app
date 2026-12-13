import { sql } from 'drizzle-orm';
import { check, index, integer, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/**
 * A doctor's own labels for what they save (R1-22; board SavedLabelsPhone): at most four in use, each a name and one
 * of four colours. `id` is the app's. Deleting a label sets `deleted_at`: what was in it stays saved and reads as
 * unlabelled, and comes back under the label when the delete is undone. Only the label deleted last is kept that way;
 * the one before it is removed for good, and the foreign key on `saved_items` then clears it there.
 */
export const savedLabels = learning.table(
  'saved_labels',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    name: text('name').notNull(),
    colour: text('colour').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (t) => [
    index('saved_labels_doctor_idx').on(t.doctorId),
    check('saved_labels_name_ck', sql`char_length(${t.name}) between 1 and 24`),
    check('saved_labels_colour_ck', sql`${t.colour} in ('purple', 'amber', 'blue', 'teal')`),
  ],
);

/**
 * What a doctor saved (R1-22; boards SavedLibrary*): a section of a note (`anchor_id` is its level-1 heading's block
 * id, '' for the note's opening) or a question (`anchor_id` is the question's id). One row per doctor, kind, topic and
 * anchor: saving it again changes its label and line. `title` and `topic_title` are as they were when saved (shown
 * when the live note no longer has the anchor); no note text is kept. `topic_slug` is content's slug, carried without
 * a foreign key: contexts never join each other's tables. Removing an item sets `removed_at`, so the remove can be
 * undone (boards SavedMoreStatesRemove): only the item removed last is kept that way, for a day, and saving its section
 * or question again replaces it. A removed row is never listed, counted or searched.
 */
export const savedItems = learning.table(
  'saved_items',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    kind: text('kind').notNull(),
    topicSlug: text('topic_slug').notNull(),
    anchorId: text('anchor_id').notNull(),
    /** The block the doctor selected in (the app opens the note there); null for a question. */
    fromBlock: text('from_block'),
    topicTitle: text('topic_title').notNull(),
    title: text('title').notNull(),
    line: text('line'),
    labelId: uuid('label_id').references(() => savedLabels.id, { onDelete: 'set null' }),
    topicVersion: integer('topic_version').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    removedAt: timestamp('removed_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('saved_items_anchor_uq').on(t.doctorId, t.kind, t.topicSlug, t.anchorId),
    index('saved_items_label_idx').on(t.labelId),
    check('saved_items_kind_ck', sql`${t.kind} in ('section', 'question')`),
    check('saved_items_title_ck', sql`char_length(${t.title}) between 1 and 300`),
    check('saved_items_line_ck', sql`char_length(${t.line}) between 1 and 80`),
  ],
);
