import type { Action, ActionOrigin, ActionPlace, RxAnchor } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { createDispatcher } from './dispatcher';
import type { Found, LitLabel, OpenCheck, OverlayMark, ReaderSurface } from './surface';

const TURN = '7b0d7d4e-52a5-4d53-9f0c-0d1f0a3f6c11';
const RX: ActionOrigin = { by: 'rx', turn: TURN };
const AUTO: ActionOrigin = { by: 'rx', turn: TURN, auto: true };
const DOCTOR: ActionOrigin = { by: 'doctor' };

/**
 * A reader that only writes down what it was asked to do: blocks b1…b4, of which b4 is past the meter's limit. b2 is a
 * labelled picture with labels l1 and l2, b3 a video with chapter c2. The note has one question, q1.
 */
function fake() {
  const log: string[] = [];
  const marks = new Map<string, OverlayMark>();
  const labels = new Map<string, LitLabel>();
  const checks = new Map<string, OpenCheck>();
  let at: ActionPlace | null = { block: 'b1' };
  const surface: ReaderSurface = {
    topic: () => 'fever-of-unknown-origin',
    find: (p): Found => (p.block === 'b4' ? 'pastLimit' : ['b1', 'b2', 'b3'].includes(p.block) ? 'here' : 'absent'),
    place: () => at,
    scrollTo: (a: RxAnchor) => {
      log.push(`scroll ${a.block}${a.part ? `/${a.part}` : ''}`);
      at = { block: a.block };
    },
    openNote: (topic, block) => {
      log.push(`open ${topic}#${block}`);
      return () => log.push(`back from ${topic}`);
    },
    drawMark: (m) => void marks.set(m.id, m),
    clearMark: (id) => void marks.delete(id),
    kind: (p) => (p.block === 'b2' && (p.part === 'l1' || p.part === 'l2') ? 'label' : p.block === 'b3' && (!p.part || p.part === 'c2') ? 'video' : 'other'),
    showLabel: (l) => void labels.set(l.id, l),
    hideLabel: (id) => void labels.delete(id),
    playRange: (block, from, to) => void log.push(`play ${block} ${from}-${to}`),
    stopVideo: (block) => void log.push(`stop ${block}`),
    hasQuestion: (id) => id === 'q1',
    openCheck: (c) => void checks.set(c.id, c),
    closeCheck: (id) => void checks.delete(id),
  };
  let clock = Date.parse('2026-12-13T12:00:00.000Z');
  let n = 0;
  const d = createDispatcher({ surface, now: () => clock, newId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}` });
  return { d, log, marks, labels, checks, wait: (ms: number) => (clock += ms), setPlace: (p: ActionPlace | null) => (at = p) };
}

const open = (block: string, part?: string, topic?: string): Action => ({ name: 'reader.open', input: { anchor: { block, ...(part ? { part } : {}) }, ...(topic ? { topic } : {}) } });
const label = (block: string, part?: string): Action => ({ name: 'image.showLabel', input: { anchor: { block, ...(part ? { part } : {}) } } });
const play = (block: string, from: number, to: number, part?: string): Action => ({ name: 'media.playRange', input: { anchor: { block, ...(part ? { part } : {}) }, from, to } });
const mark = (block: string, n: number, range?: [number, number]): Action => ({ name: 'reader.highlight', input: { anchor: { block, ...(range ? { range } : {}) }, n, label: `Mark ${n}` } });

describe('the dispatcher: one path for a tap and for Rx (ADR-0009)', () => {
  it('opens a place for the doctor and for Rx alike, and records each', () => {
    const { d, log } = fake();
    expect(d.dispatch(open('b2'), DOCTOR)).toMatchObject({ action: 'reader.open', version: 1, result: 'done', code: null, origin: { by: 'doctor' }, anchor: { block: 'b2' } });
    expect(d.dispatch(open('b3', 'r2'), RX)).toMatchObject({ result: 'done', origin: { by: 'rx', turn: TURN } });
    expect(log).toEqual(['scroll b2', 'scroll b3/r2']);
    expect(d.events().map((e) => e.result)).toEqual(['done', 'done']);
  });

  it('undo goes back to where the doctor was, once', () => {
    const { d, log } = fake();
    const e = d.dispatch(open('b3'), RX);
    expect(d.undo()).toMatchObject({ id: e.id, result: 'undone' });
    expect(log).toEqual(['scroll b3', 'scroll b1']);
    expect(d.undo()).toBeNull();
    expect(d.events()[0]!.result).toBe('undone');
  });

  it('opens another note over this one, and comes back on undo', () => {
    const { d, log } = fake();
    d.dispatch(open('b9', undefined, 'infective-endocarditis'), RX);
    d.undo();
    expect(log).toEqual(['open infective-endocarditis#b9', 'back from infective-endocarditis']);
  });

  it('refuses a place that is not in the note as shown, or is past the limit, with its code and no move', () => {
    const { d, log } = fake();
    expect(d.dispatch(open('b7'), RX)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_ANCHOR' });
    expect(d.dispatch(open('b4'), RX)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_ACCESS' });
    expect(d.dispatch(open('b4'), DOCTOR)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_ACCESS' });
    expect(log).toEqual([]);
    expect(d.undo()).toBeNull();
  });

  it('refuses an input that is not the action’s, and an action it does not know', () => {
    const { d, log } = fake();
    expect(d.dispatch({ name: 'reader.open', input: { anchor: { block: 'b2' }, words: 'x' } } as unknown as Action, RX)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_INPUT', anchor: null });
    expect(d.dispatch({ name: 'reader.erase', input: { anchor: { block: 'b2' } } } as unknown as Action, DOCTOR)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_INPUT' });
    expect(d.dispatch(open('b2'), { by: 'rx' } as unknown as ActionOrigin)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_INPUT' });
    expect(log).toEqual([]);
  });

  it('draws Rx’s marks on the overlay, and takes each off by undoing its own event', () => {
    const { d, marks } = fake();
    const a = d.dispatch(mark('b2', 1, [4, 20]), RX);
    const b = d.dispatch(mark('b3', 2), RX);
    expect([...marks.values()].map((m) => [m.n, m.anchor.block, m.label])).toEqual([[1, 'b2', 'Mark 1'], [2, 'b3', 'Mark 2']]);
    expect(d.undo(a.id)).toMatchObject({ result: 'undone' });
    expect([...marks.keys()]).toEqual([b.id]);
    expect(d.undo(a.id)).toBeNull();
    expect(d.undo()).toMatchObject({ id: b.id });
    expect(marks.size).toBe(0);
  });

  it('never writes a mark for the doctor: their own highlight has its own route, not built yet', () => {
    const { d, marks } = fake();
    expect(d.dispatch(mark('b2', 1), DOCTOR)).toMatchObject({ result: 'refused', code: 'ACTION_UNAVAILABLE' });
    expect(marks.size).toBe(0);
  });

  it('does not mark a line the doctor may not read', () => {
    const { d, marks } = fake();
    expect(d.dispatch(mark('b4', 1), RX).code).toBe('ACTION_REFUSED_ACCESS');
    expect(d.check(mark('b7', 1), RX)).toBe('ACTION_REFUSED_ANCHOR');
    expect(d.check(mark('b2', 1), RX)).toBeNull();
    expect(marks.size).toBe(0);
  });

  it('lights a label on the note’s own picture, and puts it back by undoing its event', () => {
    const { d, labels, log } = fake();
    const e = d.dispatch(label('b2', 'l2'), RX);
    expect(e).toMatchObject({ action: 'image.showLabel', result: 'done', anchor: { block: 'b2', part: 'l2' } });
    expect([...labels.values()]).toEqual([{ id: e.id, block: 'b2', label: 'l2' }]);
    // Lighting a label moves nothing: bringing the picture into view is `reader.open`.
    expect(log).toEqual([]);
    expect(d.undo(e.id)).toMatchObject({ result: 'undone' });
    expect(labels.size).toBe(0);
  });

  it('refuses a label that is not one of that picture’s, and a picture the doctor may not see', () => {
    const { d, labels } = fake();
    expect(d.dispatch(label('b2', 'l9'), RX).code).toBe('ACTION_REFUSED_ANCHOR');
    expect(d.dispatch(label('b3', 'l1'), RX).code).toBe('ACTION_REFUSED_ANCHOR');
    expect(d.dispatch(label('b2'), RX).code).toBe('ACTION_REFUSED_INPUT');
    expect(d.dispatch(label('b4', 'l1'), RX).code).toBe('ACTION_REFUSED_ACCESS');
    expect(labels.size).toBe(0);
  });

  it('plays a range in the note’s own video, for a tap and for Rx alike, and stops it on undo', () => {
    const { d, log } = fake();
    const e = d.dispatch(play('b3', 42, 90, 'c2'), RX);
    expect(e).toMatchObject({ action: 'media.playRange', result: 'done' });
    expect(d.dispatch(play('b3', 0, 30), DOCTOR).result).toBe('done');
    expect(d.undo(e.id)).toMatchObject({ result: 'undone' });
    expect(log).toEqual(['play b3 42-90', 'play b3 0-30', 'stop b3']);
  });

  it('plays nothing that is not a video here, and no range that runs backwards', () => {
    const { d, log } = fake();
    expect(d.dispatch(play('b2', 0, 30), RX).code).toBe('ACTION_REFUSED_ANCHOR');
    expect(d.dispatch(play('b3', 0, 30, 'c9'), RX).code).toBe('ACTION_REFUSED_ANCHOR');
    expect(d.dispatch(play('b3', 90, 42), RX).code).toBe('ACTION_REFUSED_INPUT');
    expect(d.dispatch(play('b4', 0, 30), RX).code).toBe('ACTION_REFUSED_ACCESS');
    expect(log).toEqual([]);
  });

  it('never lets Rx start a video by itself: only on a step or a tap of the doctor\'s own', () => {
    const { d, log } = fake();
    expect(d.check(play('b3', 42, 90), AUTO)).toBe('ACTION_UNAVAILABLE');
    expect(d.dispatch(play('b3', 42, 90), AUTO)).toMatchObject({ result: 'refused', code: 'ACTION_UNAVAILABLE' });
    expect(log).toEqual([]);
    // Bringing the video into view is still Rx's to do.
    expect(d.dispatch(open('b3'), AUTO).result).toBe('done');
    expect(d.dispatch(play('b3', 42, 90), RX).result).toBe('done');
  });

  it('lets Rx move the screen by itself at most once in 1.5 s; a tap is never held back', () => {
    const { d, log, wait } = fake();
    expect(d.dispatch(open('b2'), AUTO).result).toBe('done');
    wait(1000);
    expect(d.dispatch(open('b3'), AUTO)).toMatchObject({ result: 'refused', code: 'ACTION_RATE_LIMITED' });
    expect(d.dispatch(open('b3'), RX).result).toBe('done');
    wait(500);
    expect(d.dispatch(open('b1'), AUTO).result).toBe('done');
    expect(log).toEqual(['scroll b2', 'scroll b3', 'scroll b1']);
  });

  it('lets Rx move the screen by itself at most 20 times in one teaching of a turn', () => {
    const { d, wait } = fake();
    for (let i = 0; i < 20; i++) {
      expect(d.dispatch(open(i % 2 ? 'b2' : 'b3'), AUTO).result).toBe('done');
      wait(1500);
    }
    expect(d.dispatch(open('b1'), AUTO).code).toBe('ACTION_RATE_LIMITED');
    expect(d.dispatch(open('b1'), { by: 'rx', turn: '8c1e8e5f-63b6-4e64-8a1d-1e2f1b4a7d22', auto: true }).result).toBe('done');
    // Drawing marks is not moving the screen.
    expect(d.dispatch(mark('b2', 1), AUTO).result).toBe('done');
    // A new walk through the same answer is a new teaching: counted from its start.
    d.teach(TURN);
    expect(d.dispatch(open('b1'), AUTO).result).toBe('done');
  });

  it('keeps the way to take a mark off however many actions follow it', () => {
    const { d, marks, labels, log, wait } = fake();
    const playing = d.dispatch(play('b3', 42, 90), RX);
    const lit = d.dispatch(label('b2', 'l1'), RX);
    const drawn = d.dispatch(mark('b2', 1), RX);
    const first = d.dispatch(open('b2'), DOCTOR);
    for (let i = 0; i < 300; i++) {
      d.dispatch(open(i % 2 ? 'b2' : 'b3'), RX);
      wait(10);
    }
    expect(d.events()).toHaveLength(200);
    // The oldest plain event has gone; the mark's has not, and neither has the mark.
    expect(d.events().some((e) => e.id === first.id)).toBe(false);
    expect(marks.size).toBe(1);
    expect(d.undo(drawn.id)).toMatchObject({ result: 'undone' });
    expect(marks.size).toBe(0);
    expect(d.undo(lit.id)).toMatchObject({ result: 'undone' });
    expect(labels.size).toBe(0);
    // Nor the way to stop a video Rx started.
    expect(d.undo(playing.id)).toMatchObject({ result: 'undone' });
    expect(log.at(-1)).toBe('stop b3');
  });

  it('puts a question of the note in front of the doctor, for a tap and for Rx alike, and closes it on undo', () => {
    const { d, checks } = fake();
    const check = (questionId: string, block = 'b1'): Action => ({ name: 'check.run', input: { questionId, anchor: { block } } });
    const e = d.dispatch(check('q1'), RX);
    expect(e).toMatchObject({ action: 'check.run', result: 'done', anchor: { block: 'b1' } });
    expect([...checks.values()]).toEqual([{ id: e.id, questionId: 'q1', turn: RX.turn }]);
    const own = d.dispatch(check('q1'), DOCTOR);
    expect(own.result).toBe('done');
    expect(checks.get(own.id)).toEqual({ id: own.id, questionId: 'q1', turn: null });
    expect(d.undo(e.id)?.result).toBe('undone');
    expect(checks.has(e.id)).toBe(false);
    expect(checks.size).toBe(1);
  });

  it('refuses a check on a question the note does not have, or one that sits past the limit', () => {
    const { d, checks } = fake();
    expect(d.dispatch({ name: 'check.run', input: { questionId: 'q9', anchor: { block: 'b1' } } }, RX)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_ANCHOR' });
    expect(d.dispatch({ name: 'check.run', input: { questionId: 'q1', anchor: { block: 'b4' } } }, RX)).toMatchObject({ result: 'refused', code: 'ACTION_REFUSED_ACCESS' });
    expect(checks.size).toBe(0);
  });
});
