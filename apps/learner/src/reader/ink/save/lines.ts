import type { Block, InkChangeBody, InkFrameEntry, InkStroke } from '@skillrx/contracts';
import { decodeInk, type InkLine } from '../engine';
import { placeOf } from '../pen/steps';
import type { InkQueue } from './queue';
import type { SaveState } from './saver';

/** Board PenStates: the note-full line (the design thread's words), "Offline" and "Couldn't save". */
export const NOTE_FULL_LINE = 'This note is full of ink. Erase some to write more.';
export const OFFLINE_LEAD = 'You’re offline.';
export const OFFLINE_LINE = 'Your ink is saved on this device. It syncs when you’re back online.';
export const NOT_SAVED_LINE = 'Couldn’t save your last strokes.';

export type SaveLine = { kind: 'full' } | { kind: 'offline' } | { kind: 'failed' } | null;

/**
 * What the pen says about saving on the open note, the first that holds: the note is full (until something is erased);
 * this note's saving stopped after its tries (`stuck`: "Couldn't save your last strokes." with Try again; its changes
 * stay queued, and other notes go on); offline with changes of this note kept on the device. Nothing while it sends or
 * when all is sent: saving is quiet when it works.
 */
export function saveLine(state: SaveState, waiting: number, full: boolean, stuck = state === 'failed'): SaveLine {
  if (full) return { kind: 'full' };
  if (stuck && waiting > 0) return { kind: 'failed' };
  if (state === 'offline' && waiting > 0) return { kind: 'offline' };
  return null;
}

export interface WaitingInk {
  lines: readonly InkLine[];
  erased: ReadonlySet<string>;
  /** Changes that keep strokes (Keep it): nothing to draw, but once taken the list must be read again (review M4). */
  keeps: ReadonlySet<string>;
  /** Her highlights a waiting change hides (the lasso's Delete, R1-169 review M6): kept off the note until it is taken. */
  hidden: ReadonlySet<string>;
}

export const NO_WAITING: WaitingInk = { lines: [], erased: new Set(), keeps: new Set(), hidden: new Set() };

/** Both: what waited before and what waits now (a change taken since stays shown until the list is read again). */
export function joinWaiting(a: WaitingInk, b: WaitingInk): WaitingInk {
  if (a === NO_WAITING) return b;
  if (b === NO_WAITING) return a;
  const ids = new Set(a.lines.map((l) => l.id));
  return { lines: [...a.lines, ...b.lines.filter((l) => !ids.has(l.id))], erased: new Set([...a.erased, ...b.erased]), keeps: new Set([...a.keeps, ...b.keeps]), hidden: new Set([...a.hidden, ...b.hidden]) };
}

/**
 * An erase undone on the device (R1-177 review M1, a margin note's Delete then Undo offline): its strokes are no longer
 * erased in what is held, so they are drawn again at once (the queue has dropped the erase, and `held` would otherwise
 * keep them hidden until a list came in, which cannot happen offline).
 */
export function forgetErased(w: WaitingInk, ids: readonly string[]): WaitingInk {
  if (!ids.some((id) => w.erased.has(id))) return w;
  const erased = new Set(w.erased);
  for (const id of ids) erased.delete(id);
  return { ...w, erased };
}

/** What `held` shows that `now` no longer waits for: taken (or refused) since, so the list must be read again to show it. */
export const leftQueue = (held: WaitingInk, now: WaitingInk): boolean => {
  const ids = new Set(now.lines.map((l) => l.id));
  return held.lines.some((l) => !ids.has(l.id)) || [...held.erased].some((id) => !now.erased.has(id)) || [...held.keeps].some((id) => !now.keeps.has(id)) || [...held.hidden].some((id) => !now.hidden.has(id));
};

/**
 * A list came in (review M5). `askedAt`: how many of this note's sends had left the queue when it was asked for;
 * `takenNow`: how many have now. A list asked after the last one left holds everything taken: only what still waits is
 * held. A list asked before it may lack what was taken meanwhile: everything stays held, and it is read again.
 */
export function afterList(held: WaitingInk, now: WaitingInk, askedAt: number, takenNow: number): { held: WaitingInk; again: boolean } {
  return askedAt >= takenNow ? { held: now, again: false } : { held: joinWaiting(held, now), again: true };
}

/**
 * Her changes to this note that wait on the device, as they will show once taken: the strokes their applied sends add
 * (as lines, placed as the pen placed them), the strokes they erase and the highlights they hide (the lasso's Delete:
 * a highlight deleted offline stays off the note when it is opened again). An Undo waiting hides nothing more: the change
 * it undoes is no longer an applied send in the queue. So a note left offline, or after a restart, shows her ink as
 * she left it before anything is synced. `skip`: changes drawn already (the open note's own pen strokes, in its store).
 */
export function waitingInk(q: InkQueue, topic: string, version: number, blocks: readonly Block[], skip: ReadonlySet<string> = new Set()): WaitingInk {
  const strokes: InkStroke[] = [];
  const frames: InkFrameEntry[] = [];
  const erased = new Set<string>();
  const keeps = new Set<string>();
  const hidden = new Set<string>();
  for (const s of q.sends) {
    const b: InkChangeBody | undefined = s.applied && s.topic === topic && !skip.has(s.id) ? q.bodies.get(s.id) : undefined;
    if (!b) continue;
    for (const id of b.erase ?? []) erased.add(id);
    for (const id of b.hide ?? []) hidden.add(id);
    if (b.keep?.length) keeps.add(s.id);
    if (!b.add || !b.frame) continue;
    frames.push({ ...b.frame, id: s.id });
    for (const a of b.add) {
      const at = placeOf(blocks, a.block);
      strokes.push({ id: a.id, block: a.block, ...at, tool: a.tool, colour: a.colour, size: a.size, space: a.space, ...(a.side ? { side: a.side } : {}), points: a.points, frame: s.id, version: b.version ?? version, fits: (b.version ?? version) === version, at: '' });
    }
  }
  return strokes.length || erased.size || keeps.size || hidden.size ? { lines: decodeInk(strokes, frames).lines, erased, keeps, hidden } : NO_WAITING;
}

/** Saved ink with what waits on the device: waiting strokes join (a saved one is drawn once), waiting erases take strokes away. */
export function withWaiting(saved: readonly InkLine[] | null, waiting: WaitingInk): readonly InkLine[] | null {
  if (!waiting.lines.length && !waiting.erased.size) return saved;
  const ids = new Set((saved ?? []).map((l) => l.id));
  return [...(saved ?? []), ...waiting.lines.filter((l) => !ids.has(l.id))].filter((l) => !waiting.erased.has(l.id));
}
