import { sql } from 'drizzle-orm';
import { type AnyPgColumn, boolean, check, foreignKey, index, integer, jsonb, pgSchema, smallint, text, timestamp, unique, uniqueIndex, uuid, type PgTableExtraConfigValue } from 'drizzle-orm/pg-core';

/** The content context owns this schema. No other context reads these tables (CLAUDE.md §2). */
export const content = pgSchema('content');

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
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const chapters = content.table(
  'chapters',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bookId: uuid('book_id').notNull().references(() => books.id),
    number: integer('number').notNull(),
    title: text('title').notNull(),
    pageFrom: integer('page_from').notNull(),
    pageTo: integer('page_to'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('chapters_book_number_uq').on(t.bookId, t.number),
    check('chapters_pages_ck', sql`${t.pageFrom} >= 1 and (${t.pageTo} is null or ${t.pageTo} >= ${t.pageFrom})`),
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
 * The media library (ADR-0008 §4): every picture, video and Alpha active lesson a note may pin, by our own id. A note
 * pins an image by its `sha256` (of the original file we hold) and a video or lesson by `id` + manifest hash, so a
 * signed-off asset cannot change behind its pin: an entry's `sha256` never changes once set (a new file is a new id).
 *
 * `variants`: the stored sizes of an image, `[{ width, height, bytes, key }]` (WebP; keys `media/<sha256>/<width>.webp`).
 * `provenance`: the MediaSource it was imported under. `provider` and `provider_ref`: where a video plays from (read only
 * by its adapter). An active lesson has no provider; its `provider_ref` is its package contentHash, and its files are in
 * our bucket under `active/<contentHash>/`. Both null for an image, which we serve ourselves.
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
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('media_kind_ck', sql`${t.kind} in ('image', 'video', 'active-lesson')`),
    check('media_status_ck', sql`${t.status} in ('ready', 'processing', 'unavailable')`),
    check('media_image_size_ck', sql`${t.kind} <> 'image' or (${t.width} > 0 and ${t.height} > 0)`),
    check('media_video_ck', sql`${t.kind} <> 'video' or (${t.provider} in ('youtube', 'cloudflare-stream', 'vimeo') and ${t.providerRef} is not null and ${t.title} is not null and ${t.durationSec} > 0)`),
    // An active lesson plays from our bucket: no host, its package contentHash as the reference (ADR-0008 §6).
    check('media_lesson_ck', sql`${t.kind} <> 'active-lesson' or (${t.provider} is null and ${t.providerRef} ~ '^[0-9a-f]{64}$' and ${t.title} is not null and ${t.durationSec} > 0)`),
  ],
);
