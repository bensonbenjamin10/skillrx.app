import { z } from 'zod';
import { Block, PageRef, Slug } from './content-blocks';
import { Card, Question, TopicDocument, TopicSegment } from './content-document';
import { route } from './route';

export * from './content-blocks';
export * from './content-document';

/** SHA-256 (hex) of a topic document in canonical form. The reviewing doctor signs off exactly this. */
export const ContentHash = z.string().regex(/^[0-9a-f]{64}$/, 'a content hash is 64 hex characters');

export const SlugParams = z.object({ slug: Slug }).strict();
export const ChapterParams = z.object({ slug: Slug, number: z.coerce.number().int().positive() }).strict();

const BookRef = z.object({ slug: Slug, title: z.string(), edition: z.string() });
const ChapterRef = z.object({ number: z.number().int(), title: z.string() });

// ---- Learner: read the live version only ----

/** The trust line on every note (canon 07): source book and chapter, guidelines, the named reviewer, last reviewed. */
export const TrustLine = z.object({
  book: BookRef,
  chapter: ChapterRef,
  pages: PageRef,
  guidelines: z.array(z.string()),
  reviewedBy: z.string(),
  reviewedAt: z.iso.datetime(),
});

/** A topic as the reader gets it: the live, signed-off version. Drafts never reach this route. */
export const TopicRead = z.object({
  topic: z.object({ slug: Slug, title: z.string(), highYield: z.boolean(), segments: z.array(TopicSegment) }),
  version: z.object({ number: z.number().int().positive(), publishedAt: z.iso.datetime() }),
  trust: TrustLine,
  warmup: z.array(z.string()),
  blocks: z.array(Block),
  questions: z.array(Question),
  cards: z.array(Card),
});
export type TopicRead = z.infer<typeof TopicRead>;

export const BookSummary = BookRef.extend({ specialtyId: z.string(), liveTopics: z.number().int().nonnegative() });
export const BookList = z.object({ books: z.array(BookSummary) });
export type BookList = z.infer<typeof BookList>;

/** A book's readable topics by chapter, for the path planner (R1-06). Only live topics; empty chapters left out. */
export const BookToc = z.object({
  book: BookRef.extend({ specialtyId: z.string() }),
  chapters: z.array(
    ChapterRef.extend({
      pages: PageRef,
      topics: z.array(
        z.object({ slug: Slug, title: z.string(), order: z.number().int(), highYield: z.boolean(), segments: z.array(TopicSegment), version: z.number().int() }),
      ),
    }),
  ),
});
export type BookToc = z.infer<typeof BookToc>;

// ---- Admin: catalogue ----

export const UpsertBookBody = z.object({ title: z.string().trim().min(1).max(200), edition: z.string().trim().min(1).max(40), specialtyId: z.string().min(1) }).strict();
export type UpsertBookBody = z.infer<typeof UpsertBookBody>;
export const AdminBook = BookRef.extend({ specialtyId: z.string(), updatedAt: z.iso.datetime() });

export const UpsertChapterBody = z.object({ title: z.string().trim().min(1).max(200), pages: PageRef }).strict();
export type UpsertChapterBody = z.infer<typeof UpsertChapterBody>;
export const AdminChapter = ChapterRef.extend({ book: Slug, pages: PageRef, updatedAt: z.iso.datetime() });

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
    pages: PageRef,
    draftingModel: z.string(),
    draftedAt: z.iso.datetime(),
    reviewModel: z.string().nullable(),
  }),
  signOff: z.object({ by: z.uuid(), reviewer: z.string(), note: z.string(), at: z.iso.datetime() }).nullable(),
  withdrawn: z.object({ at: z.iso.datetime(), reason: z.string() }).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export const AdminTopicDetail = z.object({ topic: AdminTopicSummary, versions: z.array(AdminVersion) });
export type AdminTopicDetail = z.infer<typeof AdminTopicDetail>;

/** Block ids against the live version: what a revision keeps (ink and saves stay anchored), adds and removes. */
export const BlockIdChanges = z.object({ kept: z.array(z.string()), added: z.array(z.string()), removed: z.array(z.string()) });

export const AdminDraft = z.object({
  topic: AdminTopicSummary,
  draft: z.object({ version: z.number().int(), contentHash: ContentHash, updatedAt: z.iso.datetime(), document: TopicDocument }),
  changes: BlockIdChanges,
});
export type AdminDraft = z.infer<typeof AdminDraft>;

export const ImportIssue = z.object({ path: z.string(), message: z.string() });
/** A dry run of an import: always 200; `valid: false` lists every problem with its path. Writes nothing. */
export const ValidateResponse = z.object({
  valid: z.boolean(),
  issues: z.array(ImportIssue),
  summary: z
    .object({ slug: Slug, contentHash: ContentHash, blocks: z.number().int(), questions: z.number().int(), cards: z.number().int(), changes: BlockIdChanges })
    .nullable(),
});
export type ValidateResponse = z.infer<typeof ValidateResponse>;

/**
 * The reviewing doctor signs off the draft they read. `contentHash` must be the draft's current hash, so a draft that
 * changed after review cannot go out under that review. The caller is recorded as the signer; `reviewer` is how the
 * trust line names them ("Dr A. Rao, MD").
 */
export const PublishBody = z
  .object({ contentHash: ContentHash, reviewer: z.string().trim().min(3).max(120), note: z.string().trim().min(1).max(2000) })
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

export const contentRoutes = {
  topic: route({ method: 'GET', path: '/v1/topics/:slug', params: SlugParams, response: TopicRead, auth: true }),
  books: route({ method: 'GET', path: '/v1/books', response: BookList, auth: true }),
  bookToc: route({ method: 'GET', path: '/v1/books/:slug/toc', params: SlugParams, response: BookToc, auth: true }),

  upsertBook: route({ method: 'PUT', path: `${admin}/books/:slug`, params: SlugParams, body: UpsertBookBody, response: AdminBook, admin: true }),
  upsertChapter: route({ method: 'PUT', path: `${admin}/books/:slug/chapters/:number`, params: ChapterParams, body: UpsertChapterBody, response: AdminChapter, admin: true }),
  listTopics: route({ method: 'GET', path: `${admin}/topics`, response: AdminTopicList, admin: true }),
  audit: route({ method: 'GET', path: `${admin}/audit`, response: AuditList, admin: true }),

  validate: route({ method: 'POST', path: `${admin}/validate`, body: z.unknown(), response: ValidateResponse, admin: true }),
  importDraft: route({ method: 'POST', path: `${admin}/import`, body: TopicDocument, response: AdminDraft, admin: true }),
  getTopic: route({ method: 'GET', path: `${admin}/topics/:slug`, params: SlugParams, response: AdminTopicDetail, admin: true }),
  getDraft: route({ method: 'GET', path: `${admin}/topics/:slug/draft`, params: SlugParams, response: AdminDraft, admin: true }),
  replaceDraft: route({ method: 'PUT', path: `${admin}/topics/:slug/draft`, params: SlugParams, body: TopicDocument, response: AdminDraft, admin: true }),
  discardDraft: route({ method: 'DELETE', path: `${admin}/topics/:slug/draft`, params: SlugParams, response: AdminTopicDetail, admin: true }),
  publish: route({ method: 'POST', path: `${admin}/topics/:slug/publish`, params: SlugParams, body: PublishBody, response: AdminTopicDetail, admin: true }),
  withdraw: route({ method: 'POST', path: `${admin}/topics/:slug/withdraw`, params: SlugParams, body: WithdrawBody, response: AdminTopicDetail, admin: true }),
} as const;
