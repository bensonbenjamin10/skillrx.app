import { sql } from 'drizzle-orm';
import { boolean, check, customType, index, integer, jsonb, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/** Raw bytes (a stroke's points, as the ink codec spells them, without the base64url). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

/**
 * One change a doctor made to her ink on a note (R1-24b, Pen plan v2.1): strokes added, strokes erased, highlights
 * hidden, dimmed strokes kept where they are now. `id` is the app's (unique per doctor: the key holds both). `step`
 * orders the sends of the change (Undo and Redo); `applied` says how it stands. `body_hash` (the body without `step`
 * and `applied`) tells the same change from another under the same id; null for an Undo that arrived before its
 * change, kept so the change then writes nothing. `frame` (width, text scale, platform, layout, device) is the frame
 * its strokes were written in. `outcome`: what its first arrival could not take (`[{ id, why }]`), answered again on
 * every send. `topic_version`: the version on screen. Records are kept while the doctor has the account.
 */
export const inkChanges = learning.table(
  'ink_changes',
  {
    id: uuid('id').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    topicVersion: integer('topic_version'),
    bodyHash: text('body_hash'),
    frame: jsonb('frame'),
    outcome: jsonb('outcome'),
    applied: boolean('applied').notNull(),
    step: integer('step').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    changedAt: timestamp('changed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.doctorId, t.id] }), index('ink_changes_note_idx').on(t.doctorId, t.topicSlug), check('ink_changes_step_ck', sql`${t.step} >= 1`)],
);

/**
 * One stroke (R1-24b). `block` it belongs to, its `section` (nearest level-1 heading, '' before the first) and `after`
 * (the block before) when written, so ink of a block since removed can still be placed. `topic_version` and
 * `block_print` (content's `b1:` print) are where it was written. `tool` pen or highlighter, `colour`, `size` and
 * `space` as the contract has them. `side` (R1-183): a margin note's side, `left` or `right`, its x from that column
 * edge (`px` only); null on the column. `points`: the codec's bytes, cleared (null) when the stroke has been erased for 30
 * days; the row stays so its records hold. `change_id`: the change that added it.
 */
export const inkStrokes = learning.table(
  'ink_strokes',
  {
    id: uuid('id').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    block: text('block').notNull(),
    section: text('section').notNull(),
    after: text('after'),
    topicVersion: integer('topic_version').notNull(),
    blockPrint: text('block_print').notNull(),
    tool: text('tool').notNull(),
    colour: text('colour').notNull(),
    size: integer('size').notNull(),
    space: text('space').notNull(),
    side: text('side'),
    points: bytea('points'),
    pointCount: integer('point_count').notNull(),
    changeId: uuid('change_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.doctorId, t.id] }),
    index('ink_strokes_note_idx').on(t.doctorId, t.topicSlug),
    check('ink_strokes_tool_ck', sql`${t.tool} in ('pen', 'highlighter')`),
    check('ink_strokes_space_ck', sql`${t.space} in ('px', 'box')`),
    check('ink_strokes_side_ck', sql`${t.side} is null or (${t.side} in ('left', 'right') and ${t.space} = 'px')`),
    check('ink_strokes_count_ck', sql`${t.pointCount} between 1 and 2000`),
  ],
);

/**
 * What a change does to ink or highlights it did not add (R1-24b): `erase` a stroke, `hide` a highlight, `keep` a
 * stroke anchored again to `version` with that version's `print` of its block. An item may name an id not seen yet (a
 * stroke added later stays erased). What shows never depends on the order changes arrived in.
 */
export const inkItems = learning.table(
  'ink_items',
  {
    doctorId: uuid('doctor_id').notNull(),
    changeId: uuid('change_id').notNull(),
    targetId: uuid('target_id').notNull(),
    kind: text('kind').notNull(),
    topicSlug: text('topic_slug').notNull(),
    version: integer('version'),
    print: text('print'),
  },
  (t) => [
    primaryKey({ columns: [t.doctorId, t.changeId, t.targetId, t.kind] }),
    index('ink_items_note_idx').on(t.doctorId, t.topicSlug, t.targetId),
    check('ink_items_kind_ck', sql`${t.kind} in ('erase', 'hide', 'keep')`),
    check('ink_items_keep_ck', sql`(${t.kind} = 'keep') = (${t.version} is not null and ${t.print} is not null)`),
  ],
);

/**
 * A doctor's ink counter on a note: one more for every change that changes what shows (the list's ETag). `swept_at`:
 * when ink's 30-day housekeeping last ran on the note (at most once a day, at her first-arriving change; 5a review M1).
 */
export const inkRevs = learning.table(
  'ink_revs',
  {
    doctorId: uuid('doctor_id').notNull(),
    topicSlug: text('topic_slug').notNull(),
    rev: integer('rev').notNull(),
    sweptAt: timestamp('swept_at', { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.doctorId, t.topicSlug] })],
);
