import type { WatchLaterItem, WatchLaterKind, WatchLaterSource, WatchLaterState } from '@skillrx/contracts';

/**
 * Watch later (R1-25 P6; server plan §7), pure: what an add, an Undo and the list do with a doctor's item for one block
 * of one note. One row per doctor, note and block; the row remembers the add that last put it in her list (`addId`) and
 * what that add replaced (`priorState`), so a send again of an add is the same call and its Undo puts back exactly what
 * was there.
 */

/** A video or lesson of the live note, as content's WatchMediaReadService gives it. */
export interface MediaFacts {
  blockId: string;
  kind: WatchLaterKind;
  /** A video's library id; a lesson's block id. */
  ref: string;
  title: string;
  durationSec: number;
}

export interface StoredWatch {
  doctorId: string;
  topicSlug: string;
  blockId: string;
  addId: string;
  kind: WatchLaterKind;
  mediaRef: string;
  title: string;
  durationSec: number;
  topicVersion: number;
  source: WatchLaterSource;
  state: WatchLaterState;
  /** What the add `addId` replaced; null: there was no item (its Undo leaves it `undone`). */
  priorState: Exclude<WatchLaterState, 'waiting'> | null;
  priorAt: Date | null;
  addedAt: Date;
  stateAt: Date;
}

export interface AddAsk {
  doctorId: string;
  topicSlug: string;
  blockId: string;
  addId: string;
  source: WatchLaterSource;
}

/**
 * An add id that no longer sits on the item's row (PR 197 review M1/L3): undone (`undoneAt`; also an Undo that came
 * before its add), an add that changed nothing, or an add a later add replaced. A send again of it never writes.
 */
export interface SpentAdd {
  addId: string;
  doctorId: string;
  topicSlug: string;
  blockId: string;
  at: Date;
  undoneAt: Date | null;
}

/** Whether an add record names the same doctor, note and block as the ask. */
export const sameBlock = (x: { doctorId: string; topicSlug: string; blockId: string }, y: { doctorId: string; topicSlug: string; blockId: string }) =>
  x.doctorId === y.doctorId && x.topicSlug === y.topicSlug && x.blockId === y.blockId;

/**
 * What an add does. `replay`: this add is the one on the item's row (its answer is the item as it is now, an Undo since
 * included). `spent`: this add was undone, changed nothing, or was replaced by a later add: nothing is written, whatever
 * the row holds now, so a late or retried add never puts the item back. `conflict`: the id is another doctor's or another
 * block's add. `already`: the same video or lesson waits from an earlier add; nothing changes (the id is kept as spent).
 * `put`: the item goes into her list (new; back from watched, removed or undone; or replacing a waiting item whose block
 * a republish gave another video or kind), so it counts against the limit.
 */
export type AddStep = 'replay' | 'spent' | 'conflict' | 'already' | 'put';

export function decideAdd(byId: StoredWatch | null, spent: SpentAdd | null, atBlock: StoredWatch | null, ask: AddAsk, media: MediaFacts): AddStep {
  if (byId) return sameBlock(byId, ask) ? 'replay' : 'conflict';
  if (spent) return sameBlock(spent, ask) ? 'spent' : 'conflict';
  return atBlock?.state === 'waiting' && sameMedia(atBlock, media) ? 'already' : 'put';
}

const sameMedia = (row: Pick<StoredWatch, 'kind' | 'mediaRef'>, media: MediaFacts) => row.kind === media.kind && row.mediaRef === media.ref;

/**
 * The row an add writes (`put`): the live note's facts now, and what it replaces so its Undo can put it back. A watched
 * item of another video (a republish changed the block) is put back as `removed`, never as watched: an Undo does not
 * carry "watched" across to a video she has not seen (review M2). A waiting one of another video is replaced outright.
 */
export function addedRow(ask: AddAsk, media: MediaFacts, version: number, before: StoredWatch | null, now: Date): StoredWatch {
  const prior = before && before.state !== 'waiting' ? { ...before, state: before.state } : null;
  return {
    ...ask,
    kind: media.kind,
    mediaRef: media.ref,
    title: media.title,
    durationSec: media.durationSec,
    topicVersion: version,
    state: 'waiting',
    priorState: prior ? (prior.state === 'watched' && !sameMedia(prior, media) ? 'removed' : prior.state) : null,
    priorAt: prior ? prior.stateAt : null,
    addedAt: now,
    stateAt: now,
  };
}

/**
 * What an Undo of the add `addId` does. `byId` is the row that id sits on (any doctor's), `spent` its spent record.
 * `back`: the item goes back to what the add replaced (out of her list, or watched again), and the id is kept as undone.
 * `before`: the id is not known yet (the Undo came before its add): it is kept as undone, so the add, when it comes,
 * changes nothing. `none`: nothing to undo (another doctor's or block's add, an add that changed nothing or was replaced,
 * an Undo again, or she has marked, removed or undone it since: her later act wins).
 */
export type UndoStep = { kind: 'back'; state: Exclude<WatchLaterState, 'waiting'>; at: Date } | { kind: 'before' } | { kind: 'none' };

export function decideUndo(byId: StoredWatch | null, spent: SpentAdd | null, ask: Omit<AddAsk, 'source'>, now: Date): UndoStep {
  if (byId) {
    if (!sameBlock(byId, ask) || byId.state !== 'waiting') return { kind: 'none' };
    return { kind: 'back', state: byId.priorState ?? 'undone', at: byId.priorAt ?? now };
  }
  return spent ? { kind: 'none' } : { kind: 'before' };
}

/**
 * Whether the live note still has the item: the same kind of block, holding the same video (a lesson is its block). A
 * republish that drops the block, or puts another video there, leaves the item `gone`. `live` null: the note is not live.
 */
export function stillThere(row: Pick<StoredWatch, 'blockId' | 'kind' | 'mediaRef'>, live: ReadonlyMap<string, MediaFacts> | null): MediaFacts | null {
  const m = live?.get(row.blockId);
  return m && sameMedia(row, m) ? m : null;
}

/** The item on the wire: the live note's title and length while it has it, else the words kept when it was added. */
export function watchView(row: StoredWatch, live: ReadonlyMap<string, MediaFacts> | null): WatchLaterItem {
  const now = stillThere(row, live);
  return {
    blockId: row.blockId,
    kind: row.kind,
    title: now?.title ?? row.title,
    durationSec: now?.durationSec ?? row.durationSec,
    source: row.source,
    state: row.state,
    gone: now === null,
    version: row.topicVersion,
    addedAt: row.addedAt.toISOString(),
    watchedAt: row.state === 'watched' ? row.stateAt.toISOString() : null,
  };
}

/** Her list for one note: what waits and what she watched, in the live note's order; items gone from it last, oldest first. */
export function listed(rows: readonly StoredWatch[], media: readonly MediaFacts[]): WatchLaterItem[] {
  const live = new Map(media.map((m) => [m.blockId, m]));
  const order = new Map(media.map((m, i) => [m.blockId, i]));
  const at = (r: StoredWatch) => (stillThere(r, live) ? order.get(r.blockId)! : Number.MAX_SAFE_INTEGER);
  return rows
    .filter((r) => r.state === 'waiting' || r.state === 'watched')
    .sort((a, b) => at(a) - at(b) || a.addedAt.getTime() - b.addedAt.getTime() || a.blockId.localeCompare(b.blockId))
    .map((r) => watchView(r, live));
}
