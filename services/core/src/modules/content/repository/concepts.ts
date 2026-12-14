import type { Span } from '@skillrx/contracts';
import type { LiveHomeRef } from '../domain/concepts';

/** A concept's live home: the live note that declares it, and the declaration as signed. */
export interface LiveHome extends LiveHomeRef {
  /** The curriculum specialty of the home note's book: "in her book" when it is hers. */
  specialtyId: string;
  blockId: string;
  section: string | null;
  name: string;
  definition: Span[];
}

/** A live link as "Also in" and the backlinks read it: in book order (book, chapter, note, then its order in the note). */
export interface LinkRow {
  slug: string;
  topic: string;
  title: string;
  specialtyId: string;
  sectionId: string;
  section: string | null;
  blockId: string;
  part: string | null;
  line: string;
}

/** Who reads: the specialty she learns on and her depth (null: every block). */
export interface Reader {
  specialtyId: string;
  segment: string | null;
}

/** Reads of the concept rows of live notes (R1-20). Writes happen inside the publish transaction (concepts.repository). */
export interface Concepts {
  /** The live homes of these concepts; a concept with none is left out. */
  homes(slugs: string[]): Promise<LiveHome[]>;
  /** The live homes of the concepts a live note declares or links (rows only, no document read); none when it is not live. */
  ofTopic(topic: string): Promise<LiveHome[]>;
  /** The questions of live notes that name these concepts, with each one's right option as signed (null: not stored). */
  questions(slugs: string[]): Promise<Array<{ slug: string; topic: string; questionId: string; correct: string | null }>>;
  /** Live links to `slug` a doctor at `segment` sees (the reader's depth rule), every book, in book order. */
  linksTo(slug: string, segment: string | null): Promise<LinkRow[]>;
  /** Live links in other notes to the concepts the live `topic` teaches, that a doctor at `segment` sees, in book order. */
  linksHomedAt(topic: string, segment: string | null): Promise<LinkRow[]>;
  /**
   * Writes the live version's concept rows again from its document (R1-20c, review M1), under the topic's row lock as
   * a sign-off takes it: what a sign-off would have written. Null when the note is not live.
   */
  rebuild(topic: string): Promise<{ homes: number; links: number; questions: number } | null>;
  /** The slugs of every live note. */
  liveTopics(): Promise<string[]>;
  /** The concepts the topic's live version declares. */
  declaredBy(topic: string): Promise<string[]>;
  /** How many live notes other than `except` link each of these concepts (left out: none). */
  linkedBy(slugs: string[], except: string): Promise<Map<string, number>>;
}
export const CONCEPTS = Symbol('CONCEPTS');
