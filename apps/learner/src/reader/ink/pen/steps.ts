import type { Block, InkChangeBody, InkFrame } from '@skillrx/contracts';
import { sectionIndexAt, sectionsOf } from '../../model';
import type { InkLine } from '../engine';
import type { BuiltStroke } from './stroke';

/**
 * Her gestures on this note in this session, as the contract's changes (contracts `InkChangeBody`): each stroke she
 * lifts adds a change; each eraser sweep is one change that erases whole strokes (one Undo). Undo and Redo send the
 * same change again with the next `step` (Undo: `applied: false`). Pure: `PenStore` holds one of these per note.
 *
 * Saving is part 3 (R1-168): it sends `wire(change)` for each change whose step it has not sent yet, queues them
 * offline, and keeps them across a restart. Nothing here is sent.
 */
export interface LocalChange {
  /** The app's id for the change: `PUT /v1/learning/ink/changes/:id`. */
  id: string;
  /** 1 when made, one more for each Undo or Redo. */
  step: number;
  /** False after Undo. */
  applied: boolean;
  /** The change as first made (step 1). A Redo or a resend sends it exactly so, with only `step` changed. */
  body: InkChangeBody;
  /** The strokes it adds, as the reader draws them (with their frame), so they show before they are saved. */
  lines: readonly InkLine[];
}

export interface PenSteps {
  /** Every change made on this note in this session, in the order made (undone ones too: their Undo must be sent). */
  changes: readonly LocalChange[];
  /** Applied, the last on top: what Undo takes back. */
  done: readonly string[];
  /** Undone, the last on top: what Redo puts back. A new change empties it. */
  undone: readonly string[];
}

export const NO_STEPS: PenSteps = { changes: [], done: [], undone: [] };

/** Where a block stood when she wrote: the level-1 heading it is under ('' before the first) and the block before it. */
export function placeOf(blocks: readonly Block[], block: string): { section: string; after: string | null } {
  const i = blocks.findIndex((b) => b.id === block);
  const sections = sectionsOf(blocks);
  const k = sectionIndexAt(sections, i);
  return { section: k < 0 ? '' : sections[k]!.blockId, after: i > 0 ? blocks[i - 1]!.id : null };
}

/** A change that adds the strokes of one lift, all on one block, in one frame. */
export function addChange(id: string, topic: string, version: number, frame: InkFrame, built: readonly BuiltStroke[], blocks: readonly Block[]): LocalChange {
  const at = built[0] ? placeOf(blocks, built[0].stroke.block) : { section: '', after: null };
  const lines: InkLine[] = built.map((b) => ({ id: b.stroke.id, block: b.stroke.block, ...at, tool: b.stroke.tool, colour: b.stroke.colour, space: b.stroke.space, fits: true, frame: { ...frame, id }, points: b.points, width: b.width }));
  return { id, step: 1, applied: true, body: { topic, version, step: 1, frame, add: built.map((b) => b.stroke) }, lines };
}

/** A change that erases whole strokes: one eraser sweep. */
export const eraseChange = (id: string, topic: string, version: number, ids: readonly string[]): LocalChange => ({ id, step: 1, applied: true, body: { topic, version, step: 1, erase: [...ids] }, lines: [] });

/** A new change: on top of Undo; Redo is gone (its changes stay undone). */
export const made = (s: PenSteps, c: LocalChange): PenSteps => ({ changes: [...s.changes, c], done: [...s.done, c.id], undone: [] });

const restep = (s: PenSteps, id: string, applied: boolean): readonly LocalChange[] => s.changes.map((c) => (c.id === id ? { ...c, applied, step: c.step + 1 } : c));

export function undo(s: PenSteps): PenSteps {
  const id = s.done[s.done.length - 1];
  return id ? { changes: restep(s, id, false), done: s.done.slice(0, -1), undone: [...s.undone, id] } : s;
}

export function redo(s: PenSteps): PenSteps {
  const id = s.undone[s.undone.length - 1];
  return id ? { changes: restep(s, id, true), done: [...s.done, id], undone: s.undone.slice(0, -1) } : s;
}

/** What is sent for a change now: as made with its step, or the bare Undo (only the note and the step). */
export const wire = (c: LocalChange): InkChangeBody => (c.applied ? { ...c.body, step: c.step } : { topic: c.body.topic, step: c.step, applied: false });

/**
 * The lines that show: her saved ink and what this session added, as the contract says (a stroke shows when the change
 * that added it is applied and no applied change erases it). A saved line that a local change added (saved by part 3
 * and listed again) is drawn once; one that an undone local change added is hidden until it is listed without it.
 * `hiding`: strokes an eraser sweep is passing over right now, gone before she lifts.
 */
export function shownLines(saved: readonly InkLine[] | null, s: PenSteps, hiding: ReadonlySet<string> = new Set()): readonly InkLine[] | null {
  if (!s.changes.length && !hiding.size) return saved;
  const erased = new Set<string>(hiding);
  const undone = new Set<string>();
  for (const c of s.changes) {
    if (c.applied) for (const id of c.body.erase ?? []) erased.add(id);
    else for (const l of c.lines) undone.add(l.id);
  }
  const savedIds = new Set((saved ?? []).map((l) => l.id));
  const local = s.changes.flatMap((c) => (c.applied ? c.lines.filter((l) => !savedIds.has(l.id)) : []));
  return [...(saved ?? []), ...local].filter((l) => !erased.has(l.id) && !undone.has(l.id));
}
