import { INK_BODY_LIMIT, INK_SYNC_CHANGES_MAX, type InkChangeBody, type InkSyncBody } from '@skillrx/contracts';
import type { PenSteps } from '../pen/steps';

/**
 * Her ink changes not yet taken by the server (R1-168), in the order made, for every note: one line for the app, so
 * changes reach the server in order per note whatever note is open. Pure: the saver (`saver.ts`) holds one and keeps
 * it on the device (`shelf.ts`).
 *
 * A send is a change at a step (pen/steps: 1 when made, one more for each Undo or Redo). The body is kept once per
 * change, as first made: a Redo or a resend sends it exactly so with only `step` changed, and an Undo sends only the
 * note and the step (`wire`). The server keeps the highest step it was sent and answers a step it has seen from what it
 * stored (`InkService.change`), so a send that may have arrived is simply sent again.
 */
export interface Send {
  /** The change's id (`PUT /v1/learning/ink/changes/:id`). */
  id: string;
  topic: string;
  step: number;
  /** False: the Undo. */
  applied: boolean;
}

export interface InkQueue {
  sends: readonly Send[];
  /** The body of each change that has an applied send waiting, as first made (`step` is the send's). */
  bodies: ReadonlyMap<string, InkChangeBody>;
}

export const EMPTY_QUEUE: InkQueue = { sends: [], bodies: new Map() };

/** The bodies still needed: those of changes with an applied send waiting. */
function pruned(sends: readonly Send[], bodies: ReadonlyMap<string, InkChangeBody>): Map<string, InkChangeBody> {
  const need = new Set(sends.filter((s) => s.applied).map((s) => s.id));
  return new Map([...bodies].filter(([id]) => need.has(id)));
}

/**
 * The queue with one more send. A send of a change already waiting (and not on its way: `flying`) takes the waiting
 * one's place in the line: only the highest step matters to the server, so an Undo made offline replaces the stroke it
 * undoes, and nothing is sent twice. A step no higher than one waiting or flying for the change is ignored. An applied
 * send needs its body (`body`); without one (none given and none kept) it is not queued.
 */
export function enqueue(q: InkQueue, s: Send, body: InkChangeBody | undefined, flying: ReadonlySet<Send> = new Set()): InkQueue {
  const same = q.sends.filter((w) => w.id === s.id);
  if (same.some((w) => w.step >= s.step)) return q;
  const kept = body ?? q.bodies.get(s.id);
  if (s.applied && !kept) return q;
  const bodies = new Map(q.bodies);
  if (s.applied && kept) bodies.set(s.id, { ...kept, step: 1 });
  const waiting = same.find((w) => !flying.has(w));
  const sends = waiting ? q.sends.map((w) => (w === waiting ? s : w)) : [...q.sends, s];
  return { sends, bodies: pruned(sends, bodies) };
}

/** What is sent for a waiting send (null: an applied send whose body was lost, which cannot be sent). */
export function wireOf(q: InkQueue, s: Send): InkChangeBody | null {
  if (!s.applied) return { topic: s.topic, step: s.step, applied: false };
  const body = q.bodies.get(s.id);
  return body ? { ...body, step: s.step } : null;
}

/** The queue without these sends (taken, or refused for good). */
export function without(q: InkQueue, gone: Iterable<Send>): InkQueue {
  const out = new Set(gone);
  const sends = q.sends.filter((s) => !out.has(s));
  return sends.length === q.sends.length ? q : { sends, bodies: pruned(sends, q.bodies) };
}

/** Room for the parts of a sync body around its changes. */
const SYNC_OVERHEAD = 64;
/** The sync body's limit with room to spare (the size is reckoned on the JSON as the client writes it). */
export const SYNC_BYTES = INK_BODY_LIMIT - 16 * 1024;

/**
 * The sends at the head of the line that one sync call carries, in order: at most `INK_SYNC_CHANGES_MAX`, and within
 * the body limit, reckoned by bytes (one change alone is always carried: a single change is within the limit, as the
 * pen cuts strokes to fit). Sends that cannot be sent (no body) are left to `unsendable`.
 */
export function batchOf(q: InkQueue, maxChanges = INK_SYNC_CHANGES_MAX, maxBytes = SYNC_BYTES): { sends: Send[]; body: InkSyncBody['changes'] } {
  const sends: Send[] = [];
  const body: InkSyncBody['changes'] = [];
  let bytes = SYNC_OVERHEAD;
  for (const s of q.sends) {
    const change = wireOf(q, s);
    if (!change) continue;
    const item = { id: s.id, change };
    const size = JSON.stringify(item).length + 1;
    if (sends.length && (sends.length >= maxChanges || bytes + size > maxBytes)) break;
    sends.push(s);
    body.push(item);
    bytes += size;
  }
  return { sends, body };
}

/** Applied sends whose body was lost (a device store that could not be read): they can never be sent. */
export const unsendable = (q: InkQueue): Send[] => q.sends.filter((s) => s.applied && !q.bodies.has(s.id));

/** How many sends wait for this note. */
export const waitingFor = (q: InkQueue, topic: string): number => q.sends.reduce((n, s) => n + (s.topic === topic ? 1 : 0), 0);

/**
 * Step assignment: the changes of the note's `PenStore` (pen/steps) at a step not handed to the queue yet (`known`:
 * the highest step handed, by change id), in the order made. A store changes one change at a time (a stroke, a sweep,
 * an Undo or a Redo), so this is the one new send of each notification.
 */
export function newSends(steps: PenSteps, known: ReadonlyMap<string, number>): { send: Send; body: InkChangeBody }[] {
  return steps.changes.filter((c) => c.step > (known.get(c.id) ?? 0)).map((c) => ({ send: { id: c.id, topic: c.body.topic, step: c.step, applied: c.applied }, body: c.body }));
}
