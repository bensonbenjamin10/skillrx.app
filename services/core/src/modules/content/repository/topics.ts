import type { Decision } from '../domain/lifecycle';
import type { TopicDocument } from '@skillrx/contracts';
import type { Actor, TopicState, VersionRecord } from '../domain/model';

export type { Actor };

export type MutateResult = { ok: true; state: TopicState; changed: boolean } | { ok: false; refusal: Extract<Decision, { kind: 'refuse' }>['refusal'] };

/** A live note's facts for a reading state: its length in blocks, where the asked block sits (null: not in it), its checks' answers. */
export interface NoteFacts {
  slug: string;
  blocks: number;
  blockIndex: number | null;
  checks: Array<{ id: string; correct: string }>;
  /** The segments the note serves; its sections (level-1 headings) and the blocks only some segments see, by index. */
  segments: string[];
  sections: Array<{ index: number; title: string; minutes: number | null }>;
  narrowed: Array<{ index: number; segments: string[] }>;
}

/** One saved thing asked about: a section by its level-1 heading's block id ('' is the note's opening) or a question by its id. */
export interface SavedAsk {
  slug: string;
  kind: 'section' | 'question';
  anchorId: string;
}

/**
 * What a live note says of a saved thing today: the note's title, and `found`: the heading's text (a string) or the
 * question's stem (its spans) as stored; null when the live note no longer has it. The opening is always there.
 */
export interface SavedFact extends SavedAsk {
  topicTitle: string;
  found: unknown;
}

/** The live version of a topic. The trust line comes from the version's provenance alone. */
export interface LiveTopic {
  slug: string;
  /** The book's: false when its pages are placeholders, so the trust line names none. */
  pagesVerified: boolean;
  version: VersionRecord;
  document: TopicDocument;
}

/** Port: topics and their versions. Implemented by topics.repository.ts. */
export interface Topics {
  find(slug: string): Promise<TopicState | null>;
  /** Every topic with its versions, by book, chapter, order and slug. */
  list(): Promise<TopicState[]>;
  /** The live version, or null (never published, withdrawn, or no such topic). Never a draft. */
  live(slug: string): Promise<LiveTopic | null>;
  /** Which of these slugs have a live, signed-off version (one query, no documents read). */
  liveSlugs(slugs: readonly string[]): Promise<string[]>;
  /**
   * For live notes a doctor has touched: where a block sits in the note and the answers to its quick checks, worked
   * out in the database in one query (no document leaves it). A slug that is not live is left out.
   */
  noteFacts(asks: ReadonlyArray<{ slug: string; blockId: string | null }>): Promise<NoteFacts[]>;
  /**
   * For what a doctor saved: whether each live note still has the section or question, and its words now. Worked out
   * in the database in one query (no document leaves it). A slug that is not live and signed off is left out.
   */
  savedFacts(asks: ReadonlyArray<SavedAsk>): Promise<SavedFact[]>;
  /** A version's document. */
  document(versionId: string): Promise<TopicDocument | null>;
  /** A version's stored document with the hash recorded beside it, read together (one row, one read). */
  stored(versionId: string): Promise<{ document: unknown; contentHash: string } | null>;
  /**
   * Reads the topic under its row lock, asks `decide` what to do, and does it with its audit row, in one transaction.
   * A refusal or a no-op writes nothing. A topic created by the first import is inserted here; two first imports racing
   * on one slug both end up deciding on the winner's row.
   */
  mutate(slug: string, decide: (state: TopicState | null) => Decision, actor: Actor, now: Date): Promise<MutateResult>;
}
export const TOPICS = Symbol('TOPICS');
