import { ApiCallError } from '@skillrx/api-client';
import type { InkChangeBody, InkSyncBody } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { BLOCKS, TABLET_HERE } from '../testInk';
import { penFrame } from '../pen/frame';
import { addChange } from '../pen/steps';
import { buildStrokes } from '../pen/stroke';
import { fakeInkServer } from './fakeServer';
import { afterList, leftQueue, waitingInk } from './lines';
import { MAX_TRIES } from './policy';
import type { Send } from './queue';
import { createInkSaver, type SaverDeps } from './saver';

let n = 0;
const id = () => `88888888-8888-4888-8888-${String(++n).padStart(12, '0')}`;
const frame = penFrame(TABLET_HERE, 'tablet')!;
const rect = { block: 'b-b', x: 0, y: 0, width: 680, height: 100, own: false, space: 'px' as const };
const stroke = (topic: string, y = 10) => addChange(id(), topic, 2, frame, buildStrokes({ tool: 'pen', colour: 'red', points: [{ x: 10, y }, { x: 200, y }] }, rect, frame.width, id), BLOCKS);
const deps = (over: Partial<SaverDeps>): SaverDeps => ({ change: vi.fn(), sync: vi.fn(), keep: () => {}, online: () => true, wait: async () => {}, log: () => {}, ...over });
const err = (code: string, status: number) => new ApiCallError(code as never, 'x', status, code === 'BAD_RESPONSE' ? null : 't-1');

/** Queues `count` strokes on each note, as the pen would. */
function queueOn(saver: ReturnType<typeof createInkSaver>, notes: Record<string, number>) {
  const made: { send: Send; body: InkChangeBody }[] = [];
  for (const [topic, count] of Object.entries(notes))
    for (let i = 0; i < count; i++) {
      const c = stroke(topic, 10 + i * 10);
      made.push({ send: { id: c.id, topic, step: 1, applied: true }, body: c.body });
    }
  saver.restore({ sends: made.map((m) => m.send), bodies: new Map(made.map((m) => [m.send.id, m.body])) });
  return made;
}

describe('a sync that fails as a whole never lets go of ink (review H2)', () => {
  for (const [what, e] of [
    ['a route-level 404 (a proxy, or an older core)', err('BAD_RESPONSE', 404)],
    ['a 404 in the core\'s envelope', err('NOT_FOUND', 404)],
    ['a 403', err('FORBIDDEN', 403)],
  ] as const)
    it(`${what}: falls back to one PUT at a time, and every change is saved`, async () => {
      const server = fakeInkServer();
      const log = vi.fn();
      const saver = createInkSaver(deps({ change: server.change, sync: vi.fn().mockRejectedValue(e), log }));
      queueOn(saver, { fuo: 3, aki: 1 });
      await saver.pump();
      expect(log).not.toHaveBeenCalledWith('READER_PEN_SAVE_REFUSED', expect.anything());
      expect(server.shown()).toHaveLength(4);
      expect(saver.queue().sends).toEqual([]);
      expect(saver.refused('fuo').size).toBe(0);
    });

  it('a 413 halves the batch until it fits; nothing is let go', async () => {
    const server = fakeInkServer();
    const sizes: number[] = [];
    const sync = vi.fn(async (b: InkSyncBody) => {
      sizes.push(b.changes.length);
      if (b.changes.length > 2) throw err('BAD_RESPONSE', 413);
      return server.sync(b);
    });
    const saver = createInkSaver(deps({ change: server.change, sync }));
    queueOn(saver, { fuo: 8 });
    await saver.pump();
    expect(sizes.slice(0, 3)).toEqual([8, 4, 2]);
    expect(server.shown()).toHaveLength(8);
  });

  it('5xx on every sync: after its tries it goes one PUT at a time, so one bad change cannot block the good ones', async () => {
    const server = fakeInkServer();
    const saver = createInkSaver(deps({ change: server.change, sync: vi.fn().mockRejectedValue(err('INTERNAL', 500)) }));
    queueOn(saver, { fuo: 2, aki: 2 });
    await saver.pump();
    expect(server.shown()).toHaveLength(4);
    expect(saver.state()).toBe('idle');
  });

  it('a PUT the core refuses as NOT_FOUND takes its note\'s sends; a PUT answered by something else (BAD_RESPONSE 404) is kept', async () => {
    const log = vi.fn();
    const change = vi.fn().mockRejectedValue(err('BAD_RESPONSE', 404));
    const saver = createInkSaver(deps({ change, log }));
    queueOn(saver, { fuo: 1 });
    await saver.pump();
    expect(change).toHaveBeenCalledTimes(MAX_TRIES);
    expect(saver.queue().sends).toHaveLength(1);
    expect(saver.stuck('fuo')).toBe(true);

    change.mockReset().mockRejectedValue(err('NOT_FOUND', 404));
    await saver.pump(true);
    expect(saver.queue().sends).toEqual([]);
    expect(log).toHaveBeenCalledWith('READER_PEN_SAVE_REFUSED', { code: 'NOT_FOUND' });
  });
});

describe('one note that keeps failing does not stop the others (review M3)', () => {
  it('its change stays queued and its note says "Couldn\'t save"; the other note saves', async () => {
    const server = fakeInkServer();
    const bad = new Set<string>();
    const change = vi.fn(async (cid: string, b: InkChangeBody) => {
      if (bad.has(cid)) throw err('INTERNAL', 500);
      return server.change(cid, b);
    });
    const saver = createInkSaver(deps({ change, sync: vi.fn().mockRejectedValue(err('INTERNAL', 500)) }));
    const made = queueOn(saver, { fuo: 2, aki: 2 });
    bad.add(made[0]!.send.id);
    await saver.pump();
    expect(saver.stuck('fuo')).toBe(true);
    expect(saver.stuck('aki')).toBe(false);
    // Note fuo keeps its order: its second change waits behind the first.
    expect(saver.queue().sends.map((s) => s.id)).toEqual([made[0]!.send.id, made[1]!.send.id]);
    expect(server.shown()).toHaveLength(2);
    expect(saver.state()).toBe('failed');
    // A new stroke on the other note still goes.
    const c = stroke('aki', 90);
    saver.add({ id: c.id, topic: 'aki', step: 1, applied: true }, c.body);
    await saver.pump();
    expect(server.shown()).toHaveLength(3);
    // Try again, the server fixed: fuo saves in order.
    bad.clear();
    await saver.pump(true);
    expect(saver.queue().sends).toEqual([]);
    expect(server.shown()).toHaveLength(5);
  });
});

describe('the loop and the gate', () => {
  it('a wake-up right as the loop stops is not lost (L1)', async () => {
    const server = fakeInkServer();
    let online = false;
    const saver = createInkSaver(deps({ change: server.change, sync: server.sync, online: () => online }));
    const c = stroke('fuo');
    saver.add({ id: c.id, topic: 'fuo', step: 1, applied: true }, c.body);
    online = true;
    await saver.pump(true);
    expect(saver.state()).toBe('idle');
    expect(server.shown()).toHaveLength(1);
  });

  it('a "full" answer to a stroke sent before she erased does not close the note again (L2)', async () => {
    let answer: (v: unknown) => void = () => {};
    const a = stroke('fuo');
    const change = vi.fn(() => new Promise((r) => (answer = r)));
    const saver = createInkSaver(deps({ change: change as never }));
    saver.add({ id: a.id, topic: 'fuo', step: 1, applied: true }, a.body);
    saver.roomMade('fuo');
    answer({ applied: true, step: 1, rev: 1, dropped: [{ id: a.lines[0]!.id, why: 'limit' }] });
    await saver.pump();
    expect(saver.full('fuo')).toBe(false);
  });

  it('one PUT at a time after a refused sync lasts until the queue is empty (L3)', async () => {
    const server = fakeInkServer();
    const sync = vi.fn().mockRejectedValueOnce(err('VALIDATION_FAILED', 400)).mockImplementation(server.sync);
    const saver = createInkSaver(deps({ change: server.change, sync }));
    queueOn(saver, { fuo: 2 });
    await saver.pump();
    queueOn(saver, { fuo: 2 });
    await saver.pump();
    expect(sync).toHaveBeenCalledTimes(2);
    expect(server.calls.map((c) => c.kind)).toEqual(['put', 'put', 'sync']);
  });
});

describe('the waiting ink on the open note', () => {
  it('a list asked before a sync but answered after it keeps holding the ink, and asks again (M5)', async () => {
    const server = fakeInkServer();
    let online = false;
    const saver = createInkSaver(deps({ change: server.change, sync: server.sync, online: () => online }));
    const c = stroke('fuo');
    saver.add({ id: c.id, topic: 'fuo', step: 1, applied: true }, c.body);
    const held = waitingInk(saver.queue(), 'fuo', 2, BLOCKS);
    const askedAt = saver.taken('fuo'); // the list is asked for, offline open
    online = true;
    await saver.pump(true); // the sync takes the stroke before the list answers
    const now = waitingInk(saver.queue(), 'fuo', 2, BLOCKS);
    const late = afterList(held, now, askedAt, saver.taken('fuo'));
    expect(late.again).toBe(true);
    expect(late.held.lines.map((l) => l.id)).toEqual([c.lines[0]!.id]);
    const fresh = afterList(late.held, now, saver.taken('fuo'), saver.taken('fuo'));
    expect(fresh).toEqual({ held: now, again: false });
  });

  it('Keep it offline waits on the device without saying it is kept; once it syncs, the list is read again (M4)', async () => {
    const server = fakeInkServer();
    let online = false;
    const saver = createInkSaver(deps({ change: server.change, sync: server.sync, online: () => online }));
    const keep = { id: id(), topic: 'fuo', step: 1, applied: true };
    saver.add(keep, { topic: 'fuo', version: 2, step: 1, keep: [id()] });
    expect(await saver.outcome(keep)).toBe('kept');
    const held = waitingInk(saver.queue(), 'fuo', 2, BLOCKS);
    expect([...held.keeps]).toEqual([keep.id]);
    online = true;
    await saver.pump(true);
    expect(leftQueue(held, waitingInk(saver.queue(), 'fuo', 2, BLOCKS))).toBe(true);
  });

  it('"kept" is told only once the device holds the change (M1)', async () => {
    let wrote: () => void = () => {};
    const written = new Promise<void>((r) => (wrote = r));
    const saver = createInkSaver(deps({ online: () => false, keep: () => written }));
    const s = { id: id(), topic: 'fuo', step: 1, applied: false };
    saver.add(s);
    let told = false;
    void saver.outcome(s).then(() => (told = true));
    await Promise.resolve();
    await Promise.resolve();
    expect(told).toBe(false);
    wrote();
    await written;
    await new Promise((r) => setTimeout(r, 0));
    expect(told).toBe(true);
  });
});
