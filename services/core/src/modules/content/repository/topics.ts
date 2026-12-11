import type { Decision } from '../domain/lifecycle';
import type { TopicDocument } from '@skillrx/contracts';
import type { Actor, TopicState, VersionRecord } from '../domain/model';

export type { Actor };

export type MutateResult = { ok: true; state: TopicState; changed: boolean } | { ok: false; refusal: Extract<Decision, { kind: 'refuse' }>['refusal'] };

/** The live version of a topic. The trust line comes from the version's provenance alone. */
export interface LiveTopic {
  slug: string;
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
