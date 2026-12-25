import { sql } from 'drizzle-orm';
import { type AnyPgColumn, boolean, check, customType, foreignKey, index, integer, jsonb, smallint, text, timestamp, unique, uniqueIndex, uuid, vector, type PgTableExtraConfigValue } from 'drizzle-orm/pg-core';

import { content } from './content-namespace';

export { content };
export { conceptHomes, conceptLinks, conceptQuestions } from './content-concepts';
export { listenRecordings, listenScripts, listenSpend } from './content-listen';

/**
 * A licensed reference book, the source of notes (never the reading). `specialty_id` is the curriculum catalogue's
 * id, checked by the service: contexts never join each other's tables.
 */
export const books = content.table('books', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  edition: text('edition').notNull(),
  /** How page refs name the book ("H21" in "H21 p.134"). */
  shortLabel: text('short_label').notNull(),
  specialtyId: text('specialty_id').notNull(),
  /** False: the chapters' pages are placeholders nobody has checked against the print, and no learner answer names one. */
  pagesVerified: boolean('pages_verified').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * A numbered part of a book, with its name as printed ("Part 5: Infectious Diseases"). Parts and sections are written
 * only by the import of the book's reviewed contents file (R1-94), never one at a time.
 */
export const bookParts = content.table(
  'book_parts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bookId: uuid('book_id').notNull().references(() => books.id),
    number: integer('number').notNull(),
    title: text('title').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('book_parts_book_number_uq').on(t.bookId, t.number),
    // What a chapter's key points at, so a chapter's part is always a part of the chapter's own book.
    unique('book_parts_id_book_uq').on(t.id, t.bookId),
    check('book_parts_number_ck', sql`${t.number} >= 1`),
  ],
);

/** A numbered section inside a part ("Section 2: Clinical Syndromes"). Half of Harrison's parts have none. */
export const bookSections = content.table(
  'book_sections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    partId: uuid('part_id').notNull().references(() => bookParts.id),
    number: integer('number').notNull(),
    title: text('title').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('book_sections_part_number_uq').on(t.partId, t.number),
    // What a chapter's key points at, so a chapter's section is always a section of the chapter's own part.
    unique('book_sections_id_part_uq').on(t.id, t.partId),
    check('book_sections_number_ck', sql`${t.number} >= 1`),
  ],
);

export const chapters = content.table(
  'chapters',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bookId: uuid('book_id').notNull().references(() => books.id),
    number: integer('number').notNull(),
    title: text('title').notNull(),
    /**
     * The part's name as text: what the Library built in R1-36, the Path and Your weeks group by. The contents import
     * writes the printed part name here too. It goes once those read `part_id` (and a stored "first" of kind part,
     * which names its part by this text, is re-keyed by part number).
     */
    part: text('part'),
    /** The numbered part and section the chapter sits in; null until the book's contents are imported. */
    partId: uuid('part_id'),
    sectionId: uuid('section_id'),
    pageFrom: integer('page_from').notNull(),
    /** Null: open-ended (the book's last chapter, or a chapter saved before its end was known). */
    pageTo: integer('page_to'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t): PgTableExtraConfigValue[] => [
    unique('chapters_book_number_uq').on(t.bookId, t.number),
    check('chapters_pages_ck', sql`${t.pageFrom} >= 1 and (${t.pageTo} is null or ${t.pageTo} >= ${t.pageFrom})`),
    foreignKey({ name: 'chapters_part_fk', columns: [t.partId, t.bookId], foreignColumns: [bookParts.id, bookParts.bookId] }),
    foreignKey({ name: 'chapters_section_fk', columns: [t.sectionId, t.partId], foreignColumns: [bookSections.id, bookSections.partId] }),
    // A composite key with a null in it is not checked at all, so a section never stands without its part.
    check('chapters_section_part_ck', sql`${t.sectionId} is null or ${t.partId} is not null`),
    index('chapters_part_idx').on(t.partId, t.number),
  ],
);

/**
 * A topic: one note. Its slug is its identity for good. Placement (chapter, order) is the live version's, copied on
 * publish; before the first publish it is the first draft's. `live_version_id` null: learners get NOT_FOUND
 * (never published, or withdrawn: `withdrawn_at` set). The live version is always one of this topic's own versions
 * (a composite key on (id, live_version_id)).
 */
export const topics = content.table(
  'topics',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    chapterId: uuid('chapter_id').notNull().references(() => chapters.id),
    sortOrder: integer('sort_order').notNull(),
    liveVersionId: uuid('live_version_id'),
    withdrawnAt: timestamp('withdrawn_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t): PgTableExtraConfigValue[] => [
    index('topics_chapter_idx').on(t.chapterId, t.sortOrder),
    foreignKey({ name: 'topics_live_version_fk', columns: [t.id, t.liveVersionId], foreignColumns: [topicVersions.topicId, topicVersions.id] }),
  ],
);

/**
 * One version of a topic's note. A `draft` is editable and seen only by admins; at most one per topic. Publishing
 * needs a doctor's sign-off and freezes it as `published` (never edited again; a change is a new version). A
 * discarded draft is kept as `discarded` so version numbers and the audit trail stay unambiguous. `document` is the
 * validated import document (@skillrx/contracts TopicDocument); `content_hash` is the SHA-256 of its canonical form,
 * the thing the reviewer signs off.
 */
export const topicVersions = content.table(
  'topic_versions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    topicId: uuid('topic_id').notNull().references((): AnyPgColumn => topics.id),
    version: integer('version').notNull(),
    status: text('status').notNull(),
    schemaVersion: smallint('schema_version').notNull(),
    document: jsonb('document').notNull(),
    contentHash: text('content_hash').notNull(),
    /** Provenance, captured at import: the source book and chapter as they were then, the pages, how it was drafted. */
    sourceBookSlug: text('source_book_slug').notNull(),
    sourceBookTitle: text('source_book_title').notNull(),
    sourceEdition: text('source_edition').notNull(),
    sourceBookShortLabel: text('source_book_short_label').notNull(),
    sourceChapterNumber: integer('source_chapter_number').notNull(),
    sourceChapterTitle: text('source_chapter_title').notNull(),
    sourcePageFrom: integer('source_page_from').notNull(),
    sourcePageTo: integer('source_page_to'),
    draftingModel: text('drafting_model').notNull(),
    draftedAt: timestamp('drafted_at', { withTimezone: true }).notNull(),
    reviewModel: text('review_model'),
    /**
     * What lists read of the document without opening it (R1-93): its `topic` object, its level-1 headings in order,
     * and how many quick checks it has. Written with the document, by the one function that derives them. Null on a
     * row written before these columns; a fill sets those, and a reader derives them meanwhile.
     */
    meta: jsonb('meta'),
    outline: jsonb('outline'),
    checks: integer('checks'),
    /** The admin who last wrote the draft. */
    editedBy: uuid('edited_by').notNull(),
    /**
     * Sign-off (D-19): the signing doctor (identity's doctor id, the caller), the name on the trust line (from
     * identity's public name at sign-off, never typed), a note.
     */
    signedOffBy: uuid('signed_off_by'),
    reviewerDisplay: text('reviewer_display'),
    signOffNote: text('sign_off_note'),
    signedOffAt: timestamp('signed_off_at', { withTimezone: true }),
    /** The signer also last edited the draft. Allowed (one admin may both edit and review), and recorded. */
    selfReviewed: boolean('self_reviewed'),
    withdrawnAt: timestamp('withdrawn_at', { withTimezone: true }),
    withdrawReason: text('withdraw_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('topic_versions_topic_version_uq').on(t.topicId, t.version),
    unique('topic_versions_topic_id_uq').on(t.topicId, t.id),
    uniqueIndex('topic_versions_one_draft_uq').on(t.topicId).where(sql`${t.status} = 'draft'`),
    check('topic_versions_status_ck', sql`${t.status} in ('draft', 'published', 'discarded')`),
    check(
      'topic_versions_signed_off_ck',
      sql`${t.status} <> 'published' or (${t.signedOffBy} is not null and ${t.reviewerDisplay} is not null and ${t.signedOffAt} is not null and ${t.selfReviewed} is not null)`,
    ),
  ],
);

/** Every admin write in this context, in the same transaction as the write. Kept for good. */
export const audit = content.table(
  'audit',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    actorId: uuid('actor_id').notNull(),
    action: text('action').notNull(),
    target: text('target').notNull(),
    version: integer('version'),
    detail: jsonb('detail').notNull(),
    traceId: text('trace_id').notNull(),
  },
  (t) => [index('audit_at_idx').on(t.at), index('audit_target_idx').on(t.target, t.at)],
);

/**
 * The media library (ADR-0008 §4): every picture and video a note may pin, by our own id. A note
 * pins an image by its `sha256` (of the original file we hold) and a video by `id` + manifest hash, so a
 * signed-off asset cannot change behind its pin: an entry's `sha256` never changes once set (a new file is a new id).
 *
 * `variants`: the stored sizes of an image, `[{ width, height, bytes, key }]` (WebP; keys `media/<sha256>/<width>.webp`).
 * `provenance`: the MediaSource it was imported under. `provider` and `provider_ref`: where a video plays
 * from (read only by its adapter); null for an image, which we serve ourselves.
 */
export const media = content.table(
  'media',
  {
    id: text('id').primaryKey(),
    kind: text('kind').notNull(),
    status: text('status').notNull(),
    sha256: text('sha256').notNull().unique(),
    width: integer('width'),
    height: integer('height'),
    bytes: integer('bytes').notNull(),
    contentType: text('content_type').notNull(),
    variants: jsonb('variants').notNull().default(sql`'[]'::jsonb`),
    provenance: jsonb('provenance').notNull(),
    provider: text('provider'),
    providerRef: text('provider_ref'),
    /** A video's title and length (a picture has none). */
    title: text('title'),
    durationSec: integer('duration_sec'),
    /**
     * A part of another library video (R1-105, ADR-0027): that video's id, where the part sits in it (its seconds) and
     * its length. All four or none. A part is its own entry with its own transcript, so a note pins only the part.
     */
    partOf: text('part_of'),
    partFrom: integer('part_from'),
    partTo: integer('part_to'),
    sourceDurationSec: integer('source_duration_sec'),
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('media_kind_ck', sql`${t.kind} in ('image', 'video')`),
    check('media_status_ck', sql`${t.status} in ('ready', 'processing', 'unavailable')`),
    check('media_image_size_ck', sql`${t.kind} <> 'image' or (${t.width} > 0 and ${t.height} > 0)`),
    check('media_video_ck', sql`${t.kind} <> 'video' or (${t.provider} in ('youtube', 'cloudflare-stream', 'vimeo') and ${t.providerRef} is not null and ${t.title} is not null and ${t.durationSec} > 0)`),
    check(
      'media_part_ck',
      sql`(${t.partOf} is null and ${t.partFrom} is null and ${t.partTo} is null and ${t.sourceDurationSec} is null) or (${t.kind} = 'video' and ${t.partOf} is not null and ${t.partFrom} is not null and ${t.partTo} is not null and ${t.sourceDurationSec} is not null and ${t.partFrom} >= 0 and ${t.partTo} > ${t.partFrom} and ${t.partTo} <= ${t.sourceDurationSec})`,
    ),
  ],
);

/** Postgres full-text vector; written only by the generated column below. */
const tsvector = customType<{ data: string }>({ dataType: () => 'tsvector' });

/**
 * The search index (ADR-0014): one row per passage of a LIVE, signed-off version, cut by block type (a table by row,
 * a list by item groups; questions by stem only, never their options, answers or explanations). Written in the publish
 * transaction, replaced on republish, removed on withdraw; every read also joins `topics.live_version_id` so a stale
 * row is never served. `embedding` (768, the model in `embed_model`) is filled by the in-process indexer; until then
 * the row is found by keywords only. `tsv`: exact words (`simple`, weight A for the section, B for the text) plus
 * English stems (weight C), so DKA, IgA and HbA1c match as typed and "infections" finds "infection".
 */
export const searchPassages = content.table(
  'search_passages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    topicId: uuid('topic_id').notNull().references(() => topics.id),
    versionId: uuid('version_id').notNull().references(() => topicVersions.id),
    bookId: uuid('book_id').notNull().references(() => books.id),
    kind: text('kind').notNull(),
    /** The block id, or the question id for a question. */
    anchorId: text('anchor_id').notNull(),
    /** The part (table row, first list item of the group) the passage starts at. */
    part: text('part'),
    seq: smallint('seq').notNull(),
    blockType: text('block_type').notNull(),
    /** The topic's title, for the text that is embedded and for results. */
    title: text('title').notNull(),
    section: text('section'),
    /**
     * A block passage: the id of the level-1 heading whose section holds its block ('' for the note's opening), as a
     * doctor saves a section. Null: a question (found by its own id), or a row written before this was recorded.
     */
    sectionId: text('section_id'),
    text: text('text').notNull(),
    pageFrom: integer('page_from'),
    pageTo: integer('page_to'),
    /** The depths that see the passage; null: every depth. */
    segments: text('segments').array(),
    /**
     * The segments the passage's note serves. A doctor of a segment the note does not serve is shown every block of
     * it (as the reader shows them), whatever `segments` says. Null: a row written before this was recorded, which
     * keeps the rule it was written under until the indexer fills it.
     */
    topicSegments: text('topic_segments').array(),
    /** SHA-256 of the embedded text; an unchanged passage keeps its vector on republish. */
    textHash: text('text_hash').notNull(),
    tsv: tsvector('tsv')
      .notNull()
      .generatedAlwaysAs(
        sql`setweight(to_tsvector('simple'::regconfig, coalesce(section, '')), 'A') || setweight(to_tsvector('simple'::regconfig, text), 'B') || setweight(to_tsvector('english'::regconfig, coalesce(section, '') || ' ' || text), 'C')`,
      ),
    embedding: vector('embedding', { dimensions: 768 }),
    embedModel: text('embed_model'),
    embeddedAt: timestamp('embedded_at', { withTimezone: true }),
    /** Embedding failures in a row; the indexer backs off a passage that keeps failing. */
    embedFailures: smallint('embed_failures').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('search_passages_version_anchor_uq').on(t.versionId, t.kind, t.anchorId, t.seq),
    index('search_passages_book_idx').on(t.bookId),
    index('search_passages_topic_idx').on(t.topicId),
    index('search_passages_tsv_idx').using('gin', t.tsv),
    index('search_passages_unembedded_idx').on(t.createdAt).where(sql`${t.embedding} is null`),
    check('search_passages_kind_ck', sql`${t.kind} in ('block', 'question')`),
    check('search_passages_embedded_ck', sql`(${t.embedding} is null) = (${t.embedModel} is null)`),
  ],
);
