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
 * What an add does. `replay`: this add was made already (its answer is the item as it is now, an Undo since included).
 * `conflict`: the id is another doctor's or another block's add. `already`: the item waits from an earlier add; nothing
 * changes. `put`: the item goes into her list (new, or back from watched, removed or undone), so it counts against the
 * limit.
 */
export type AddStep = 'replay' | 'conflict' | 'already' | 'put';

export function decideAdd(byId: StoredWatch | null, atBlock: StoredWatch | null, ask: AddAsk): AddStep {
  if (byId) return byId.doctorId === ask.doctorId && byId.topicSlug === ask.topicSlug && byId.blockId === ask.blockId ? 'replay' : 'conflict';
  return atBlock?.state === 'waiting' ? 'already' : 'put';
}

/** The row an add writes (`put`): the live note's facts now, and what it replaces so its Undo can put it back. */
export function addedRow(ask: AddAsk, media: MediaFacts, version: number, before: StoredWatch | null, now: Date): StoredWatch {
  return {
    ...ask,
    kind: media.kind,
    mediaRef: media.ref,
    title: media.title,
    durationSec: media.durationSec,
    topicVersion: version,
    state: 'waiting',
    priorState: before && before.state !== 'waiting' ? before.state : null,
    priorAt: before && before.state !== 'waiting' ? before.stateAt : null,
    addedAt: now,
    stateAt: now,
  };
}

/**
 * What an Undo of the add `addId` does. `back`: the item goes back to what the add replaced (out of her list, or watched
 * again). `before`: no item at that block yet (the Undo came before its add): an `undone` row is kept under that add's id,
 * so the add, when it comes, changes nothing. `none`: nothing to undo (another add's item, or she has marked, removed or
 * undone it since: her later act wins).
 */
export type UndoStep = { kind: 'back'; state: Exclude<WatchLaterState, 'waiting'>; at: Date } | { kind: 'before' } | { kind: 'none' };

export function decideUndo(atBlock: StoredWatch | null, addId: string, now: Date): UndoStep {
  if (!atBlock) return { kind: 'before' };
  if (atBlock.addId !== addId || atBlock.state !== 'waiting') return { kind: 'none' };
  return { kind: 'back', state: atBlock.priorState ?? 'undone', at: atBlock.priorAt ?? now };
}

/**
 * Whether the live note still has the item: the same kind of block, holding the same video (a lesson is its block). A
 * republish that drops the block, or puts another video there, leaves the item `gone`. `live` null: the note is not live.
 */
export function stillThere(row: Pick<StoredWatch, 'blockId' | 'kind' | 'mediaRef'>, live: ReadonlyMap<string, MediaFacts> | null): MediaFacts | null {
  const m = live?.get(row.blockId);
  return m && m.kind === row.kind && m.ref === row.mediaRef ? m : null;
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
