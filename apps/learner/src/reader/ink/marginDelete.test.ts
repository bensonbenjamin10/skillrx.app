import { InkChangeBody } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { decodeInk } from './engine';
import { deletedLine, deleteWithPen, MARGIN_DELETED, marginDeleteIds, marginDeleteWay, undoneLine } from './marginDelete';
import { eraseChange, shownLines, wire, type LocalChange } from './pen/steps';
import { createPenStore } from './pen/store';
import { fakeInkServer } from './save/fakeServer';
import { forgetErased, joinWaiting, NO_WAITING, waitingInk, withWaiting } from './save/lines';
import { enqueue, EMPTY_QUEUE } from './save/queue';
import { createInkSaver, type SaverDeps } from './save/saver';
import { SETTLE_FAILED_LINE, settleBody } from './settle';
import { BLOCKS, stroke, TABLET } from './testInk';

let n = 0;
const newId = () => `77777777-7777-4777-8777-${String(++n).padStart(12, '0')}`;
const deps = (over: Partial<SaverDeps>): SaverDeps => ({ change: vi.fn(), sync: vi.fn(), keep: () => {}, online: () => true, wait: async () => {}, log: () => {}, ...over });

/** Her margin note beside b-a ("definite = 2M…": a brace and the words), as listed, and saved on the fake server. */
async function savedNote() {
  const strokes = [stroke({ side: 'right' }), stroke({ side: 'right' })];
  const lines = decodeInk(strokes, [TABLET]).lines;
  const server = fakeInkServer();
  await server.change(newId(), { topic: 'ie', version: 1, step: 1, frame: TABLET, add: strokes } as unknown as InkChangeBody);
  const saver = createInkSaver(deps({ change: server.change, sync: server.sync }));
  return { strokes, lines, server, saver };
}

describe('Delete on a margin note (R1-177, D-87): the whole note at once, with Undo', () => {
  it('erases every stroke of the note as the card shows it, each once', () => {
    const [a, b] = [stroke({ side: 'left' }), stroke({ side: 'left' })];
    const lines = decodeInk([a, b], [TABLET]).lines;
    expect(marginDeleteIds([...lines, lines[0]!])).toEqual([a.id, b.id]);
  });

  it('says "Margin note deleted" with Undo, or that it was not saved; an Undo that failed says so and stays', () => {
    const undo = vi.fn();
    const line = deletedLine('done', undo);
    expect(line).toMatchObject({ kind: 'toast', text: MARGIN_DELETED, action: { label: 'Undo' } });
    line.action!.onPress(false);
    expect(undo).toHaveBeenCalledOnce();
    expect(deletedLine('failed', undo)).toEqual({ kind: 'amber', text: SETTLE_FAILED_LINE });
    expect(undoneLine('done')).toBeNull();
    expect(undoneLine('failed')).toMatchObject({ kind: 'amber', stays: true });
  });

  it('with the pen (the apps): an erase in the note’s store, gone at once, saved; Undo brings it back and is saved', async () => {
    const { strokes, lines, server, saver } = await savedNote();
    const store = createPenStore();
    const del = eraseChange(newId(), 'ie', 1, marginDeleteIds(lines));
    store.make(del);
    expect(shownLines(lines, store.get())).toEqual([]);
    expect(InkChangeBody.safeParse(wire(store.get().changes[0]!)).success).toBe(true);
    saver.add({ id: del.id, topic: 'ie', step: 1, applied: true }, wire(del));
    await saver.pump(true);
    expect(server.shown()).toEqual([]);
    // Undo on the reader's line: the store's Undo, sent as the same change at its next step.
    store.undo();
    expect(shownLines(lines, store.get())).toHaveLength(2);
    const undone = store.get().changes[0]!;
    expect(wire(undone)).toEqual({ topic: 'ie', step: 2, applied: false });
    saver.add({ id: undone.id, topic: 'ie', step: 2, applied: false }, wire(undone));
    await saver.pump(true);
    expect(server.shown()).toEqual(strokes.map((s) => s.id));
  });

  it('on the web (no pen): one erase through the queue, as a card’s Delete; Undo sends it again, undone', async () => {
    const { strokes, lines, server, saver } = await savedNote();
    const id = newId();
    const body = settleBody('ie', 1, marginDeleteIds(lines), 'erase');
    expect(InkChangeBody.safeParse(body).success).toBe(true);
    saver.add({ id, topic: 'ie', step: 1, applied: true }, body);
    await saver.pump(true);
    expect(server.shown()).toEqual([]);
    const undo = { id, topic: 'ie', step: 2, applied: false };
    expect(InkChangeBody.safeParse({ topic: 'ie', step: 2, applied: false }).success).toBe(true);
    saver.add(undo);
    expect(await saver.outcome(undo)).toBe('taken');
    expect(server.shown()).toEqual(strokes.map((s) => s.id));
  });

  it('offline, an Undo takes the waiting Delete’s place: nothing is erased on the server', () => {
    const id = newId();
    const del = { id, topic: 'ie', step: 1, applied: true };
    const q = enqueue(EMPTY_QUEUE, del, settleBody('ie', 1, ['a'], 'erase'));
    const after = enqueue(q, { id, topic: 'ie', step: 2, applied: false }, undefined);
    expect(after.sends).toEqual([{ id, topic: 'ie', step: 2, applied: false }]);
  });

  it('offline Undo on the web draws the note again at once (review M1): the held erase is forgotten', () => {
    const lines = decodeInk([stroke({ side: 'right' }), stroke({ side: 'right' })], [TABLET]).lines;
    const ids = marginDeleteIds(lines);
    const id = newId();
    const q = enqueue(EMPTY_QUEUE, { id, topic: 'ie', step: 1, applied: true }, settleBody('ie', 1, ids, 'erase'));
    // The Delete waits on the device: held, and nothing of the note is drawn.
    let held = joinWaiting(NO_WAITING, waitingInk(q, 'ie', 1, BLOCKS));
    expect(withWaiting(lines, held)).toEqual([]);
    // Undo, kept on the device: the queue drops the Delete, but what was held would keep it hidden...
    const now = waitingInk(enqueue(q, { id, topic: 'ie', step: 2, applied: false }, undefined), 'ie', 1, BLOCKS);
    held = joinWaiting(held, now);
    expect(withWaiting(lines, joinWaiting(held, now))).toEqual([]);
    // ...until the undone erase is forgotten: the note is drawn again, whole.
    expect(withWaiting(lines, joinWaiting(forgetErased(held, ids), now))?.map((l) => l.id)).toEqual(ids);
    expect(forgetErased(NO_WAITING, ids)).toBe(NO_WAITING);
  });

  it('is made with the pen where it writes, else sent, else not at all (review L3)', () => {
    expect(marginDeleteWay({ pen: {}, erase: () => {} })).toBe('pen');
    expect(marginDeleteWay({ erase: () => {} })).toBe('send');
    expect(marginDeleteWay({})).toBeNull();
  });

  it('with the pen, the line is said after the change is made, so its own change does not take it away (L3)', () => {
    const store = createPenStore();
    const lines = decodeInk([stroke({ side: 'left' })], [TABLET]).lines;
    const undoable = vi.fn((_text: string, id: string) => expect(store.get().done.at(-1)).toBe(id));
    const id = newId();
    expect(deleteWithPen({ store, undoable, topic: 'ie', version: 1 }, lines, id)).toBe(id);
    expect(undoable).toHaveBeenCalledWith(MARGIN_DELETED, id);
    expect(deleteWithPen({ store, undoable, topic: 'ie', version: 1 }, [], newId())).toBeNull();
    expect(undoable).toHaveBeenCalledOnce();
  });

  it('a note written over several changes, some not yet saved, goes whole and comes back whole (L3)', () => {
    const later = { ...TABLET, id: newId() };
    const saved = decodeInk([stroke({ side: 'right' }), stroke({ side: 'right', frame: later.id })], [TABLET, later]).lines;
    const fresh = stroke({ side: 'right' });
    const store = createPenStore();
    const wrote: LocalChange = { id: newId(), step: 1, applied: true, body: { topic: 'ie', version: 1, step: 1, frame: TABLET, add: [fresh] } as unknown as InkChangeBody, lines: decodeInk([fresh], [TABLET]).lines };
    store.make(wrote);
    const card = shownLines(saved, store.get())!;
    expect(card).toHaveLength(3);
    const undoable = vi.fn();
    deleteWithPen({ store, undoable, topic: 'ie', version: 1 }, card, newId());
    expect(shownLines(saved, store.get())).toEqual([]);
    store.undo();
    expect(shownLines(saved, store.get())?.map((l) => l.id).sort()).toEqual(card.map((l) => l.id).sort());
  });
});
