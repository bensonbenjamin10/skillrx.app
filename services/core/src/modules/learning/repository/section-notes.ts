import type { SectionNoteBody } from '@skillrx/contracts';
import type { StoredNote } from '../domain/section-notes';

export const SECTION_NOTES = Symbol('SECTION_NOTES');

/** A send of a note, as the repository writes it under the doctor's lock. `heading` is checked by the service first. */
export interface NoteSend {
  doctorId: string;
  id: string;
  body: SectionNoteBody;
  bodyHash: string;
  /** For an edit: the print of its section's heading at the version on screen (null for ''). */
  headingPrint: string | null;
  max: number;
  now: Date;
}

/** `done`: the row as it stands after the send (or before it, for `same`); `limit`: a new note past the note's limit. */
export type NoteSendResult = { kind: 'done'; note: StoredNote } | { kind: 'conflict' } | { kind: 'notFound' } | { kind: 'limit' };

/**
 * Port: a doctor's typed notes on a note's sections (R1-24c). Implemented by section-notes.repository.ts. Every write
 * runs under the doctor's own lock, so the limit and the step are still true when the row is written.
 */
export interface SectionNotes {
  /** Her notes on the note that are not deleted. */
  list(doctorId: string, topicSlug: string): Promise<StoredNote[]>;
  /** How many of them there are (My marks). */
  count(doctorId: string, topicSlug: string): Promise<number>;
  /** The note by its id, if she has one. */
  byId(doctorId: string, id: string): Promise<StoredNote | null>;
  send(s: NoteSend): Promise<NoteSendResult>;
}
