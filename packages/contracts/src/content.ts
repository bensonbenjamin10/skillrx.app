import { z } from 'zod';
import { ContentId, PageRef, ReadBlock, ReadPageRef, Slug } from './content-blocks';
import { ReadCard, ReadQuestion, ReadTopicSegment, TopicDocument, TopicDocumentShape } from './content-document';
import { BookContentsFile } from './book-contents';
import { ContentsImportBody, ContentsImportResult, ContentsPreview, StoredBookContents } from './book-contents-import';
import { route } from './route';
import { ConceptCheck, ConceptPeek } from './concepts';

export * from './content-blocks';
export * from './content-document';
export * from './content-media';
export * from './content-media-issues';
export * from './content-lesson';
export * from './authoring-tuning';
export * from './content-v1';
export * from './content-upgrade';

/** SHA-256 (hex) of a topic document in canonical form. The reviewing doctor signs off exactly this. */
export const ContentHash = z.string().regex(/^[0-9a-f]{64}$/, 'a content hash is 64 hex characters');

export const SlugParams = z.object({ slug: Slug }).strict();
/** A chapter number in a path: digits only, no sign, exponent, spaces or leading zero ("1", "20"). */
export const ChapterParams = z
  .object({ slug: Slug, number: z.string().regex(/^[1-9]\d{0,5}$/).transform(Number) })
  .strict();

/** A book's short label, as page refs show it ("H21 p.134"): letters and digits, up to 12. */
export const BookShortLabel = z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9 .-]{0,11}$/, 'a short label is up to 12 letters or digits, like "H21"');

const BookRef = z.object({ slug: Slug, title: z.string(), edition: z.string(), shortLabel: z.string() });
const ChapterRef = z.object({ number: z.number().int(), title: z.string() });

// ---- Learner: read the live version only ----

/**
 * The trust line on every note (canon 07): source book and chapter, guidelines, the named reviewer, last reviewed.
 * Book and chapter are the version's provenance, captured at import, so the line never mixes two editions. A block's
 * page ref is shown as `${book.shortLabel} p.${page.from}` ("H21 p.134").
 */
export const TrustLine = z.object({
  book: BookRef,
  chapter: ChapterRef,
  /** Null: the book's pages are not checked against the print (`pagesVerified` false), so none is named. */
  pages: ReadPageRef.nullable(),
  guidelines: z.array(z.string()),
  reviewedBy: z.string(),
  reviewedAt: z.iso.datetime(),
});

/**
 * A topic as the reader gets it: the live, signed-off version. Drafts never reach this route. Built from the Read*
 * schemas: a field added to a block later is dropped by an older build, never refused (docs/domains/content.md).
 */
export const TopicRead = z.object({
  topic: z.object({ slug: Slug, title: z.string(), highYield: z.boolean(), segments: z.array(ReadTopicSegment) }),
  version: z.object({ number: z.number().int().positive(), publishedAt: z.iso.datetime() }),
  trust: TrustLine,
  warmup: z.array(z.string()),
  blocks: z.array(ReadBlock),
  questions: z.array(ReadQuestion),
  cards: z.array(ReadCard),
  /** The concepts linked or declared in this note that have a live home (R1-20); left out by older servers. */
  concepts: z.array(ConceptPeek).optional(),
});
export type TopicRead = z.infer<typeof TopicRead>;

export const BookSummary = BookRef.extend({ specialtyId: z.string(), pagesVerified: z.boolean().default(true), liveTopics: z.number().int().nonnegative() });
export const BookList = z.object({ books: z.array(BookSummary) });
export type BookList = z.infer<typeof BookList>;

/** A book's readable topics by chapter, for the path planner (R1-06). Only live topics; empty chapters left out. */
export const BookToc = z.object({
  book: BookRef.extend({ specialtyId: z.string() }),
  chapters: z.array(
    ChapterRef.extend({
      /** The part of the book the chapter sits in ("Infectious diseases"); null until an admin sets it. */
      part: z.string().nullable().default(null),
      /** Null while the book's pages are not checked against the print. */
      pages: ReadPageRef.nullable(),
      topics: z.array(
        z.object({
          slug: Slug,
          title: z.string(),
          order: z.number().int(),
          highYield: z.boolean(),
          segments: z.array(ReadTopicSegment),
          version: z.number().int(),
          /** The note's numbered sections (its level-1 headings), in order: "In today's note". */
          sections: z.array(z.string()),
          /** How many quick checks (in-note question blocks) the note has. */
          checks: z.number().int().nonnegative(),
          /** The trust line's reviewer and review date, for a preview before the note is opened. */
          reviewedBy: z.string().default(''),
          reviewedAt: z.iso.datetime().nullable().default(null),
          /** The topic's first sign-off since it was last withdrawn: how long the note has been there to read (a revision does not move it). */
          liveSince: z.iso.datetime().nullable().default(null),
        }),
      ),
    }),
  ),
});
export type BookToc = z.infer<typeof BookToc>;

// ---- Admin: catalogue ----

/**
 * `pagesVerified`: false for a book whose chapter pages are placeholders, not checked against the print: learners then
 * see its chapters without pages. Left out, a book keeps what it has; a new book's pages count as verified.
 */
export const UpsertBookBody = z
  .object({ title: z.string().trim().min(1).max(200), edition: z.string().trim().min(1).max(40), shortLabel: BookShortLabel, specialtyId: z.string().min(1), pagesVerified: z.boolean().optional() })
  .strict();
export type UpsertBookBody = z.infer<typeof UpsertBookBody>;
export const AdminBook = BookRef.extend({ specialtyId: z.string(), pagesVerified: z.boolean().default(true), updatedAt: z.iso.datetime() });

/** `part`: the part of the book the chapter sits in. Left out, the chapter keeps the part it has; null clears it. */
export const ChapterPart = z.string().trim().min(1).max(120);
export const UpsertChapterBody = z.object({ title: z.string().trim().min(1).max(200), pages: PageRef, part: ChapterPart.nullable().optional() }).strict();
export type UpsertChapterBody = z.infer<typeof UpsertChapterBody>;
export const AdminChapter = ChapterRef.extend({ book: Slug, part: z.string().nullable(), pages: PageRef, updatedAt: z.iso.datetime() });

// ---- Admin: topics, drafts, sign-off ----

/** What learners see of a topic: its live version, nothing (withdrawn), or nothing yet (never published). */
export const LearnerState = z.enum(['live', 'withdrawn', 'unpublished']);

export const AdminTopicSummary = z.object({
  slug: Slug,
  title: z.string(),
  book: Slug,
  chapter: z.number().int(),
  order: z.number().int(),
  learnerState: LearnerState,
  live: z.object({ version: z.number().int(), publishedAt: z.iso.datetime(), reviewedBy: z.string() }).nullable(),
  draft: z.object({ version: z.number().int(), contentHash: ContentHash, updatedAt: z.iso.datetime() }).nullable(),
  withdrawnAt: z.iso.datetime().nullable(),
});
export type AdminTopicSummary = z.infer<typeof AdminTopicSummary>;
export const AdminTopicList = z.object({ topics: z.array(AdminTopicSummary) });

export const VersionStatus = z.enum(['draft', 'published', 'discarded']);
export const AdminVersion = z.object({
  version: z.number().int(),
  status: VersionStatus,
  /** The version learners get now. */
  live: z.boolean(),
  contentHash: ContentHash,
  provenance: z.object({
    book: BookRef,
    chapter: ChapterRef,
    pages: PageRef,
    draftingModel: z.string(),
    draftedAt: z.iso.datetime(),
    reviewModel: z.string().nullable(),
  }),
  /** `selfReviewed`: the signer also last edited the draft (allowed; recorded so it can be seen). */
  signOff: z.object({ by: z.uuid(), reviewer: z.string(), note: z.string(), at: z.iso.datetime(), selfReviewed: z.boolean() }).nullable(),
  withdrawn: z.object({ at: z.iso.datetime(), reason: z.string() }).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export const AdminTopicDetail = z.object({ topic: AdminTopicSummary, versions: z.array(AdminVersion) });
export type AdminTopicDetail = z.infer<typeof AdminTopicDetail>;

/** Block ids against the live version: what a revision keeps (ink and saves stay anchored), adds and removes. */
export const BlockIdChanges = z.object({ kept: z.array(z.string()), added: z.array(z.string()), removed: z.array(z.string()) });

/**
 * A draft as stored, read as v2: a draft stored as v1 is shown upgraded (positional part ids), while `contentHash` stays
 * the hash of the stored v1 document, the one a sign-off names. `document` is the field-by-field shape, not re-cross-checked: a stored draft that a since
 * tightened rule refuses is still shown (publish re-checks it and says what to fix).
 */
export const AdminDraft = z.object({
  topic: AdminTopicSummary,
  draft: z.object({ version: z.number().int(), contentHash: ContentHash, updatedAt: z.iso.datetime(), document: TopicDocumentShape }),
  changes: BlockIdChanges,
  /** What the draft does with concepts, against the live notes now (R1-20). */
  concepts: ConceptCheck.optional(),
});
export type AdminDraft = z.infer<typeof AdminDraft>;

export const ImportIssue = z.object({ path: z.string(), message: z.string() });
/** A dry run of an import: always 200; `valid: false` lists up to 50 problems with their paths. Writes nothing. */
export const ValidateResponse = z.object({
  valid: z.boolean(),
  issues: z.array(ImportIssue),
  summary: z
    .object({ slug: Slug, contentHash: ContentHash, blocks: z.number().int(), questions: z.number().int(), cards: z.number().int(), changes: BlockIdChanges, concepts: ConceptCheck.optional() })
    .nullable(),
});
export type ValidateResponse = z.infer<typeof ValidateResponse>;

/**
 * The reviewing doctor signs off the draft they read. `contentHash` must be the draft's current hash, so a draft that
 * changed after review cannot go out under that review. The caller is the signer, and the trust line names them from
 * their identity record (display name, and credentials an admin set), never from free text in this body.
 * `acceptRemovedBlockIds`: when the draft drops blocks the last published version had, list exactly those ids to
 * confirm that whatever learners anchored to them (ink, saves, progress) is orphaned.
 */
export const PublishBody = z
  .object({
    contentHash: ContentHash,
    note: z.string().trim().min(1).max(2000),
    acceptRemovedBlockIds: z.array(ContentId).max(300).optional(),
  })
  .strict();
export type PublishBody = z.infer<typeof PublishBody>;

export const WithdrawBody = z.object({ reason: z.string().trim().min(3).max(2000) }).strict();
export type WithdrawBody = z.infer<typeof WithdrawBody>;

export const AuditEntry = z.object({
  at: z.iso.datetime(),
  actorId: z.uuid(),
  action: z.string(),
  target: z.string(),
  version: z.number().int().nullable(),
  detail: z.record(z.string(), z.unknown()),
  traceId: z.string(),
});
export const AuditList = z.object({ entries: z.array(AuditEntry) });

const admin = '/v1/admin/content' as const;

/** The routes that take a whole topic document accept up to 2 MiB; every other route keeps the 1 MiB default. */
export const CONTENT_DOCUMENT_BODY_LIMIT = 2 * 1024 * 1024;

export const contentRoutes = {
  topic: route({ method: 'GET', path: '/v1/topics/:slug', params: SlugParams, response: TopicRead, auth: true }),
  books: route({ method: 'GET', path: '/v1/books', response: BookList, auth: true }),
  bookToc: route({ method: 'GET', path: '/v1/books/:slug/toc', params: SlugParams, response: BookToc, auth: true }),

  upsertBook: route({ method: 'PUT', path: `${admin}/books/:slug`, params: SlugParams, body: UpsertBookBody, response: AdminBook, admin: true }),
  upsertChapter: route({ method: 'PUT', path: `${admin}/books/:slug/chapters/:number`, params: ChapterParams, body: UpsertChapterBody, response: AdminChapter, admin: true }),
  /** The book's contents as stored: parts, sections, every chapter. */
  bookContents: route({ method: 'GET', path: `${admin}/books/:slug/contents`, params: SlugParams, response: StoredBookContents, admin: true }),
  /** What importing this contents file would change. Writes nothing. */
  previewContents: route({ method: 'POST', path: `${admin}/books/:slug/contents/preview`, params: SlugParams, body: BookContentsFile, response: ContentsPreview, admin: true, bodyLimit: CONTENT_DOCUMENT_BODY_LIMIT }),
  /**
   * Imports the file, in one transaction. `409 CONFLICT` when `hash` is not this file's, or when the stored contents
   * are no longer the ones the preview answered `base` for: preview again.
   */
  importContents: route({ method: 'PUT', path: `${admin}/books/:slug/contents`, params: SlugParams, body: ContentsImportBody, response: ContentsImportResult, admin: true, bodyLimit: CONTENT_DOCUMENT_BODY_LIMIT }),
  listTopics: route({ method: 'GET', path: `${admin}/topics`, response: AdminTopicList, admin: true }),
  audit: route({ method: 'GET', path: `${admin}/audit`, response: AuditList, admin: true }),

  validate: route({ method: 'POST', path: `${admin}/validate`, body: z.unknown(), response: ValidateResponse, admin: true, bodyLimit: CONTENT_DOCUMENT_BODY_LIMIT }),
  importDraft: route({ method: 'POST', path: `${admin}/import`, body: TopicDocument, response: AdminDraft, admin: true, bodyLimit: CONTENT_DOCUMENT_BODY_LIMIT }),
  getTopic: route({ method: 'GET', path: `${admin}/topics/:slug`, params: SlugParams, response: AdminTopicDetail, admin: true }),
  getDraft: route({ method: 'GET', path: `${admin}/topics/:slug/draft`, params: SlugParams, response: AdminDraft, admin: true }),
  replaceDraft: route({
    method: 'PUT',
    path: `${admin}/topics/:slug/draft`,
    params: SlugParams,
    body: TopicDocument,
    response: AdminDraft,
    admin: true,
    bodyLimit: CONTENT_DOCUMENT_BODY_LIMIT,
  }),
  discardDraft: route({ method: 'DELETE', path: `${admin}/topics/:slug/draft`, params: SlugParams, response: AdminTopicDetail, admin: true }),
  publish: route({ method: 'POST', path: `${admin}/topics/:slug/publish`, params: SlugParams, body: PublishBody, response: AdminTopicDetail, admin: true }),
  withdraw: route({ method: 'POST', path: `${admin}/topics/:slug/withdraw`, params: SlugParams, body: WithdrawBody, response: AdminTopicDetail, admin: true }),
} as const;
