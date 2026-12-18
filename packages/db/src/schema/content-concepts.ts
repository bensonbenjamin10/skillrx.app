import { index, jsonb, primaryKey, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { books, topics, topicVersions } from './content';
import { content } from './content-namespace';

// content.ts re-exports this file, so the import above from './content' is a cycle: use its tables only inside
// `() =>` callbacks (as `references` does), never while this module is first evaluated.

/**
 * Concept links (R1-20, ADR-0025). All three tables hold what the LIVE versions of notes say about concepts: they are
 * written from the signed document inside the publish transaction (as the search index is), replaced when a note is
 * signed off again, and emptied for a note when it is withdrawn. No doctor data.
 */

/**
 * Where each concept is taught: the live note that declares it. `slug` is the key, so two live notes can never both
 * teach one concept; a sign-off that would is refused.
 */
export const conceptHomes = content.table(
  'concept_homes',
  {
    slug: text('slug').primaryKey(),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id),
    versionId: uuid('version_id')
      .notNull()
      .references(() => topicVersions.id),
    bookId: uuid('book_id')
      .notNull()
      .references(() => books.id),
    blockId: text('block_id').notNull(),
    /** The level-1 heading whose section holds the block; null before the note's first section. */
    section: text('section'),
    name: text('name').notNull(),
    /** The definition as signed: a list of spans (bold and italic only). */
    definition: jsonb('definition').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('concept_homes_topic_idx').on(t.topicId)],
);

/** Each place a live note links a concept: a span with `concept` in one of its blocks. */
export const conceptLinks = content.table(
  'concept_links',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id),
    versionId: uuid('version_id')
      .notNull()
      .references(() => topicVersions.id),
    bookId: uuid('book_id')
      .notNull()
      .references(() => books.id),
    slug: text('slug').notNull(),
    blockId: text('block_id').notNull(),
    /** The part (table row, list item, step) the link sits in; null for the block's own text. */
    part: text('part'),
    /** The id of the level-1 heading whose section holds the block ('' before the first), and its words (null there). */
    sectionId: text('section_id').notNull(),
    section: text('section'),
    /** The words around the link (at most 160 characters), for the note's "comes up in" list. */
    line: text('line').notNull(),
    /** Its order in the note. */
    seq: smallint('seq').notNull(),
    /** The depths that see the block; null: every depth. */
    segments: text('segments').array(),
    /** The segments the note serves: a doctor of a segment it does not serve is shown every block (as the reader). */
    topicSegments: text('topic_segments').array().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('concept_links_slug_idx').on(t.slug), index('concept_links_topic_idx').on(t.topicId)],
);

/** The questions of live notes that name a concept (`Question.concepts`): her record on it is read from them. */
export const conceptQuestions = content.table(
  'concept_questions',
  {
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id),
    versionId: uuid('version_id')
      .notNull()
      .references(() => topicVersions.id),
    slug: text('slug').notNull(),
    questionId: text('question_id').notNull(),
    /** The question's right option as signed (R1-20b; null on rows written before it): her answer counts only if graded against it. */
    correct: text('correct'),
  },
  (t) => [primaryKey({ columns: [t.topicId, t.slug, t.questionId] }), index('concept_questions_slug_idx').on(t.slug)],
);
