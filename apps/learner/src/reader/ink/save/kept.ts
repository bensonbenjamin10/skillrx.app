import { InkAppId, InkChangeBody, Slug } from '@skillrx/contracts';
import { EMPTY_QUEUE, type InkQueue, type Send } from './queue';

/**
 * The ink queue as kept on the device (R1-168): an index of the sends, in order, with whose they are (`doctorId`: another
 * doctor on the same device never sends them), and each change's body under its own name (`b.<id>`), written once when
 * first queued. Pure: `shelf.ts` reads and writes them.
 */
function keptSend(x: unknown): Send | null {
  const o = x as Partial<Send> | null;
  if (typeof o?.step !== 'number' || !Number.isInteger(o.step) || o.step < 1 || typeof o.applied !== 'boolean') return null;
  const id = InkAppId.safeParse(o.id);
  const topic = Slug.safeParse(o.topic);
  return id.success && topic.success ? { id: id.data, topic: topic.data, step: o.step, applied: o.applied } : null;
}

export const serializeIndex = (doctorId: string, sends: readonly Send[]): string => JSON.stringify({ doctorId, sends });

/** The sends kept for this doctor; anything unreadable or another doctor's is an empty list, a bad entry is skipped. */
export function parseIndex(raw: string | null, doctorId: string): Send[] {
  if (!raw) return [];
  try {
    const o = JSON.parse(raw) as { doctorId?: unknown; sends?: unknown };
    if (o?.doctorId !== doctorId || !Array.isArray(o.sends)) return [];
    return o.sends.flatMap((x) => {
      const s = keptSend(x);
      return s ? [s] : [];
    });
  } catch {
    return [];
  }
}

export const serializeBody = (body: InkChangeBody): string => JSON.stringify(body);

export function parseBody(raw: string | null): InkChangeBody | null {
  if (!raw) return null;
  try {
    const r = InkChangeBody.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** The queue from what was read: an applied send whose body could not be read stays, and is let go as unsendable. */
export function queueFrom(sends: readonly Send[], bodies: ReadonlyMap<string, InkChangeBody>): InkQueue {
  if (!sends.length) return EMPTY_QUEUE;
  return { sends: [...sends], bodies: new Map([...bodies].filter(([id]) => sends.some((s) => s.id === id && s.applied))) };
}

/** What to write to go from the queue last kept to this one: bodies new to it, and bodies it no longer needs. */
export function shelfChanges(was: InkQueue, now: InkQueue): { put: [string, InkChangeBody][]; drop: string[] } {
  const put = [...now.bodies].filter(([id, b]) => was.bodies.get(id) !== b);
  const drop = [...was.bodies.keys()].filter((id) => !now.bodies.has(id));
  return { put, drop };
}
