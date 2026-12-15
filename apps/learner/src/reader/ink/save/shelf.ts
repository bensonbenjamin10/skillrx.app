import { inkDisk } from './disk';
import type { InkDisk } from './diskPort';
import { parseBody, parseIndex, queueFrom, serializeBody, serializeIndex, shelfChanges } from './kept';
import type { InkQueue } from './queue';

const INDEX = 'index.json';
const bodyName = (id: string) => `b.${id}.json`;

/**
 * Her ink changes waiting to sync, kept on this device per doctor (R1-168; review H1): a folder for each doctor holding
 * the index of the sends (small, rewritten whole on each change) and each change's body in its own file, written once.
 * Bodies are written before the index that names them, and the index only if they all were; bodies no longer named are
 * deleted after it. Anything else in the folder (a body whose delete failed, a temp file) is deleted when it is read.
 * Every call throws on failure: the caller keeps the queue in the app and writes again (`inkSaver.ts`, review M1).
 */
export function createShelf(disk: InkDisk) {
  /** One read or write at a time, in order. */
  let chain: Promise<unknown> = Promise.resolve();
  const queued = <T,>(f: () => Promise<T>): Promise<T> => {
    const next = chain.then(f, f);
    chain = next.catch(() => undefined);
    return next;
  };
  return {
    /** Her queue as kept, and the folder tidied. Throws when it is there but cannot be read (nothing is written over it). */
    load: (doctorId: string): Promise<InkQueue> =>
      queued(async () => {
        const sends = parseIndex(await disk.read(doctorId, INDEX), doctorId);
        const ids = [...new Set(sends.filter((s) => s.applied).map((s) => s.id))];
        const read = await Promise.all(ids.map(async (id) => [id, parseBody(await disk.read(doctorId, bodyName(id)))] as const));
        const keep = new Set([INDEX, `${INDEX}.tmp`, ...ids.map(bodyName)]);
        for (const name of await disk.names(doctorId).catch(() => [])) if (!keep.has(name)) await disk.remove(doctorId, name).catch(() => undefined);
        return queueFrom(sends, new Map(read.flatMap(([id, b]) => (b ? [[id, b] as const] : []))));
      }),
    /** Writes what changed from `was` (what the device holds) to `now`: new bodies first, then the index, then bodies no longer needed. */
    keep: (doctorId: string, was: InkQueue, now: InkQueue): Promise<void> =>
      queued(async () => {
        const { put, drop } = shelfChanges(was, now);
        for (const [id, b] of put) await disk.write(doctorId, bodyName(id), serializeBody(b));
        if (now.sends.length) await disk.write(doctorId, INDEX, serializeIndex(doctorId, now.sends));
        else await disk.remove(doctorId, INDEX);
        // A body whose delete fails is only an orphan: the next load deletes it.
        for (const id of drop) await disk.remove(doctorId, bodyName(id)).catch(() => undefined);
      }),
    /** An asked-for sign-out: every doctor's ink on this device. */
    forgetAll: (): Promise<void> =>
      queued(async () => {
        for (const d of await disk.doctors()) await disk.forget(d);
      }),
    /** Another doctor signed in: every other doctor's ink on this device. */
    forgetOthers: (doctorId: string): Promise<void> =>
      queued(async () => {
        for (const d of await disk.doctors()) if (d !== doctorId) await disk.forget(d);
      }),
  };
}

export type InkShelf = ReturnType<typeof createShelf>;

export const inkShelf: InkShelf = createShelf(inkDisk);
