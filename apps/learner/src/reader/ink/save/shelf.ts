import { deviceShelf } from '../../../session/deviceStore';
import { parseBody, parseIndex, queueFrom, serializeBody, serializeIndex, shelfChanges } from './kept';
import type { InkQueue } from './queue';

const shelf = deviceShelf('skillrx.ink.v1');
const index = { read: () => shelf.read('index'), write: (raw: string | null) => shelf.write('index', raw) };
const bodies = { read: (id: string) => shelf.read(`b.${id}`), write: (id: string, raw: string | null) => shelf.write(`b.${id}`, raw) };

/** One read-modify-write at a time (as `deviceStore.queued`). */
let chain: Promise<unknown> = Promise.resolve();
const queued = <T,>(f: () => Promise<T>): Promise<T> => {
  const next = chain.then(f, f);
  chain = next.catch(() => undefined);
  return next;
};

const log = (code: string) => () => console.warn(code);

/**
 * Her ink changes waiting to sync, kept on this device for the signed-in doctor (R1-168) in the app's one device store
 * (`deviceStore`: web localStorage; phone and tablet the keychain / keystore, no new native module): the list of sends
 * under one value, each change's body under its own (`deviceShelf`), so a stroke writes its own body and the small list,
 * never the whole queue. They outlive a closed note and a restarted app, and are deleted on sign-out. A store that
 * cannot be read or written keeps nothing (`READER_PEN_KEEP_FAILED`): the ink still waits in the app while it runs.
 */
export const inkShelf = {
  load: (doctorId: string): Promise<InkQueue> =>
    queued(async () => {
      const sends = parseIndex(await index.read().catch(() => null), doctorId);
      const read = await Promise.all(
        [...new Set(sends.filter((s) => s.applied).map((s) => s.id))].map(async (id) => [id, parseBody(await bodies.read(id).catch(() => null))] as const),
      );
      return queueFrom(sends, new Map(read.flatMap(([id, b]) => (b ? [[id, b] as const] : []))));
    }),
  /** Writes what changed from `was` to `now`: new bodies first, then the list, then bodies no longer needed. */
  keep: (doctorId: string, was: InkQueue, now: InkQueue): Promise<void> =>
    queued(async () => {
      const { put, drop } = shelfChanges(was, now);
      for (const [id, b] of put) await bodies.write(id, serializeBody(b));
      await index.write(now.sends.length ? serializeIndex(doctorId, now.sends) : null);
      for (const id of drop) await bodies.write(id, null);
    }).catch(log('READER_PEN_KEEP_FAILED')),
  /** Deletes every body the list names, then the list (sign-out). */
  forget: (): Promise<void> =>
    queued(async () => {
      const raw = await index.read().catch(() => null);
      const ids = raw ? ((JSON.parse(raw) as { sends?: { id?: unknown }[] }).sends ?? []).map((s) => s.id).filter((id): id is string => typeof id === 'string') : [];
      for (const id of new Set(ids)) await bodies.write(id, null);
      await index.write(null);
    }).catch(log('READER_PEN_FORGET_FAILED')),
};
