import { ApiCallError } from '@skillrx/api-client';
import type { InkSyncBody } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { BLOCKS, TABLET_HERE } from '../testInk';
import { penFrame } from '../pen/frame';
import { addChange, eraseChange } from '../pen/steps';
import { createPenStore } from '../pen/store';
import { buildStrokes } from '../pen/stroke';
import { fakeInkServer } from './fakeServer';
import { gatedStore } from './gate';
import { parseBody, parseIndex, queueFrom, serializeBody, serializeIndex } from './kept';
import { waitingInk } from './lines';
import { EMPTY_QUEUE, newSends, type InkQueue } from './queue';
import { createInkSaver, type SaverDeps } from './saver';

let n = 0;
const id = () => `66666666-6666-4666-8666-${String(++n).padStart(12, '0')}`;
const DOCTOR = '77777777-7777-4777-8777-777777777777';
const frame = penFrame(TABLET_HERE, 'tablet')!;
const rect = { block: 'b-b', x: 0, y: 0, width: 680, height: 100, own: false, space: 'px' as const };
const stroke = (y: number) => addChange(id(), 'fuo', 2, frame, buildStrokes({ tool: 'pen', colour: 'red', points: [{ x: 10, y }, { x: 200, y }] }, rect, frame.width, id), BLOCKS);

/** The device store as the app keeps it: an index and a body per change, as strings. */
function fakeDevice() {
  const values = new Map<string, string>();
  return {
    values,
    keep: (q: InkQueue) => {
      values.clear();
      if (q.sends.length) values.set('index', serializeIndex(DOCTOR, q.sends));
      for (const [k, b] of q.bodies) values.set(`b.${k}`, serializeBody(b));
    },
    load: (): InkQueue => {
      const sends = parseIndex(values.get('index') ?? null, DOCTOR);
      return queueFrom(sends, new Map(sends.flatMap((s) => { const b = parseBody(values.get(`b.${s.id}`) ?? null); return b ? [[s.id, b] as const] : []; })));
    },
  };
}

function deps(over: Partial<SaverDeps> & { online?: () => boolean }): SaverDeps {
  return { change: vi.fn(), sync: vi.fn(), keep: () => {}, online: () => true, wait: async () => {}, log: () => {}, ...over };
}

/** A pen store handing its changes to the saver, as `usePenSaving` does. */
function penOn(saver: ReturnType<typeof createInkSaver>) {
  const store = gatedStore(createPenStore(), () => saver.full('fuo'));
  const known = new Map<string, number>();
  store.subscribe(() => {
    for (const { send, body } of newSends(store.get(), known)) {
      known.set(send.id, send.step);
      saver.add(send, body);
      if (send.applied ? body.erase : body.add) saver.roomMade('fuo');
    }
  });
  return store;
}

describe('saving her ink: the narrative', () => {
  it('written offline → 3 changes queued → the app restarts → online → one sync → the saved list is what she left', async () => {
    const server = fakeInkServer();
    const device = fakeDevice();
    let online = false;
    const first = createInkSaver(deps({ change: server.change, sync: server.sync, keep: device.keep, online: () => online }));
    const pen = penOn(first);
    const a = stroke(20);
    const b = stroke(40);
    const c = stroke(60);
    pen.make(a);
    pen.make(b);
    pen.make(c);
    pen.undo(); // c undone before it was ever sent: only the bare Undo waits, in c's place
    pen.make(eraseChange(id(), 'fuo', 2, [a.lines[0]!.id])); // and a sweep over a
    expect(first.state()).toBe('offline');
    expect(server.calls).toEqual([]);
    expect(first.queue().sends.map((s) => [s.step, s.applied])).toEqual([[1, true], [1, true], [2, false], [1, true]]);
    // What the note shows from the device before anything syncs: b only.
    expect(waitingInk(first.queue(), 'fuo', 2, BLOCKS).lines.map((l) => l.id).filter((l) => !waitingInk(first.queue(), 'fuo', 2, BLOCKS).erased.has(l))).toEqual([b.lines[0]!.id]);
    first.dispose();

    // The app restarts: a new saver reads the queue the device kept.
    online = true;
    const kept = device.load();
    expect(kept.sends).toHaveLength(4);
    const second = createInkSaver(deps({ change: server.change, sync: server.sync, keep: device.keep, online: () => online }));
    second.restore(kept);
    await second.pump(true);
    expect(server.calls).toEqual([{ kind: 'sync', ids: kept.sends.map((s) => s.id) }]);
    expect(server.shown()).toEqual([b.lines[0]!.id]);
    expect(second.state()).toBe('idle');
    expect(device.values.size).toBe(0);

    // Sent again (a reply lost on the way): the server holds each id, nothing changes.
    second.restore(kept);
    await second.pump(true);
    expect(server.shown()).toEqual([b.lines[0]!.id]);
  });

  it('a full note: the refused stroke stops showing, the line stays, no stroke is added until something is erased', async () => {
    const server = fakeInkServer(2);
    const saver = createInkSaver(deps({ change: server.change, sync: server.sync }));
    const pen = penOn(saver);
    const a = stroke(10);
    pen.make(a);
    pen.make(stroke(20));
    await saver.pump();
    const third = stroke(30);
    pen.make(third);
    await saver.pump();
    expect(saver.full('fuo')).toBe(true);
    expect([...saver.refused('fuo')]).toEqual([third.lines[0]!.id]);
    pen.make(stroke(40)); // refused by the gate: not made, not sent
    expect(pen.get().changes).toHaveLength(3);
    pen.make(eraseChange(id(), 'fuo', 2, [a.lines[0]!.id]));
    await saver.pump();
    expect(saver.full('fuo')).toBe(false);
    pen.make(stroke(50));
    await saver.pump();
    expect(server.shown()).toHaveLength(2);
  });
});

describe('the saver', () => {
  it('sends one change by its PUT, in order, with its step; Undo and Redo after a save are sent too', async () => {
    const server = fakeInkServer();
    const saver = createInkSaver(deps({ change: server.change, sync: server.sync }));
    const pen = penOn(saver);
    const a = stroke(10);
    pen.make(a);
    await saver.pump();
    pen.undo();
    await saver.pump();
    expect(server.shown()).toEqual([]);
    pen.redo();
    await saver.pump();
    expect(server.shown()).toEqual([a.lines[0]!.id]);
    expect(server.calls.every((c) => c.kind === 'put')).toBe(true);
  });

  it('tries again on no answer, 5xx and 429 (waiting at least its Retry-After), and stops after five with "Couldn\'t save"', async () => {
    const waits: number[] = [];
    const change = vi.fn().mockRejectedValueOnce(new ApiCallError('RATE_LIMITED', 'slow', 429, null, [], null, 60)).mockRejectedValue(new ApiCallError('INTERNAL', 'x', 500, null));
    const log = vi.fn();
    const sync = vi.fn(async (b: InkSyncBody) => ({ results: b.changes.map((c) => ({ id: c.id, ok: true as const, answer: { applied: false, step: 1, rev: 1, dropped: [] } })) }));
    const saver = createInkSaver(deps({ change, sync, wait: async (ms) => void waits.push(ms), log }));
    saver.add({ id: id(), topic: 'fuo', step: 1, applied: false });
    await saver.pump();
    expect(change).toHaveBeenCalledTimes(5);
    expect(waits[0]).toBe(60_000);
    expect(saver.state()).toBe('failed');
    expect(log).toHaveBeenCalledWith('READER_PEN_SAVE_GAVE_UP', expect.anything());
    // A new stroke does not hammer; Try again does, and the change is still there.
    saver.add({ id: id(), topic: 'fuo', step: 1, applied: false });
    expect(change).toHaveBeenCalledTimes(5);
    await saver.pump(true);
    expect(sync).toHaveBeenCalledTimes(1);
    expect(saver.state()).toBe('idle');
    expect(saver.queue()).toEqual(expect.objectContaining({ sends: [] }));
  });

  it('stops on a 4xx with a typed code and lets go of that change only', async () => {
    const log = vi.fn();
    const ok = { applied: false, step: 1, rev: 1, dropped: [] };
    const change = vi.fn().mockRejectedValueOnce(new ApiCallError('CONFLICT', 'x', 409, null)).mockResolvedValue(ok);
    const saver = createInkSaver(deps({ change, log }));
    const bad = { id: id(), topic: 'fuo', step: 1, applied: false };
    saver.add(bad);
    await saver.pump();
    expect(log).toHaveBeenCalledWith('READER_PEN_SAVE_REFUSED', { code: 'CONFLICT' });
    expect(saver.queue().sends).toEqual([]);
  });

  it('goes quiet offline without counting tries, and tells a Delete waiting on it that it is kept', async () => {
    let online = true;
    const change = vi.fn().mockImplementation(async () => {
      online = false;
      throw new ApiCallError('NETWORK', 'x', 0, null);
    });
    const saver = createInkSaver(deps({ change, online: () => online }));
    const s = { id: id(), topic: 'fuo', step: 1, applied: true };
    saver.add(s, { topic: 'fuo', version: 2, step: 1, erase: [id()] });
    expect(await saver.outcome(s)).toBe('kept');
    expect(saver.state()).toBe('offline');
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('a sync refused whole (400) is sent one change at a time; a rate limit mid-sync resumes where it stopped', async () => {
    const server = fakeInkServer();
    const waits: number[] = [];
    const sync = vi.fn().mockRejectedValueOnce(new ApiCallError('VALIDATION_FAILED', 'x', 400, null));
    const saver = createInkSaver(deps({ change: server.change, sync, wait: async (ms) => void waits.push(ms) }), EMPTY_QUEUE);
    const a = stroke(10);
    const b = stroke(20);
    saver.restore({ sends: [{ id: a.id, topic: 'fuo', step: 1, applied: true }, { id: b.id, topic: 'fuo', step: 1, applied: true }], bodies: new Map([[a.id, a.body], [b.id, b.body]]) });
    await saver.pump();
    expect(server.calls.map((c) => c.kind)).toEqual(['put', 'put']);
    expect(server.shown()).toHaveLength(2);

    const resumed = fakeInkServer();
    const c = stroke(30);
    const d = stroke(40);
    let first = true;
    const limited = createInkSaver(deps({ change: resumed.change, wait: async (ms) => void waits.push(ms), sync: async (body) => {
      if (!first) return resumed.sync(body);
      first = false;
      const r = await resumed.sync({ changes: body.changes.slice(0, 1) });
      return { ...r, resumeAt: 1, retryAfterSeconds: 7 };
    } }));
    limited.restore({ sends: [{ id: c.id, topic: 'fuo', step: 1, applied: true }, { id: d.id, topic: 'fuo', step: 1, applied: true }], bodies: new Map([[c.id, c.body], [d.id, d.body]]) });
    await limited.pump();
    expect(waits).toContain(7000);
    expect(resumed.shown()).toEqual([c.lines[0]!.id, d.lines[0]!.id]);
  });

  it('a stroke dropped for its place stops showing quietly; an erase of a stroke not there changes nothing on screen', async () => {
    const log = vi.fn();
    const a = stroke(10);
    const change = vi.fn().mockResolvedValueOnce({ applied: true, step: 1, rev: 1, dropped: [{ id: a.lines[0]!.id, why: 'place' }] }).mockResolvedValueOnce({ applied: true, step: 1, rev: 2, dropped: [{ id: a.lines[0]!.id, why: 'notFound' }] });
    const saver = createInkSaver(deps({ change, log }));
    saver.add({ id: a.id, topic: 'fuo', step: 1, applied: true }, a.body);
    await saver.pump();
    const e = eraseChange(id(), 'fuo', 2, [a.lines[0]!.id]);
    const send = { id: e.id, topic: 'fuo', step: 1, applied: true };
    saver.add(send, e.body);
    expect(await saver.outcome(send)).toBe('dropped');
    expect([...saver.refused('fuo')]).toEqual([a.lines[0]!.id]);
    expect(saver.full('fuo')).toBe(false);
    expect(log).toHaveBeenCalledWith('READER_PEN_DROPPED', { place: 1 });
  });
});
