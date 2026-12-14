import type { AddAsk, MediaFacts, StoredWatch } from '../domain/watch-later';

/** `done`: the item after the add; `added`: this add put it in her list (a replay of that add says so again). */
export type AddResult = { kind: 'done'; row: StoredWatch; added: boolean } | { kind: 'conflict' } | { kind: 'limit' };

/**
 * Port: a doctor's Watch later (R1-25 P6). Implemented by watch-later.repository.ts. Every write runs under the doctor's
 * own lock, so the limit holds for sends made at once and an add and its Undo never cross.
 */
export interface WatchLater {
  /** The row an add id names (any doctor's: the caller decides). */
  byAddId(addId: string): Promise<StoredWatch | null>;
  /** Her items in one note, in any state. */
  inNote(doctorId: string, topicSlug: string): Promise<StoredWatch[]>;
  /**
   * Adds (domain/watch-later.ts `decideAdd`): a replay or an item already waiting changes nothing; otherwise the item is
   * written waiting with the live note's facts, counted first: `max` waiting already is `limit`.
   */
  add(ask: AddAsk, media: MediaFacts, version: number, max: number, now: Date): Promise<AddResult>;
  /**
   * Undoes the add `addId` (domain `decideUndo`). With no item at that block yet, `before` (the live note's facts, when
   * it has that block) is kept as an `undone` row under the add's id. True when something changed.
   */
  undo(doctorId: string, topicSlug: string, blockId: string, addId: string, before: { media: MediaFacts; version: number } | null, now: Date): Promise<boolean>;
  /** Marks a waiting item watched; a watched one is returned as it is. Null: it is not in her list. */
  watched(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<StoredWatch | null>;
  /** Takes a waiting or watched item out of her list. Nothing happens when it is not there. */
  remove(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<void>;
}
export const WATCH_LATER = Symbol('WATCH_LATER');
