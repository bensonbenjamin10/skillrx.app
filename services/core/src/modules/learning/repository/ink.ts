import type { InkChangeBody } from '@skillrx/contracts';
import type { Dropped, InkState, JudgedChange, StoredChange, StoredItem, StrokeHead } from '../domain/ink';

/**
 * What the list needs of a doctor's ink on one note: her strokes there without their points (cleared ones too), the
 * erase and keep items that name them, and the changes those come from. Hide items and ids not seen yet are not read.
 */
export interface InkNote {
  strokes: StrokeHead[];
  changes: Map<string, StoredChange>;
  items: StoredItem[];
}

/** A send of a change, as the repository writes it under the doctor's lock. */
export interface InkSend {
  doctorId: string;
  changeId: string;
  body: InkChangeBody;
  /** `changeBodyKey`'s hash; null for a bare Undo. */
  bodyHash: string | null;
  /** The change's first arrival, judged against her state as it is under the lock. Only called for a body seen for the first time. */
  judge: (state: InkState) => JudgedChange;
  now: Date;
}

/**
 * `conflict`: the id was used for another body or another note. `stale`: a step no higher than the one held, nothing
 * written. `done`: written (`gone`: strokes an Undo of an erase could not bring back, their points cleared).
 */
export type InkSendResult = { kind: 'conflict' } | { kind: 'stale' | 'done'; change: StoredChange; rev: number; gone: Dropped[] };

/**
 * Port: a doctor's ink (R1-24b). Implemented by ink.repository.ts. Every write runs under the doctor's INK lock (taken
 * after HIGHLIGHT's when both are needed, as the eraser takes them), so what a change is judged against is still true
 * when it is written. Only InkService injects it.
 */
export interface Ink {
  /** Her ink counter on the note, bumped by every change written (0 before any). Read before the rest (M1). */
  rev(doctorId: string, topicSlug: string): Promise<number>;
  note(doctorId: string, topicSlug: string): Promise<InkNote>;
  /** The points of her strokes among `ids` that still hold them, by id. */
  points(doctorId: string, ids: readonly string[]): Promise<Map<string, string>>;
  /** Her strokes among `ids`, by id: the note and block each is on (to ask content for the blocks a keep needs). */
  strokesOf(doctorId: string, ids: readonly string[]): Promise<Map<string, { topicSlug: string; block: string }>>;
  change(doctorId: string, changeId: string): Promise<StoredChange | null>;
  send(s: InkSend): Promise<InkSendResult>;
}

export const INK = Symbol('INK');
