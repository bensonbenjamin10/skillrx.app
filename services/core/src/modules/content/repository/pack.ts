import type { TopicDocument } from '@skillrx/contracts';

/** A note of the pack without its document: what a list needs. */
export interface PackEntry {
  slug: string;
  title: string;
  book: string;
  chapter: number;
  order: number;
  contentHash: string;
}

/** Port: the notes of the repository's `content/` folder, as this build ships them (ADR-0037). Read only. */
export interface ContentPack {
  /** Every note, by book, chapter, order and slug, and the files that did not pass this build's rules. */
  list(): Promise<{ entries: PackEntry[]; unreadable: string[] }>;
  /** One note's document with its hash, or null when the pack has none by that slug. */
  read(slug: string): Promise<{ entry: PackEntry; document: TopicDocument } | null>;
}
export const CONTENT_PACK = Symbol('CONTENT_PACK');
