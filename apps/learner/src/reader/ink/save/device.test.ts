import { describe, expect, it } from 'vitest';
import { BLOCKS, TABLET_HERE } from '../testInk';
import { penFrame } from '../pen/frame';
import { addChange } from '../pen/steps';
import { buildStrokes } from '../pen/stroke';
import type { InkDisk } from './diskPort';
import { createKeeper } from './keeper';
import { EMPTY_QUEUE, enqueue, without, type InkQueue } from './queue';
import { createInkSaver } from './saver';
import { createShelf } from './shelf';
import { whoseInk } from './whoseInk';

let n = 0;
const id = () => `99999999-9999-4999-8999-${String(++n).padStart(12, '0')}`;
const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const frame = penFrame(TABLET_HERE, 'tablet')!;
const rect = { block: 'b-b', x: 0, y: 0, width: 680, height: 100, own: false, space: 'px' as const };
const stroke = (y = 10) => addChange(id(), 'fuo', 2, frame, buildStrokes({ tool: 'pen', colour: 'red', points: [{ x: 10, y }, { x: 200, y }] }, rect, frame.width, id), BLOCKS);
const withStroke = (q: InkQueue) => {
  const c = stroke();
  return enqueue(q, { id: c.id, topic: 'fuo', step: 1, applied: true }, c.body);
};
const tick = () => new Promise((r) => setTimeout(r, 0));

/** A device of folders and files in memory; `fail` makes the next writes (or reads) of a name throw. */
function fakeDisk() {
  const files = new Map<string, Map<string, string>>();
  const fail = { write: new Set<string>(), read: 0 };
  const dir = (d: string) => files.get(d) ?? files.set(d, new Map()).get(d)!;
  const disk: InkDisk = {
    doctors: async () => [...files.keys()].filter((d) => files.get(d)!.size),
    names: async (d) => [...(files.get(d)?.keys() ?? [])],
    read: async (d, name) => {
      if (fail.read > 0 && fail.read--) throw new Error('unreadable');
      return files.get(d)?.get(name) ?? null;
    },
    write: async (d, name, raw) => {
      const hit = [...fail.write].find((p) => name.startsWith(p));
      if (hit) {
        fail.write.delete(hit);
        throw new Error('disk full');
      }
      dir(d).set(name, raw);
    },
    remove: async (d, name) => void files.get(d)?.delete(name),
    forget: async (d) => void files.delete(d),
  };
  return { disk, files, fail };
}

describe('the ink queue on the device (review H1, M1, L4)', () => {
  it('one folder per doctor: an index and a body per change; read back as kept', async () => {
    const { disk, files } = fakeDisk();
    const shelf = createShelf(disk);
    const q = withStroke(withStroke(EMPTY_QUEUE));
    await shelf.keep(A, EMPTY_QUEUE, q);
    expect([...files.get(A)!.keys()].sort()).toEqual(['index.json', ...[...q.bodies.keys()].map((k) => `b.${k}.json`)].sort());
    const back = await shelf.load(A);
    expect(back.sends).toEqual(q.sends);
    expect([...back.bodies.keys()]).toEqual([...q.bodies.keys()]);
    await shelf.keep(A, q, without(q, q.sends));
    expect(files.get(A)!.size).toBe(0);
  });

  it('a body that fails to write: the index is not written, the change stays in the app, and the next try writes it', async () => {
    const { disk, files, fail } = fakeDisk();
    const logs: string[] = [];
    const keeper = createKeeper({ shelf: createShelf(disk), doctorId: A, wait: async () => {}, log: (c) => logs.push(c) });
    await keeper.load(() => {});
    fail.write.add('b.');
    const q = withStroke(EMPTY_QUEUE);
    await keeper.keep(q);
    expect(logs).toEqual(['READER_PEN_KEEP_FAILED']);
    expect(keeper.pending()).toBe(false);
    const back = await createShelf(disk).load(A);
    expect(back.sends).toEqual(q.sends);
    expect(back.bodies.size).toBe(1);
    expect(files.get(A)!.has('index.json')).toBe(true);
  });

  it('a restart after a failed write never loses a body as BODY_LOST', async () => {
    const { disk, fail } = fakeDisk();
    const logs: string[] = [];
    const keeper = createKeeper({ shelf: createShelf(disk), doctorId: A, wait: async () => {}, log: (c) => logs.push(c) });
    const saver = createInkSaver({ change: async () => ({ applied: true, step: 1, rev: 1, dropped: [] }), sync: async () => ({ results: [] }), keep: keeper.keep, online: () => false, wait: async () => {}, log: (c) => logs.push(c) });
    await keeper.load((q) => saver.restore(q));
    fail.write.add('index');
    const c = stroke();
    saver.add({ id: c.id, topic: 'fuo', step: 1, applied: true }, c.body);
    await tick();
    const restarted = await createShelf(disk).load(A);
    expect(restarted.sends.map((s) => s.id)).toEqual([c.id]);
    expect(restarted.bodies.has(c.id)).toBe(true);
    expect(logs).not.toContain('READER_PEN_SAVE_REFUSED');
  });

  it('a read that fails is tried again before anything is written over the kept queue', async () => {
    const { disk, fail } = fakeDisk();
    const shelf = createShelf(disk);
    const kept = withStroke(EMPTY_QUEUE);
    await shelf.keep(A, EMPTY_QUEUE, kept);
    fail.read = 1;
    const logs: string[] = [];
    const keeper = createKeeper({ shelf, doctorId: A, wait: async () => {}, log: (c) => logs.push(c) });
    const fresh = withStroke(EMPTY_QUEUE);
    const writing = keeper.keep(fresh); // a stroke made before the read: waits for it
    let restored: InkQueue | null = null;
    await keeper.load((q) => (restored = q));
    expect(logs).toEqual(['READER_PEN_LOAD_FAILED']);
    expect(restored!.sends).toEqual(kept.sends);
    await writing;
  });

  it('files left over (a body no index names, a temp file) are deleted when the queue is read (L4)', async () => {
    const { disk, files } = fakeDisk();
    const shelf = createShelf(disk);
    const q = withStroke(EMPTY_QUEUE);
    await shelf.keep(A, EMPTY_QUEUE, q);
    files.get(A)!.set(`b.${id()}.json`, '{}');
    files.get(A)!.set(`b.${id()}.json.tmp`, '{');
    await shelf.load(A);
    expect([...files.get(A)!.keys()].sort()).toEqual(['index.json', `b.${q.sends[0]!.id}.json`].sort());
  });
});

describe('whose ink stays when the doctor changes (review M2)', () => {
  it('her session ending keeps it; her own sign-in keeps it; another doctor signing in deletes the others; signing out keeps what waits; her account going deletes all', async () => {
    expect(whoseInk({ kind: 'ended' }, A)).toEqual({ stop: true, forget: null });
    expect(whoseInk({ kind: 'signedIn', doctorId: A }, null)).toEqual({ stop: true, forget: 'others' });
    expect(whoseInk({ kind: 'signedIn', doctorId: A }, A)).toEqual({ stop: false, forget: 'others' });
    expect(whoseInk({ kind: 'asked' }, A)).toEqual({ stop: true, forget: null });
    expect(whoseInk({ kind: 'asked', accountGone: true }, A)).toEqual({ stop: true, forget: 'all' });

    const { disk, files } = fakeDisk();
    const shelf = createShelf(disk);
    await shelf.keep(A, EMPTY_QUEUE, withStroke(EMPTY_QUEUE));
    await shelf.keep(B, EMPTY_QUEUE, withStroke(EMPTY_QUEUE));
    await shelf.forgetOthers(A);
    expect([...files.keys()]).toEqual([A]);
    expect((await shelf.load(A)).sends).toHaveLength(1);
    await shelf.forgetAll();
    expect(files.size).toBe(0);
  });
});
