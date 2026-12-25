import type { NoteCount } from '../domain/kept';

/** Port: how much a doctor has marked in each note. Implemented by kept.repository.ts. */
export interface Kept {
  /** Highlights, typed notes and paragraphs with ink (a paragraph's margin ink apart, as My marks lists it), added up for each note (one query). What an eraser hid or took away is not counted. */
  marksByNote(doctorId: string): Promise<NoteCount[]>;
}
export const KEPT = Symbol('KEPT');
