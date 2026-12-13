/** One passage waiting for its vector: what to embed, by row id. */
export interface Unembedded {
  id: string;
  embedText: string;
}

/** How far the index is: passages of live notes, how many have a vector of the current model, how many keep failing. */
export interface IndexStatus {
  liveTopics: number;
  indexedTopics: number;
  passages: number;
  embedded: number;
  waiting: number;
  failing: number;
  /** Block passages with no section yet (written before sections were recorded): Saved search cannot find them. */
  sectionless: number;
  /** Passages that do not yet know which segments their note serves: they are cut by the older, narrower depth rule. */
  segmentless: number;
}

/** A live version that has no passages yet (published by a replica that did not index, or before search existed). */
export interface UnindexedVersion {
  slug: string;
  versionId: string;
}

/** Passages failing this many times in a row are left until an admin retries them (they stay keyword-searchable). */
export const EMBED_FAILURES_MAX = 5;

/** Port: the search index's upkeep (ADR-0014). Implemented by search-index.repository.ts. */
export interface SearchIndex {
  /** Passages of live versions with no vector of `model` (or another model's), oldest first, skipping ones that keep failing. */
  unembedded(model: string, limit: number): Promise<Unembedded[]>;
  /** Stores vectors; a row embedded meanwhile by another replica with the same model is left as it is. */
  saveEmbeddings(rows: ReadonlyArray<{ id: string; vector: number[] }>, model: string, now: Date): Promise<number>;
  markFailed(ids: readonly string[]): Promise<void>;
  /** Live versions with no passages. */
  unindexed(limit: number): Promise<UnindexedVersion[]>;
  /** Writes the live version's passages if it still has none and is still live (the backfill). */
  backfill(slug: string, versionId: string): Promise<boolean>;
  /** Live versions with a block passage that has no section yet (rows written before sections were recorded). */
  sectionless(limit: number): Promise<UnindexedVersion[]>;
  /**
   * Gives every such passage of the version its section, from the version's own document, if it is still that
   * topic's live version; the count of rows filled. Words and vectors are untouched. Transition code: it can go once every deployment's index
   * has been through one tick.
   */
  fillSections(slug: string, versionId: string): Promise<number>;
  /** Live versions with a passage that does not yet know which segments its note serves. */
  segmentless(limit: number): Promise<UnindexedVersion[]>;
  /**
   * Gives every such passage of the version its note's segments, from the version's own document, if it is still
   * that topic's live version; the count of rows filled. Transition code, as `fillSections`.
   */
  fillTopicSegments(slug: string, versionId: string): Promise<number>;
  /** Clears the failures of refused passages (all, or one topic's), keeping every vector: the next ticks try them again. */
  retryRefused(slug: string | null): Promise<number>;
  /** Drops vectors and failures (all, or one topic's): meaning search loses them until they are embedded again. */
  dropVectors(slug: string | null): Promise<number>;
  /** The index's counts, of every live note or of one. */
  status(model: string, slug: string | null): Promise<IndexStatus>;
  /** Runs `fn` if no other replica is running a tick (a transaction-scoped try-lock); false when one is. */
  withTickLock(fn: () => Promise<void>): Promise<boolean>;
}
export const SEARCH_INDEX = Symbol('SEARCH_INDEX');
