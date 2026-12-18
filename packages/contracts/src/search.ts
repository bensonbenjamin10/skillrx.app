import { z } from 'zod';
import { Slug } from './content-blocks';
import { SegmentId } from './curriculum';
import { route } from './route';

/**
 * Search and Rx's grounding share one index of the live notes (ADR-0014). These are its admin routes: how far the
 * index is, and a reindex (retry refused passages, or drop vectors so the indexer embeds them again).
 */
export const SearchIndexStatus = z.object({
  /** The embedding model vectors are compared under. */
  model: z.string(),
  liveTopics: z.number().int().nonnegative(),
  indexedTopics: z.number().int().nonnegative(),
  passages: z.number().int().nonnegative(),
  /** Passages with a vector of `model`: findable by meaning. The rest are findable by keywords. */
  embedded: z.number().int().nonnegative(),
  waiting: z.number().int().nonnegative(),
  /** Passages the vendor refused several times; left until an admin retries them. */
  failing: z.number().int().nonnegative(),
  /** Note passages with no section recorded yet (rows from before sections were recorded): Saved search misses them until the indexer's next tick. */
  sectionless: z.number().int().nonnegative(),
  /**
   * Passages that do not yet know which segments their note serves (rows from before that was recorded): a doctor of
   * a segment the note does not serve misses its depth-tagged blocks in search until the indexer's next tick.
   */
  segmentless: z.number().int().nonnegative(),
});
export type SearchIndexStatus = z.infer<typeof SearchIndexStatus>;

/** `?topic=` narrows the counts to one live note. */
export const SearchIndexQuery = z.strictObject({ topic: Slug.optional() });
export type SearchIndexQuery = z.infer<typeof SearchIndexQuery>;

/**
 * `refused` (the default) gives refused passages another try and keeps every vector. `all` drops the vectors too, so
 * meaning search loses those passages until they are embedded again; a model change never needs it.
 */
export const SearchReindexMode = z.enum(['refused', 'all']);
export type SearchReindexMode = z.infer<typeof SearchReindexMode>;
export const SearchReindexBody = z.strictObject({ topic: Slug.optional(), mode: SearchReindexMode.default('refused') });
export type SearchReindexBody = z.infer<typeof SearchReindexBody>;
export const SearchReindexResponse = z.object({ reset: z.number().int().nonnegative(), status: SearchIndexStatus });
export type SearchReindexResponse = z.infer<typeof SearchReindexResponse>;



/**
 * Doctor search (R1-23, canon 07): what the doctor typed, scoped by the server to their learning specialty's books
 * and their depth. POST so the words never sit in a URL (logs, proxies); it reads only and meters nothing.
 */
export const SEARCH_QUERY_MIN = 2;
export const SEARCH_QUICK_MAX = 100;
export const SEARCH_QUERY_MAX = 300;
/** Characters of a passage shown around its first match. */
export const SEARCH_EXCERPT_MAX = 180;
/** Hits per section in `all`, and per page when one scope is searched. */
export const SEARCH_PREVIEW = 3;
export const SEARCH_PAGE = 10;
/** The deepest a doctor can page: past this, the words need narrowing. */
export const SEARCH_CURSOR_MAX = 100;

const Query = (max: number) => z.string().trim().min(SEARCH_QUERY_MIN).max(max);

/** The quick pass while typing: keywords only, no model. */
export const SearchQuickBody = z.strictObject({ q: Query(SEARCH_QUICK_MAX) });
export type SearchQuickBody = z.infer<typeof SearchQuickBody>;

const TopicRef = z.object({ slug: Slug, title: z.string() });
/** [from, to) character offsets of the doctor's words in a title or excerpt, for bolding. */
export const MatchRange = z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]);
export type MatchRange = z.infer<typeof MatchRange>;

export const SearchQuickResponse = z.object({
  topics: z.array(TopicRef.extend({ chapter: z.object({ number: z.number().int(), title: z.string() }), matches: z.array(MatchRange) })),
  /** Headings of the notes: open the topic at `anchor`. */
  sections: z.array(z.object({ topic: TopicRef, anchor: z.string(), title: z.string(), matches: z.array(MatchRange) })),
});
export type SearchQuickResponse = z.infer<typeof SearchQuickResponse>;

/**
 * `saved`: inside what the doctor saved (the passages of their saved sections, the stems of their saved questions).
 * `all` previews notes and questions only: saved hits would repeat them. `concepts` answers `unavailable` until
 * concept links (R1-20) exist.
 */
export const SearchScope = z.enum(['all', 'notes', 'questions', 'concepts', 'saved']);
export type SearchScope = z.infer<typeof SearchScope>;

/** `cursor`: the opaque `next` of the previous page of the same scope. */
export const SearchBody = z.strictObject({ q: Query(SEARCH_QUERY_MAX), scope: SearchScope.default('all'), cursor: z.string().max(16).optional() });
export type SearchBody = z.infer<typeof SearchBody>;

/** How a hit was found: the doctor's words, their meaning (the model), or both. */
export const MatchedBy = z.enum(['keyword', 'meaning', 'both']);
export type MatchedBy = z.infer<typeof MatchedBy>;

export const SearchNoteHit = z.object({
  topic: TopicRef,
  chapter: z.object({ number: z.number().int(), title: z.string() }),
  /** Open the reader here (ADR-0008 anchor): the block, and the row, item or node the passage starts at. */
  anchor: z.object({ block: z.string(), part: z.string().nullable() }),
  blockType: z.string(),
  /** "Diagnosis › Duke criteria". */
  section: z.string().nullable(),
  /**
   * The block's own title, when it is a callout that has one (a trap's "Still's is a diagnosis of exclusion"), with
   * the doctor's words marked in it: the row's title, under a kicker of the block's kind, the section and the note.
   * Null: the block has no title of its own, and the row is titled by its section. With a title, `excerpt` is cut
   * from the callout's body and does not repeat it (empty when the passage holds nothing but the title).
   * The server always sends it; absent (a server from before this field) reads as null.
   */
  blockTitle: z.object({ text: z.string(), matches: z.array(MatchRange) }).nullable().optional(),
  excerpt: z.string().max(SEARCH_EXCERPT_MAX + 2),
  matches: z.array(MatchRange),
  /** "H21 p.1045", or null when the block has no page. */
  page: z.string().nullable(),
  matchedBy: MatchedBy,
});
export type SearchNoteHit = z.infer<typeof SearchNoteHit>;

export const SearchQuestionHit = z.object({
  topic: TopicRef,
  questionId: z.string(),
  /** The block that asks it (a question block, or a case); null for a note indexed before this was recorded. */
  block: z.string().nullable(),
  section: z.string().nullable(),
  /** The stem only: never options, answers or explanations. */
  excerpt: z.string().max(SEARCH_EXCERPT_MAX + 2),
  matches: z.array(MatchRange),
  matchedBy: MatchedBy,
  /**
   * Where she stands on it, by Saved's own rule (`SavedItem.standing`): her latest counted answer, warm-up or in
   * the note; practice does not move it. The row's "got it wrong". It never says which option was right.
   * The server always sends it; absent (a server from before this field) reads as not tried.
   */
  standing: z.enum(['right', 'wrong', 'notTried']).optional(),
});
export type SearchQuestionHit = z.infer<typeof SearchQuestionHit>;

/**
 * A hit inside what the doctor saved: a passage of a saved section (`note`; one hit per block, so a section can give
 * several), or a saved question's stem. Each reads and opens as its kind does under Notes and Questions.
 */
export const SearchSavedHit = z.discriminatedUnion('kind', [SearchNoteHit.extend({ kind: z.literal('note') }), SearchQuestionHit.extend({ kind: z.literal('question') })]);
export type SearchSavedHit = z.infer<typeof SearchSavedHit>;

/** Each section stands alone: one that fails never blanks the others. */
const Section = <T extends z.ZodType>(item: T) =>
  z.object({ state: z.enum(['ok', 'no_match', 'unavailable']), items: z.array(item), next: z.string().nullable() });

export const SearchResponse = z.object({
  /** Book searched, as the doctor knows it ("Harrison's 21e"); null when nothing is published for their specialty. */
  book: z.string().nullable(),
  /** True when the meaning leg was skipped (no model, timeout): results are by keywords only. */
  degraded: z.boolean(),
  notes: Section(SearchNoteHit).optional(),
  questions: Section(SearchQuestionHit).optional(),
  concepts: Section(z.never()).optional(),
  /**
   * Only for `scope: 'saved'`: one list, best first, of both kinds. `partial`: one kind (the saved sections, or the
   * saved questions) could not be searched just now while the other found something, so the list may be short.
   */
  saved: Section(SearchSavedHit).extend({ partial: z.boolean() }).optional(),
});
export type SearchResponse = z.infer<typeof SearchResponse>;

/**
 * Admin: how the index answers one phrase for a specialty's notes, leg by leg, one row per block as a doctor's search
 * has it: the nearest blocks by meaning with their distance, whether or not they pass the floor, then blocks only the
 * words found. For tuning the floor on real questions; doctors never see distances. Note passages only (question
 * stems are not probed).
 */
export const SearchProbeBody = z.strictObject({
  q: z.string().trim().min(SEARCH_QUERY_MIN).max(SEARCH_QUERY_MAX),
  /** Whose notes to search. Left out: the admin's own specialty and depth, as their own search would use. */
  specialtyId: z.string().trim().min(1).max(80).optional(),
  /** The depth to read at. Left out with a `specialtyId`: every depth, which no onboarded doctor's search is. */
  segment: SegmentId.optional(),
});
export type SearchProbeBody = z.infer<typeof SearchProbeBody>;
export const SearchProbeHit = z.object({
  topic: Slug,
  block: z.string(),
  /** The row, item or node of the passage described (the block's nearest by meaning, else its first word match). */
  part: z.string().nullable(),
  blockType: z.string(),
  section: z.string().nullable(),
  excerpt: z.string(),
  /** Cosine distance of the phrase to the block's nearest passage (0 the same, 1 unrelated); null: the meaning leg did not read it. */
  distance: z.number().nullable(),
  /** `strong`: every word matched (exactly or by stem). `weak`: every word, the last as a prefix. `some`: only some of the words. null: no word match. */
  keyword: z.enum(['strong', 'weak', 'some']).nullable(),
  /**
   * Passes a doctor's search: every word matched, or a meaning hit within the floor (a block with only some of the
   * words passes on its own only when the meaning leg did not run). It may still sit beyond the pages a
   * doctor can reach (behind many strong word matches), and the `all` view shows only the first few.
   */
  shown: z.boolean(),
});
export type SearchProbeHit = z.infer<typeof SearchProbeHit>;
export const SearchProbeResponse = z.object({
  /** The specialty and depth that were searched. A null depth: every depth. */
  specialtyId: z.string(),
  segment: SegmentId.nullable(),
  /** The book searched; null: nothing is published for this specialty (or the id is not one), and nothing was read. */
  book: z.string().nullable(),
  model: z.string(),
  floor: z.number(),
  /** False: the model did not embed the phrase, so the meaning leg did not run. */
  embedded: z.boolean(),
  /** A leg that was run and failed in the database: its hits are missing. */
  meaningFailed: z.boolean(),
  keywordFailed: z.boolean(),
  hits: z.array(SearchProbeHit),
});
export type SearchProbeResponse = z.infer<typeof SearchProbeResponse>;

export const searchRoutes = {
  quick: route({ method: 'POST', path: '/v1/search/quick', body: SearchQuickBody, response: SearchQuickResponse, auth: true }),
  search: route({ method: 'POST', path: '/v1/search', body: SearchBody, response: SearchResponse, auth: true }),
  indexStatus: route({ method: 'GET', path: '/v1/admin/search/index', response: SearchIndexStatus, admin: true }),
  reindex: route({ method: 'POST', path: '/v1/admin/search/reindex', body: SearchReindexBody, response: SearchReindexResponse, admin: true }),
  probe: route({ method: 'POST', path: '/v1/admin/search/probe', body: SearchProbeBody, response: SearchProbeResponse, admin: true }),
} as const;
