import type { SegmentId } from '@skillrx/contracts';

/**
 * What a doctor may search (ADR-0014 §5): the live notes of their learning specialty's books, at their depth. A
 * required argument of every read: there is no unscoped search.
 */
export interface SearchScope {
  specialtyId: string;
  /** null: a doctor with no depth yet sees passages for every depth. */
  segment: SegmentId | null;
}

/**
 * Narrows a leg to what a doctor saved, inside their scope: for block passages, pairs of a topic and a section id
 * ('' the note's opening); for question passages, pairs of a topic and a question id. An empty list finds nothing.
 */
export type Within = ReadonlyArray<{ slug: string; id: string }>;

/** One passage of a live note, with what a result needs to name it and open it. */
export interface PassageHit {
  /** topic id + kind + anchor: one hit per block (or question) across the legs. */
  key: string;
  topicSlug: string;
  topicTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  kind: 'block' | 'question';
  anchorId: string;
  part: string | null;
  blockType: string;
  section: string | null;
  text: string;
  pageFrom: number | null;
  bookShortLabel: string;
}

export interface KeywordRow extends PassageHit {
  /** Every word matched, exactly or by its stem. Prefix-only and some-words hits are weak. */
  strong: boolean;
  /** Every word is there, the last at least as the start of a word. False: only some of the words. */
  whole: boolean;
  /** The model this passage's vector is of; null: it has none yet, so the meaning leg cannot read it. */
  embedModel: string | null;
  /** Exact words rank above stems: ts rank, plus 1 when every word is there exactly. */
  rank: number;
}
export interface MeaningRow extends PassageHit {
  distance: number;
}

/** Keyword queries, built by the domain from the doctor's words (letters and digits only). */
export interface KeywordQuery {
  /** `simple`: every word exactly. */
  all: string;
  /** `simple`: every word, the last as a prefix (a weak hit). */
  prefix: string;
  /** `english`: any word's stem. */
  any: string;
  /** The words as typed, for `plainto_tsquery('english')` (every stem; no operators read from the doctor's text). */
  raw: string;
}

export interface QuickRow {
  kind: 'topic' | 'heading';
  topicSlug: string;
  topicTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  /** The heading's block id; null for a topic. */
  anchorId: string | null;
  /** The title shown: the topic's or the heading's. */
  title: string;
}

/** A leg that did not answer in its time (statement timeout) or failed: the caller shows that section unavailable. */
export class SearchLegFailed extends Error {}

/** Port: searching the index of live notes (R1-23). Implemented by search-reads.repository.ts. */
export interface SearchReads {
  /** The book searched for a specialty, as doctors know it: the one with the most live notes; null when none. */
  bookTitle(specialtyId: string): Promise<string | null>;
  /** Topic titles and headings containing `contains` (lowercased), best first (whole, starts with, earliest), at most `limit` of each. */
  quick(scope: SearchScope, contains: string, limit: number): Promise<QuickRow[]>;
  keyword(scope: SearchScope, kind: 'block' | 'question', q: KeywordQuery, limit: number, within?: Within): Promise<KeywordRow[]>;
  /** Passages with a vector of `model` within `floor` cosine distance of `vector`, nearest first. */
  meaning(scope: SearchScope, kind: 'block' | 'question', vector: readonly number[], model: string, floor: number, limit: number, within?: Within): Promise<MeaningRow[]>;
  /**
   * The own title of each of these blocks in its note's live version (a trap's "Still's is a diagnosis of
   * exclusion"), by `blockKey`; a block with none, or one the live version no longer holds, is left out.
   */
  blockTitles(blocks: ReadonlyArray<{ slug: string; block: string }>): Promise<Map<string, string>>;
}
/** The key `blockTitles` answers under. */
export const blockKey = (slug: string, block: string): string => `${slug}:${block}`;
export const SEARCH_READS = Symbol('SEARCH_READS');
