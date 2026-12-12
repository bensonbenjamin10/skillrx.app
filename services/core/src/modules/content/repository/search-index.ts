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
}

/** A live version that has no passages yet (published by a replica that did not index, or before search existed). */
export interface UnindexedVersion {
  slug: string;
  versionId: string;
}

/** Passages failing this many times in a row are left until an admin reindexes (they stay keyword-searchable). */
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
  /** Clears failures and drops vectors (all, or one topic's), so the next ticks embed them again. */
  reset(slug: string | null): Promise<number>;
  status(model: string): Promise<IndexStatus>;
}
export const SEARCH_INDEX = Symbol('SEARCH_INDEX');
