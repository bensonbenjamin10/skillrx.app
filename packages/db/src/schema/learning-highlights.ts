import { sql } from 'drizzle-orm';
import { check, index, integer, jsonb, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/**
 * One call that kept highlights (R1-51; "Keep them" under an Ask Rx answer, and the doctor's own highlighter). `id` is
 * the app's: the record is what makes the call safe to send twice and its Undo final. `outcome` is what the call
 * answered, per mark; `body_hash` tells the same call from another under the same id. `undone_at`: the doctor took
 * the call back (the toast's Undo); a row with it and no body is an Undo that arrived before its call, kept so the
 * call then writes nothing. The record of a call that was not undone goes a month later, at the doctor's next write;
 * an undone one is kept, so its Undo stays final.
 */
export const highlightBatches = learning.table(
  'highlight_batches',
  {
    id: uuid('id').primaryKey(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug'),
    bodyHash: text('body_hash'),
    outcome: jsonb('outcome'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    undoneAt: timestamp('undone_at', { withTimezone: true }),
  },
  (t) => [index('highlight_batches_doctor_idx').on(t.doctorId, t.createdAt)],
);

/**
 * A doctor's highlight in a note: a place, never words. `block`, `part` (row, item, node), `cell` (a table cell's
 * column) and the range of UTF-16 units in that part's text, as the app's anchor has them. `print` is content's
 * fingerprint of the words under a range when it was made (`v1:<hex>`; null without a range), so the list can tell
 * whether the live note still has those words there; no note text is kept. One row per doctor, note and place.
 * `batch_id` and `n`: the call that added it and the mark's number in that call (its Undo removes the call's rows).
 * `id` is the app's when it sent one (R1-24a), else made here.
 * `topic_slug` is content's slug and `ask_id` an ask's id, both carried without a foreign key: contexts never join,
 * and an ask is purged on its own clock.
 */
export const highlights = learning.table(
  'highlights',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    doctorId: uuid('doctor_id').notNull(),
    batchId: uuid('batch_id').notNull(),
    n: integer('n').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version').notNull(),
    block: text('block').notNull(),
    part: text('part'),
    cell: integer('cell'),
    rangeStart: integer('range_start'),
    rangeEnd: integer('range_end'),
    print: text('print'),
    origin: text('origin').notNull(),
    askId: uuid('ask_id'),
    label: text('label'),
    /** How it is drawn (R1-24a, Pen): 'highlight', 'underline' or 'circle'; and its colour. Rows before them are yellow highlights. */
    style: text('style').notNull().default('highlight'),
    colour: text('colour').notNull().default('yellow'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('highlights_place_uq').on(t.doctorId, t.topicSlug, t.block, sql`coalesce(${t.part}, '')`, sql`coalesce(${t.cell}, -1)`, sql`coalesce(${t.rangeStart}, -1)`, sql`coalesce(${t.rangeEnd}, -1)`),
    uniqueIndex('highlights_batch_n_uq').on(t.batchId, t.n),
    check('highlights_origin_ck', sql`${t.origin} in ('doctor', 'rx')`),
    check('highlights_style_ck', sql`${t.style} in ('highlight', 'underline', 'circle')`),
    check('highlights_colour_ck', sql`${t.colour} in ('yellow', 'ink', 'red', 'blue')`),
    check('highlights_ask_ck', sql`(${t.origin} = 'rx') = (${t.askId} is not null)`),
    check('highlights_label_ck', sql`${t.label} is null or (${t.origin} = 'rx' and char_length(${t.label}) between 1 and 200)`),
    check('highlights_range_ck', sql`(${t.rangeStart} is null and ${t.rangeEnd} is null and ${t.print} is null) or (${t.rangeStart} >= 0 and ${t.rangeStart} < ${t.rangeEnd} and ${t.print} is not null)`),
  ],
);
