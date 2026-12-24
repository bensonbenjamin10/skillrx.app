import type { NoteReportGroup, NoteReportTarget, NoteReportWhat } from '@skillrx/contracts';

/** A doctor's report of an error in a note, as sent. */
export interface NewNoteReport {
  id: string;
  doctorId: string;
  topicSlug: string;
  /** The version the doctor read. */
  topicVersion: number;
  target: NoteReportTarget;
  what: NoteReportWhat;
  words: string | null;
}

/** What became of it: kept now, already kept (its id, for Undo), over the daily limit, or an id someone else has used. */
export type NoteReportOutcome = { kind: 'created' | 'existing'; id: string } | { kind: 'limited' } | { kind: 'taken' };

/** Port: doctors' reports of errors in notes (R1-271). Implemented by note-reports.repository.ts. */
export interface NoteReports {
  /**
   * Records a report once per id (the same id again takes the later line and words), and a question once per doctor and version. Past `limit.max` new reports since
   * `limit.since` it is `limited`. Checked and written under one per-doctor lock.
   */
  add(r: NewNoteReport, now: Date, limit: { since: Date; max: number }): Promise<NoteReportOutcome>;
  /** Takes the doctor's report back; one already gone (or another doctor's) changes nothing. */
  remove(doctorId: string, id: string): Promise<void>;
  /** The questions the doctor has reported in this version. */
  questions(doctorId: string, topicSlug: string, topicVersion: number): Promise<string[]>;
  /** For reviewers: grouped by topic, version and target, newest group first, each with at most `words` of their words. */
  groups(limit: number, words: number): Promise<NoteReportGroup[]>;
}
export const NOTE_REPORTS = Symbol('NOTE_REPORTS');
