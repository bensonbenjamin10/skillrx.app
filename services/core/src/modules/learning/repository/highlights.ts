import type { MarkIn, MarkOutcome, PlaceNow, StoredHighlight } from '../domain/highlights';

/** One call that kept highlights, as stored. A tombstone (an Undo that arrived before its call) has no body or outcome. */
export interface StoredBatch {
  id: string;
  doctorId: string;
  topicSlug: string | null;
  bodyHash: string | null;
  outcome: MarkOutcome[] | null;
  createdAt: Date;
  undoneAt: Date | null;
}

/** A call to write: its marks in the order sent, each with what the live note has at its place. */
export interface NewBatch {
  id: string;
  doctorId: string;
  topicSlug: string;
  topicVersion: number;
  bodyHash: string;
  origin: 'doctor' | 'rx';
  askId: string | null;
  marks: readonly MarkIn[];
  /** Parallel to `marks`. Null: the call's version is not the live one, so every mark is dropped (`noteChanged`). */
  now: readonly PlaceNow[] | null;
  /** The doctor's highlights in this note that no longer fit (not counted against the limit); null: not asked yet. */
  unfit: ReadonlySet<string> | null;
  max: number;
}

/**
 * `existing`: the id was used before (by anyone); the caller decides whether this is the same call again. `near`: the
 * note is close to its limit and `unfit` was not given: nothing was written, and the caller comes back with it.
 * `conflict`: another doctor wrote the same id at the same moment; nothing was written.
 */
export type KeepResult = { kind: 'kept'; outcome: MarkOutcome[]; rows: StoredHighlight[] } | { kind: 'existing'; batch: StoredBatch } | { kind: 'near' } | { kind: 'conflict' };

/**
 * Port: a doctor's highlights and the calls that kept them (R1-51). Implemented by highlights.repository.ts. Every
 * write runs under the doctor's own lock, so the limit, "already there" and "sent before" are still true when the
 * rows are written.
 */
export interface Highlights {
  /** The doctor's highlights in a note, in the order made. */
  list(doctorId: string, topicSlug: string): Promise<StoredHighlight[]>;
  /** These highlights, those of them that are the doctor's and still there. */
  byIds(doctorId: string, ids: readonly string[]): Promise<StoredHighlight[]>;
  batch(id: string): Promise<StoredBatch | null>;
  /**
   * Judges the call against what the doctor has in the note and writes it with its outcome, in one transaction: new
   * highlights (with the app's ids when it sent them), a highlight that no longer fits replaced by the mark on its
   * place, a highlight restyled, and the call's record.
   */
  keep(batch: NewBatch, now: Date): Promise<KeepResult>;
  /**
   * Undo of a call: its highlights go, those it restyled take their old look back, and the call is marked undone, for good (an undone call's record is never
   * purged). An id never seen is recorded as undone, so the call writes nothing when it arrives. Another doctor's id:
   * nothing happens. Returns how many highlights went, and how many took their old look back.
   */
  undo(batchId: string, doctorId: string, now: Date): Promise<{ removed: number; restored: number }>;
  /** Removes one highlight of the doctor's; how many went (0 or 1). */
  remove(id: string, doctorId: string, now: Date): Promise<number>;
}
export const HIGHLIGHTS = Symbol('HIGHLIGHTS');
