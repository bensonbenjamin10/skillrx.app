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
  /** The questions of live notes that name these concepts. */
  questions(slugs: string[]): Promise<Array<{ slug: string; topic: string; questionId: string }>>;
  /** The concepts the topic's live version declares. */
  declaredBy(topic: string): Promise<string[]>;
  /** How many live notes other than `except` link each of these concepts (left out: none). */
  linkedBy(slugs: string[], except: string): Promise<Map<string, number>>;
}
export const CONCEPTS = Symbol('CONCEPTS');
