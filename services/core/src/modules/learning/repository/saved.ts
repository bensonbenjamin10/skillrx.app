import type { SavedKind, SavedLabelColour } from '@skillrx/contracts';

export interface StoredLabel {
  id: string;
  doctorId: string;
  name: string;
  colour: SavedLabelColour;
  createdAt: Date;
  /** Set: deleted, and kept only so the delete can be undone. */
  deletedAt: Date | null;
}

export interface StoredItem {
  id: string;
  doctorId: string;
  kind: SavedKind;
  topicSlug: string;
  /** A section: its level-1 heading's block id ('' for the note's opening). A question: its id. */
  anchorId: string;
  fromBlock: string | null;
  /** The note's and the section's or question's words as they were at the last save. */
  topicTitle: string;
  title: string;
  line: string | null;
  /** May name a deleted label: the item then reads as unlabelled until the delete is undone. */
  labelId: string | null;
  topicVersion: number;
  createdAt: Date;
  updatedAt: Date;
  /** Set: removed, and kept only so the remove can be undone. */
  removedAt: Date | null;
}

export type NewItem = Omit<StoredItem, 'createdAt' | 'updatedAt' | 'removedAt'>;

/** `conflict`: the id is another doctor's, or the caller's for another section or question. `label`: not the caller's label in use. */
export type SaveResult = { kind: 'saved'; item: StoredItem } | { kind: 'conflict' } | { kind: 'limit' } | { kind: 'label' };
export type ChangeResult = { kind: 'changed'; item: StoredItem } | { kind: 'absent' } | { kind: 'label' };
/** `conflict`: the id is another doctor's, or a label the caller deleted. */
export type NewLabelResult = { kind: 'label'; label: StoredLabel } | { kind: 'conflict' } | { kind: 'limit' };
export type RestoreResult = { kind: 'label'; label: StoredLabel } | { kind: 'absent' } | { kind: 'limit' };
/** `absent`: not the caller's, or it can no longer be brought back. */
export type RestoreItemResult = { kind: 'restored'; item: StoredItem } | { kind: 'absent' } | { kind: 'limit' };

/**
 * Port: what a doctor saved and their labels (R1-22). Implemented by saved.repository.ts. Every write that counts or
 * checks a label runs under the doctor's own lock, so the limits hold for sends made at once.
 */
export interface Saved {
  /** Every item of the doctor that is not removed, newest first by first save. */
  items(doctorId: string): Promise<StoredItem[]>;
  /** The doctor's labels in use, oldest first. */
  labels(doctorId: string): Promise<StoredLabel[]>;
  /**
   * Saves, or saves again. The id already the caller's for this section or question, or the section or question
   * already saved under another id: that row gets the new label, line, block and words, and comes back with its own
   * id. A new one is counted first: at `max`, `limit`. "No label" for an item whose label is deleted keeps that label
   * underneath (here and in `change`), so undoing the delete still brings it back. A removed item of the same
   * section or question is gone for good once the new one is written: saving it again is a new save, not an undo.
   * A removed item keeps its id: sent for something else it is `conflict`, as before it was removed.
   */
  save(item: NewItem, max: number, now: Date): Promise<SaveResult>;
  change(id: string, doctorId: string, patch: { labelId?: string | null; line?: string | null }, now: Date): Promise<ChangeResult>;
  /**
   * Removes the caller's item so it can be undone: it is kept, and never listed, counted or changed. The item removed
   * before this one goes for good first. Nothing happens when it is not there or removed already.
   */
  remove(id: string, doctorId: string, now: Date): Promise<void>;
  /**
   * Undoes the remove: the item is back with its line, label, words and first-saved time (one that is not removed is
   * returned as it is). `limit`: `max` items are saved already. `absent` also when it was removed more than a day
   * ago: every write of the doctor clears such a row first.
   */
  restore(id: string, doctorId: string, max: number): Promise<RestoreItemResult>;
  /** The id already the caller's label in use: returned unchanged, before the count. A new one at `max`: `limit`. */
  newLabel(label: Pick<StoredLabel, 'id' | 'doctorId' | 'name' | 'colour'>, max: number, now: Date): Promise<NewLabelResult>;
  /** Renames or recolours the caller's label in use; null: there is none. */
  changeLabel(id: string, doctorId: string, patch: { name?: string; colour?: SavedLabelColour }): Promise<StoredLabel | null>;
  /**
   * Deletes the caller's label so it can be undone: its items keep it and read as unlabelled. The label deleted before
   * this one is removed for good first (its items lose it). Nothing happens when the label is not there or deleted.
   */
  deleteLabel(id: string, doctorId: string, now: Date): Promise<void>;
  /** Undoes the delete (a label in use is returned as it is). `limit`: `max` labels are in use already. */
  restoreLabel(id: string, doctorId: string, max: number): Promise<RestoreResult>;
}
export const SAVED = Symbol('SAVED');
