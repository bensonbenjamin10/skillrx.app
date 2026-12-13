import type { Block, Highlight, KeepHighlightsResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { covering, failureOf, highlightBody, notSaved, outcomeOf, pendingHighlight, stillThere, HIGHLIGHT_COPY } from './highlighter';

const anchor = { block: 'p3', range: [4, 19] as [number, number] };
const body = highlightBody('fever-of-unknown-origin', 3, anchor);
const h = { id: '0b0e3f0c-3d5e-4a51-9a53-1c5a4a3b2c1d', anchor, origin: 'doctor', askId: null, label: null, version: 3, fits: true, at: '2026-12-13T10:00:00.000Z' } as Highlight;
const res = (over: Partial<KeepHighlightsResponse>): KeepHighlightsResponse => ({ kept: [], dropped: [], ...over }) as KeepHighlightsResponse;

describe('Highlight in the selection pill', () => {
  it('sends the selected place as the doctor’s own, one mark', () => {
    expect(body).toEqual({ topic: 'fever-of-unknown-origin', version: 3, origin: { by: 'doctor' }, marks: [{ n: 1, anchor }] });
  });
  it('draws the words at once as a highlight of the doctor’s own that fits', () => {
    expect(pendingHighlight('p-1', anchor, 3, '2026-12-14T00:00:00.000Z')).toMatchObject({ id: 'p-1', anchor, origin: 'doctor', fits: true, version: 3 });
  });
  it('reads the answer: made, the doctor’s already, refused for good, or waiting for another try', () => {
    expect(outcomeOf(body.marks, res({ kept: [{ n: 1, highlight: h, already: false }] }))).toEqual({ kind: 'made', highlight: h });
    expect(outcomeOf(body.marks, res({ kept: [{ n: 1, highlight: h, already: true }] }))).toEqual({ kind: 'had', highlight: h });
    // The yellow goes: the note is full, or it has no such place.
    expect(outcomeOf(body.marks, res({ dropped: [{ n: 1, reason: 'limit' }] }))).toEqual({ kind: 'refused', fault: 'full' });
    expect(outcomeOf(body.marks, res({ dropped: [{ n: 1, reason: 'place' }] }))).toEqual({ kind: 'refused', fault: 'refused' });
    // The yellow waits: the note was updated (Reload makes a new call).
    expect(outcomeOf(body.marks, res({ dropped: [{ n: 1, reason: 'noteChanged' }] }))).toEqual({ kind: 'waits', fault: 'changed', same: false });
    // Neither list has it: the call was undone before it answered. A new call may go through.
    expect(outcomeOf(body.marks, res({}))).toEqual({ kind: 'waits', fault: 'fault', same: false });
  });
  it('reads a failure: with no verdict the same call waits to be sent again; a refusal ends it', () => {
    expect(failureOf({ code: 'NETWORK', status: 0 }, false)).toEqual({ kind: 'waits', fault: 'offline', same: true });
    expect(failureOf({ code: 'NETWORK', status: 0 }, true)).toEqual({ kind: 'waits', fault: 'fault', same: true });
    expect(failureOf({ code: 'TIMEOUT', status: 0 }, true)).toEqual({ kind: 'waits', fault: 'fault', same: true });
    expect(failureOf({ code: 'INTERNAL', status: 500 }, true)).toEqual({ kind: 'waits', fault: 'fault', same: true });
    expect(failureOf({ code: 'RATE_LIMITED', status: 429 }, true)).toEqual({ kind: 'waits', fault: 'fault', same: true });
    expect(failureOf({ code: 'NOT_FOUND', status: 404 }, true)).toEqual({ kind: 'refused', fault: 'gone' });
    expect(failureOf({ code: 'CONFLICT', status: 409 }, true)).toEqual({ kind: 'refused', fault: 'refused' });
    expect(failureOf({ code: 'VALIDATION_FAILED', status: 400 }, true)).toEqual({ kind: 'refused', fault: 'refused' });
  });
  it('says what was not saved, with the way out where there is one', () => {
    expect(notSaved('changed')).toEqual({ lead: 'Not saved.', text: 'This note was updated.', way: 'reload' });
    expect(notSaved('full')).toEqual({ lead: 'Not saved.', text: 'This note is full.', way: 'marks' });
    expect(notSaved('offline')).toEqual({ lead: 'Not saved.', text: 'You’re offline.', way: 'again' });
    expect(notSaved('fault')).toEqual({ lead: 'Not saved.', text: 'Something went wrong.', way: 'again' });
    expect(notSaved('refused')).toEqual({ lead: 'Not saved.', text: 'This can’t be saved.', way: null });
    expect(notSaved('gone')).toEqual({ lead: 'Not saved.', text: 'This note was taken down.', way: null });
    // The reader says "highlight" in every line; "The mark is still here." is My marks' own.
    expect(HIGHLIGHT_COPY.notRemoved(true)).toEqual({ lead: 'Not removed.', text: 'The highlight is still there.' });
    expect(HIGHLIGHT_COPY.notRemoved(false)).toEqual({ lead: 'Not removed.', text: 'You’re offline.' });
    expect(HIGHLIGHT_COPY.notUndone).toEqual({ lead: 'Not undone.', text: 'The highlight is still there.' });
  });
});

describe('a selection inside a highlight the doctor has', () => {
  const on = (a: Highlight['anchor'], over: Partial<Highlight> = {}): Highlight => ({ ...h, id: `h-${JSON.stringify(a)}`, anchor: a, ...over });
  it('is that highlight when its words hold the selected ones', () => {
    const wide = on({ block: 'p3', range: [0, 40] });
    expect(covering({ block: 'p3', range: [4, 19] }, [wide])).toBe(wide);
    expect(covering({ block: 'p3', range: [0, 40] }, [wide])).toBe(wide);
    // A highlight on the whole part holds any words of it, and the whole part again.
    const whole = on({ block: 'p3' });
    expect(covering({ block: 'p3', range: [4, 19] }, [whole])).toBe(whole);
    expect(covering({ block: 'p3' }, [whole])).toBe(whole);
  });
  it('is none when the selection only overlaps, is wider, or is in another place', () => {
    const mine = on({ block: 'p3', range: [10, 30] });
    expect(covering({ block: 'p3', range: [4, 19] }, [mine])).toBeNull();
    expect(covering({ block: 'p3', range: [10, 31] }, [mine])).toBeNull();
    expect(covering({ block: 'p3' }, [mine])).toBeNull();
    expect(covering({ block: 'p4', range: [12, 20] }, [mine])).toBeNull();
    // A cell is its own place: a highlight on the row is not one on the words of its cell.
    expect(covering({ block: 't1', part: 'r1', cell: 0, range: [0, 4] }, [on({ block: 't1', part: 'r1' })])).toBeNull();
    expect(covering({ block: 't1', part: 'r1', cell: 0, range: [0, 4] }, [on({ block: 't1', part: 'r1', cell: 1 })])).toBeNull();
  });
  it('is none for a highlight the note no longer draws', () => {
    expect(covering({ block: 'p3', range: [4, 19] }, [on({ block: 'p3' }, { fits: false })])).toBeNull();
  });
});

describe('after Reload, the words that were highlighted', () => {
  const blocks = [
    { id: 'p3', type: 'text', content: [{ text: 'The ' }, { text: 'four causes', bold: true }, { text: ' of classic FUO. ' }] },
    { id: 't1', type: 'table', columns: ['Cause'], rows: [{ id: 'r1', cells: [[{ text: 'Infection' }]] }] },
  ] as unknown as Block[];
  it('are saved on the new note when it still has them where they were', () => {
    expect(stillThere(blocks, { anchor: { block: 'p3', range: [4, 15] }, quote: 'four causes' })).toBe(true);
    expect(stillThere(blocks, { anchor: { block: 'p3' }, quote: 'The four causes of classic FUO.' })).toBe(true);
    expect(stillThere(blocks, { anchor: { block: 't1', part: 'r1', cell: 0 }, quote: 'Infection' })).toBe(true);
  });
  it('are not when the words moved, changed, or their place is gone', () => {
    expect(stillThere(blocks, { anchor: { block: 'p3', range: [5, 16] }, quote: 'four causes' })).toBe(false);
    expect(stillThere(blocks, { anchor: { block: 'p3', range: [4, 99] }, quote: 'four causes' })).toBe(false);
    expect(stillThere(blocks, { anchor: { block: 'p3' }, quote: 'The three causes of classic FUO.' })).toBe(false);
    expect(stillThere(blocks, { anchor: { block: 'p9', range: [4, 15] }, quote: 'four causes' })).toBe(false);
    expect(stillThere(blocks, { anchor: { block: 't1', part: 'r2', cell: 0 }, quote: 'Infection' })).toBe(false);
  });
});
