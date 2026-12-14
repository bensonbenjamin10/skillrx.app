import type { SectionNote, SectionNoteBody } from '@skillrx/contracts';

/** A typed note as stored (R1-24c). */
export interface StoredNote {
  id: string;
  topicSlug: string;
  section: string;
  text: string;
  topicVersion: number;
  headingPrint: string | null;
  step: number;
  bodyHash: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

/** How long a deleted note is kept for an Undo; then the notes clock deletes it, words and all. */
export const NOTE_DELETED_KEPT_DAYS = 30;
/** A restore past the note's limit is taken only this soon after its delete (the toast's Undo; 5c review M2). */
export const NOTE_UNDO_GRACE_MS = 10 * 60_000;
/** Deleted notes kept on one note for one doctor; past it, the oldest deleted go for good (5c review M2). */
export const NOTES_DELETED_PER_TOPIC_MAX = 200;

/** The body that names a send: everything but `step`. A delete is one body whatever it deleted. */
export const noteBodyKey = (b: SectionNoteBody): string => ('deleted' in b ? JSON.stringify(['deleted']) : JSON.stringify([b.topic, b.version, b.section, b.text]));

/**
 * What a send does to the note it names (`row`, null when she has none by this id):
 * - `same`: the step the server has, or a lower one, with the body it holds: answered from the row, nothing written;
 * - `conflict`: that step or a higher one with another body (reload and show hers), or a note on another topic;
 * - `notFound`: a delete of a note she does not have;
 * - `create`: a note by a new id (counted against the note's limit);
 * - `apply`: an edit, delete or restore with a step past the row's.
 */
export function decideNote(row: StoredNote | null, body: SectionNoteBody, bodyHash: string): 'same' | 'conflict' | 'notFound' | 'create' | 'apply' {
  if (!row) return 'deleted' in body ? 'notFound' : 'create';
  if (!('deleted' in body) && body.topic !== row.topicSlug) return 'conflict';
  if (body.step <= row.step) return bodyHash === row.bodyHash ? 'same' : 'conflict';
  return 'apply';
}

/** Where the live note's sections are: each heading's print and place in order. */
export type LiveSections = ReadonlyMap<string, { print: string; at: number }>;

/** A note fits while the live note has its section with the heading's words it was written under ('' always fits). */
export const noteFits = (n: Pick<StoredNote, 'section' | 'headingPrint'>, live: LiveSections | null): boolean =>
  !!live && (n.section === '' || (live.has(n.section) && live.get(n.section)!.print === n.headingPrint));

/** The list's order: the note's order of sections ('' first), a section the live note no longer has last; then oldest first. */
export function orderNotes<T extends Pick<StoredNote, 'section' | 'createdAt' | 'id'>>(notes: readonly T[], live: LiveSections): T[] {
  const at = (n: T) => (n.section === '' ? -1 : (live.get(n.section)?.at ?? Number.MAX_SAFE_INTEGER));
  return [...notes].sort((a, b) => at(a) - at(b) || a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : 1));
}

export const noteView = (n: StoredNote, fits: boolean): SectionNote => ({
  id: n.id,
  section: n.section,
  text: n.text,
  step: n.step,
  version: n.topicVersion,
  fits,
  updatedAt: n.updatedAt.toISOString(),
});
