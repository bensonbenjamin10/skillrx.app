import type { Highlight, KeepHighlightsResponse, RxMark } from '@skillrx/contracts';
import { KeepHighlightsBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { afterRoom, allKept, batchOf, faultOf, lineOf, marksToKeep, namesOf, replyOf, sentLabel, shownState, spokenLine, stateOf, toastOf, type KeepState } from './keep';
import { shown, type MediaStep } from './showMe';

const TURN = '6f1c1b9e-58f0-4f43-9f0b-0f0f6f1c1b9e';
const BATCH = '0b7a6b00-58f0-4f43-9f0b-0f0f6f1c1b9e';
const mark = (n: number, over: Partial<RxMark> = {}): RxMark => ({ n, block: `b-${n}`, part: null, cell: null, range: [0, 5], label: `Line ${n}`, ...over });
const LABEL: MediaStep = { kind: 'label', block: 'b-xray', label: 'l2', n: 2, text: 'Label 2, Horizontal fissure' };
const show = (ns: number[], media: MediaStep | null = null) => shown(TURN, ns.map((n) => mark(n)), false, media);
const hl = (n: number): Highlight => ({ id: `00000000-0000-4000-8000-00000000000${n}`, anchor: { block: `b-${n}`, range: [0, 5] }, origin: 'rx', askId: TURN, label: `Line ${n}`, version: 3, fits: true, at: '2026-12-13T10:00:00.000Z' });
const res = (kept: Array<[number, boolean]>, dropped: Array<[number, 'place' | 'limit' | 'noteChanged']> = []): KeepHighlightsResponse => ({
  kept: kept.map(([n, already]) => ({ n, highlight: hl(n), already })),
  dropped: dropped.map(([n, reason]) => ({ n, reason })),
});
const sent = (ns: number[]) => marksToKeep(show(ns));
/** The row a reply leaves, for the marks sent. */
const row = (ns: number[], r: KeepHighlightsResponse) => lineOf(stateOf(replyOf(ns.map((n) => ({ n, anchor: { block: `b-${n}` } })), r), null));

describe('Keep them: what is sent', () => {
  it('sends Rx’s marks in the order of their numbers, each with its place and Rx’s line, as the server’s contract takes them', () => {
    const b = batchOf(BATCH, 'fever-of-unknown-origin', 3, shown(TURN, [mark(3), mark(1, { part: 'r2', cell: 1 }), mark(2, { range: null })], false));
    expect(b.body.marks).toEqual([
      { n: 1, anchor: { block: 'b-1', part: 'r2', cell: 1, range: [0, 5] }, label: 'Line 1' },
      { n: 2, anchor: { block: 'b-2' }, label: 'Line 2' },
      { n: 3, anchor: { block: 'b-3', range: [0, 5] }, label: 'Line 3' },
    ]);
    expect(b.body).toMatchObject({ topic: 'fever-of-unknown-origin', version: 3, origin: { by: 'rx', turn: TURN } });
    expect(KeepHighlightsBody.safeParse(b.body).success).toBe(true);
  });

  it('a label Rx lit on a picture is kept too, numbered after the marks; a mark with no line sends none', () => {
    expect(marksToKeep(show([1, 2], LABEL))[2]).toEqual({ n: 3, anchor: { block: 'b-xray', part: 'l2' }, label: 'Label 2, Horizontal fissure' });
    expect(marksToKeep(show([], LABEL))).toEqual([{ n: 1, anchor: { block: 'b-xray', part: 'l2' }, label: 'Label 2, Horizontal fissure' }]);
    expect(marksToKeep(shown(TURN, [mark(1, { label: '  ' })], false))[0]).toEqual({ n: 1, anchor: { block: 'b-1', range: [0, 5] } });
    expect(KeepHighlightsBody.safeParse(batchOf(BATCH, 'a-note', 1, show([1, 2], LABEL)).body).success).toBe(true);
  });
});

describe('Keep them: what an answer means (board KeepStatesAnswers)', () => {
  it('every mark kept: the toast counts them, with Undo, and the row says they stay', () => {
    const r = replyOf(sent([1, 2, 3]), res([[1, false], [2, false], [3, false]]));
    expect(toastOf(r)).toEqual({ text: '3 marks kept.', undo: true });
    expect(r).toMatchObject({ kind: 'kept', added: [hl(1).id, hl(2).id, hl(3).id], left: [] });
    expect(lineOf(stateOf(r, null))).toEqual({ at: 'kept', lead: null, text: 'Kept marks stay when you finish.', amber: false, link: null, done: true });
    expect(toastOf(replyOf(sent([1]), res([[1, false]])))!.text).toBe('1 mark kept.');
  });

  it('some kept, one not: the toast counts "of", the row names the mark that stays Rx’s own', () => {
    const r = replyOf(sent([1, 2, 3]), res([[1, false], [2, false]], [[3, 'place']]));
    expect(toastOf(r)).toEqual({ text: '2 of 3 marks kept.', undo: true });
    expect(lineOf(stateOf(r, null))).toEqual({ at: 'kept', lead: 'Not kept:', text: 'mark 3. It goes when you finish.', amber: true, link: null, done: false });
    expect(row([1, 2, 3, 5], res([[1, false]], [[2, 'place'], [3, 'limit'], [5, 'place']])).text).toBe('marks 2, 3 and 5. They go when you finish.');
  });

  it('the note is full: some kept names the rest, none kept says so with no toast; the link is My marks, where room is made', () => {
    const some = replyOf(sent([1, 2, 3]), res([[1, false]], [[2, 'limit'], [3, 'limit']]));
    expect(toastOf(some)!.text).toBe('1 of 3 marks kept.');
    expect(spokenLine(lineOf(stateOf(some, null)))).toBe('Not kept: marks 2 and 3. This note is full.');
    expect(lineOf(stateOf(some, null)).link).toBe('marks');
    const none = replyOf(sent([1, 2]), res([], [[1, 'limit'], [2, 'limit']]));
    expect(toastOf(none)).toBeNull();
    expect(lineOf(stateOf(none, null))).toEqual({ at: 'failed', lead: 'Not kept.', text: 'This note is full.', amber: true, link: 'marks', done: false });
  });

  it('a mark removed in My marks makes room: a row that said the note is full offers "Keep them" again, and no other row changes', () => {
    const full = stateOf(replyOf(sent([1, 2, 3]), res([[1, false]], [[2, 'limit'], [3, 'limit']])), null);
    expect(afterRoom(full)).toEqual({ at: 'offer' });
    expect(afterRoom({ at: 'failed', fault: 'full', again: false })).toEqual({ at: 'offer' });
    const others: KeepState[] = [{ at: 'offer' }, { at: 'keeping' }, { at: 'had' }, { at: 'notUndone' }, { at: 'kept', left: [], label: null, full: false }, { at: 'kept', left: [3], label: null, full: false }, { at: 'failed', fault: 'changed', again: false }];
    for (const s of others) expect(afterRoom(s)).toBe(s);
  });

  it('the note was updated, or the server keeps none of these places: nothing to try again', () => {
    expect(spokenLine(row([1, 2], res([], [[1, 'noteChanged'], [2, 'noteChanged']])))).toBe('Not kept. This note was updated.');
    expect(spokenLine(row([1, 2], res([], [[1, 'place'], [2, 'place']])))).toBe('Not kept. These marks can’t be saved.');
    // Mixed reasons with nothing kept are not "full": room would not have kept them all.
    expect(row([1, 2], res([], [[1, 'place'], [2, 'limit']])).text).toBe('These marks can’t be saved.');
  });

  it('every mark was already the doctor’s: no toast, a grey line; some new counts them all and Undo takes back the new', () => {
    const had = replyOf(sent([1, 2]), res([[1, true], [2, true]]));
    expect(had.kind).toBe('had');
    expect(toastOf(had)).toBeNull();
    expect(lineOf(stateOf(had, null))).toMatchObject({ text: 'These are already your highlights.', amber: false, link: null, done: false });
    const mixed = replyOf(sent([1, 2, 3]), res([[1, true], [2, false], [3, false]]));
    expect(toastOf(mixed)).toEqual({ text: '3 marks kept.', undo: true });
    expect(mixed).toMatchObject({ added: [hl(2).id, hl(3).id] });
    // Nothing new, and one left out: the toast still counts, with nothing to undo.
    expect(toastOf(replyOf(sent([1, 2]), res([[1, true]], [[2, 'place']])))).toEqual({ text: '1 of 2 marks kept.', undo: false });
  });

  it('a mark in neither list was not kept; both lists empty is a call that was undone, not an error', () => {
    const r = replyOf(sent([1, 2, 3]), res([[1, false]], [[2, 'limit']]));
    expect(r).toMatchObject({ kind: 'kept', left: [2, 3], full: false });
    expect(replyOf(sent([1, 2]), res([]))).toEqual({ kind: 'undone' });
    expect(lineOf(stateOf({ kind: 'undone' }, null))).toMatchObject({ text: 'Marks go when you finish.', link: 'keep' });
    // A reply about a number that was never sent keeps nothing.
    expect(replyOf(sent([1]), res([[7, false]], [[1, 'place']]))).toEqual({ kind: 'none', fault: 'refused' });
  });

  it('the lit label, left out, is named by its number on the picture; "the label" when the picture no longer has it', () => {
    const s = show([1, 2], LABEL);
    expect(sentLabel(s)).toEqual({ n: 3, name: 'label 2' });
    const r = replyOf(marksToKeep(s), res([[1, false]], [[2, 'place'], [3, 'place']]));
    expect(stateOf(r, sentLabel(s))).toEqual({ at: 'kept', left: [2], label: 'label 2', full: false });
    expect(lineOf(stateOf(r, sentLabel(s))).text).toBe('mark 2 and label 2. They go when you finish.');
    const only = replyOf(marksToKeep(s), res([[1, false], [2, false]], [[3, 'place']]));
    expect(lineOf(stateOf(only, sentLabel(s)))).toMatchObject({ lead: 'Not kept:', text: 'label 2. It goes when you finish.' });
    expect(sentLabel(show([1], { ...LABEL, n: null }))).toEqual({ n: 2, name: 'the label' });
    expect(sentLabel(show([1, 2]))).toBeNull();
    expect(namesOf([], 'the label')).toBe('the label');
  });

  it('a show whose marks are all kept already says so and offers nothing; one mark missing and it offers again', () => {
    const s = show([1, 2], LABEL);
    const anchors = marksToKeep(s).map((m) => m.anchor);
    expect(allKept(s, anchors)).toBe(true);
    expect(allKept(s, anchors.slice(1))).toBe(false);
    expect(allKept(s, [...anchors.slice(0, 2), { block: 'b-xray', part: 'l1' }])).toBe(false);
    // A range a character off is another place.
    expect(allKept(show([3]), [{ block: 'b-3', range: [0, 6] }])).toBe(false);
    expect(allKept(shown(TURN, [], false), [])).toBe(false);
    expect(lineOf(shownState({ at: 'offer' }, true))).toMatchObject({ text: 'Kept marks stay when you finish.', link: null, done: true });
    expect(shownState({ at: 'offer' }, false)).toEqual({ at: 'offer' });
    // "Already your highlights" stops being true when an Undo takes them back.
    expect(shownState({ at: 'had' }, false)).toEqual({ at: 'offer' });
    expect(shownState({ at: 'had' }, true)).toEqual({ at: 'had' });
    // A call in flight, a failure and "not undone" are never hidden.
    for (const st of [{ at: 'keeping' }, { at: 'failed', fault: 'fault', again: true }, { at: 'notUndone' }] as KeepState[]) expect(shownState(st, true)).toEqual(st);
  });
});

describe('Keep them: what a failure means (board KeepStatesFaults)', () => {
  const line = (s: KeepState) => spokenLine(lineOf(s));
  it('no answer (offline, a timeout, a server fault, too many changes a minute): Try again sends the same call', () => {
    expect(faultOf({ code: 'NETWORK', status: 0 }, false)).toEqual({ fault: 'offline', again: true });
    expect(faultOf({ code: 'NETWORK', status: 0 }, true)).toEqual({ fault: 'fault', again: true });
    expect(faultOf({ code: 'TIMEOUT', status: 0 }, true)).toEqual({ fault: 'fault', again: true });
    expect(faultOf({ code: 'RATE_LIMITED', status: 429 }, true)).toEqual({ fault: 'fault', again: true });
    expect(faultOf({ code: 'BAD_RESPONSE', status: 502 }, true)).toEqual({ fault: 'fault', again: true });
    expect(lineOf({ at: 'failed', fault: 'offline', again: true })).toEqual({ at: 'failed', lead: 'Not kept.', text: 'You’re offline.', amber: true, link: 'again', done: false });
    expect(line({ at: 'failed', fault: 'fault', again: true })).toBe('Not kept. Something went wrong.');
  });

  it('a refusal spends the call: the note was taken down, or these marks are refused', () => {
    expect(faultOf({ code: 'NOT_FOUND', status: 404 }, true)).toEqual({ fault: 'gone', again: false });
    expect(faultOf({ code: 'CONFLICT', status: 409 }, true)).toEqual({ fault: 'refused', again: false });
    expect(faultOf({ code: 'VALIDATION_FAILED', status: 400 }, true)).toEqual({ fault: 'refused', again: false });
    expect(lineOf({ at: 'failed', fault: 'gone', again: false })).toMatchObject({ text: 'This note was taken down.', link: null });
    expect(line({ at: 'failed', fault: 'refused', again: false })).toBe('Not kept. These marks can’t be saved.');
  });

  it('waiting says so with no link; an Undo that did not go through says the marks are still kept, with Undo', () => {
    expect(lineOf({ at: 'keeping' })).toEqual({ at: 'keeping', lead: null, text: 'Keeping your marks…', amber: false, link: null, done: false });
    expect(lineOf({ at: 'notUndone' })).toEqual({ at: 'notUndone', lead: 'Not undone.', text: 'The marks are still kept.', amber: true, link: 'undo', done: false });
  });

  it('no line is colour alone: every amber line starts "Not kept" or "Not undone"', () => {
    const states: KeepState[] = [
      { at: 'kept', left: [3], label: null, full: false },
      { at: 'kept', left: [2, 3], label: null, full: true },
      { at: 'failed', fault: 'full', again: false },
      { at: 'failed', fault: 'offline', again: true },
      { at: 'notUndone' },
    ];
    for (const s of states) expect(line(s)).toMatch(/^Not (kept|undone)[.:] /);
  });
});
