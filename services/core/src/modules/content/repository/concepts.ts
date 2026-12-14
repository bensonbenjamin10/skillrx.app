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

/** Reads of the concept rows of live notes (R1-20). Writes happen inside the publish transaction (concepts.repository). */
export interface Concepts {
  /** The live homes of these concepts; a concept with none is left out. */
  homes(slugs: string[]): Promise<LiveHome[]>;
  /** The live homes of the concepts a live note declares or links (rows only, no document read); none when it is not live. */
  ofTopic(topic: string): Promise<LiveHome[]>;
  /** The questions of live notes that name these concepts, with each one's right option as signed (null: not stored). */
  questions(slugs: string[]): Promise<Array<{ slug: string; topic: string; questionId: string; correct: string | null }>>;
  /** The concepts the topic's live version declares. */
  declaredBy(topic: string): Promise<string[]>;
  /** How many live notes other than `except` link each of these concepts (left out: none). */
  linkedBy(slugs: string[], except: string): Promise<Map<string, number>>;
}
export const CONCEPTS = Symbol('CONCEPTS');
