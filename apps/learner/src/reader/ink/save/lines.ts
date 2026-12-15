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
 * saving stopped after its tries ("Couldn't save your last strokes." with Try again; changes stay queued); offline with
 * changes of this note kept on the device. Nothing while it sends or when all is sent: saving is quiet when it works.
 */
export function saveLine(state: SaveState, waiting: number, full: boolean): SaveLine {
  if (full) return { kind: 'full' };
  if (state === 'failed' && waiting > 0) return { kind: 'failed' };
  if (state === 'offline' && waiting > 0) return { kind: 'offline' };
  return null;
}

export interface WaitingInk {
  lines: readonly InkLine[];
  erased: ReadonlySet<string>;
}

export const NO_WAITING: WaitingInk = { lines: [], erased: new Set() };

/** Both: what waited before and what waits now (a change taken since stays shown until the list is read again). */
export function joinWaiting(a: WaitingInk, b: WaitingInk): WaitingInk {
  if (a === NO_WAITING) return b;
  const ids = new Set(a.lines.map((l) => l.id));
  return { lines: [...a.lines, ...b.lines.filter((l) => !ids.has(l.id))], erased: new Set([...a.erased, ...b.erased]) };
}

/** What `held` shows that `now` no longer waits for: taken (or refused) since, so the list must be read again to show it. */
export const leftQueue = (held: WaitingInk, now: WaitingInk): boolean => {
  const ids = new Set(now.lines.map((l) => l.id));
  return held.lines.some((l) => !ids.has(l.id)) || [...held.erased].some((id) => !now.erased.has(id));
};

/**
 * Her changes to this note that wait on the device, as they will show once taken: the strokes their applied sends add
 * (as lines, placed as the pen placed them) and the strokes they erase. An Undo waiting hides nothing more: the change
 * it undoes is no longer an applied send in the queue. So a note left offline, or after a restart, shows her ink as
 * she left it before anything is synced. `skip`: changes drawn already (the open note's own pen strokes, in its store).
 */
export function waitingInk(q: InkQueue, topic: string, version: number, blocks: readonly Block[], skip: ReadonlySet<string> = new Set()): WaitingInk {
  const strokes: InkStroke[] = [];
  const frames: InkFrameEntry[] = [];
  const erased = new Set<string>();
  for (const s of q.sends) {
    const b: InkChangeBody | undefined = s.applied && s.topic === topic && !skip.has(s.id) ? q.bodies.get(s.id) : undefined;
    if (!b) continue;
    for (const id of b.erase ?? []) erased.add(id);
    if (!b.add || !b.frame) continue;
    frames.push({ ...b.frame, id: s.id });
    for (const a of b.add) {
      const at = placeOf(blocks, a.block);
      strokes.push({ id: a.id, block: a.block, ...at, tool: a.tool, colour: a.colour, size: a.size, space: a.space, points: a.points, frame: s.id, version: b.version ?? version, fits: (b.version ?? version) === version, at: '' });
    }
  }
  return strokes.length || erased.size ? { lines: decodeInk(strokes, frames).lines, erased } : NO_WAITING;
}

/** Saved ink with what waits on the device: waiting strokes join (a saved one is drawn once), waiting erases take strokes away. */
export function withWaiting(saved: readonly InkLine[] | null, waiting: WaitingInk): readonly InkLine[] | null {
  if (!waiting.lines.length && !waiting.erased.size) return saved;
  const ids = new Set((saved ?? []).map((l) => l.id));
  return [...(saved ?? []), ...waiting.lines.filter((l) => !ids.has(l.id))].filter((l) => !waiting.erased.has(l.id));
}
