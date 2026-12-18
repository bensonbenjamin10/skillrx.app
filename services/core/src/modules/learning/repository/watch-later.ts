import type { AddAsk, MediaFacts, SpentAdd, StoredWatch } from '../domain/watch-later';

/**
 * `done`: the item after the add; `added`: this add put it in her list (a replay of that add says so again while it is
 * not undone). `spent`: the add was undone, changed nothing or was replaced: nothing written; `row` is the item at that
 * block now (null: there is none).
 */
export type AddResult = { kind: 'done'; row: StoredWatch; added: boolean } | { kind: 'spent'; row: StoredWatch | null } | { kind: 'conflict' } | { kind: 'limit' };

/**
 * Port: a doctor's Watch later (R1-25 P6). Implemented by watch-later.repository.ts. Every write runs under the doctor's
 * own lock, so the limit holds for sends made at once and an add and its Undo never cross.
 */
export interface WatchLater {
  /** The row an add id names (any doctor's: the caller decides). */
  byAddId(addId: string): Promise<StoredWatch | null>;
  /** The spent record of an add id (any doctor's). */
  spent(addId: string): Promise<SpentAdd | null>;
  /** Her items in one note, in any state. */
  inNote(doctorId: string, topicSlug: string): Promise<StoredWatch[]>;
  /**
   * Adds (domain/watch-later.ts `decideAdd`): a replay, a spent add or an item already waiting changes nothing (an
   * `already` add's id is kept as spent); otherwise the item is written waiting with the live note's facts, counted
   * first: `max` waiting already is `limit`, and the add id it replaces on the row is kept as spent.
   */
  add(ask: AddAsk, media: MediaFacts, version: number, max: number, now: Date): Promise<AddResult>;
  /**
   * Undoes the add `addId` (domain `decideUndo`): puts back what it replaced, or, for an id not known yet (the Undo came
   * before its add), keeps it as undone so the add changes nothing. True when something changed.
   */
  undo(ask: Omit<AddAsk, 'source'>, now: Date): Promise<boolean>;
  /** Marks a waiting item watched; a watched one is returned as it is. Null: it is not in her list. */
  watched(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<StoredWatch | null>;
  /** Takes a waiting or watched item out of her list. Nothing happens when it is not there. */
  remove(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<void>;
}
export const WATCH_LATER = Symbol('WATCH_LATER');
