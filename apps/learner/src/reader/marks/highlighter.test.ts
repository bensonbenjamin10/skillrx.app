import type { Highlight, KeepHighlightsResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { highlightBody, highlighted, notSaved } from './highlighter';

const anchor = { block: 'p3', range: [4, 19] as [number, number] };
const body = highlightBody('fever-of-unknown-origin', 3, anchor);
const h = { id: '0b0e3f0c-3d5e-4a51-9a53-1c5a4a3b2c1d', anchor, origin: 'doctor', askId: null, label: null, version: 3, fits: true, at: '2026-12-13T10:00:00.000Z' } as Highlight;
const res = (over: Partial<KeepHighlightsResponse>): KeepHighlightsResponse => ({ kept: [], dropped: [], ...over }) as KeepHighlightsResponse;

describe('Highlight in the selection pill', () => {
  it('sends the selected place as the doctor’s own, one mark', () => {
    expect(body).toEqual({ topic: 'fever-of-unknown-origin', version: 3, origin: { by: 'doctor' }, marks: [{ n: 1, anchor }] });
  });
  it('reads the answer: made, the doctor’s already, or not saved and why', () => {
    expect(highlighted(body.marks, res({ kept: [{ n: 1, highlight: h, already: false }] }))).toEqual({ kind: 'made', highlight: h });
    expect(highlighted(body.marks, res({ kept: [{ n: 1, highlight: h, already: true }] }))).toEqual({ kind: 'had', highlight: h });
    expect(highlighted(body.marks, res({ dropped: [{ n: 1, reason: 'limit' }] }))).toEqual({ kind: 'not', fault: 'full' });
    expect(highlighted(body.marks, res({ dropped: [{ n: 1, reason: 'noteChanged' }] }))).toEqual({ kind: 'not', fault: 'changed' });
    // Neither list has it: the call was undone before it answered.
    expect(highlighted(body.marks, res({}))).toEqual({ kind: 'not', fault: 'fault' });
  });
  it('says what was not saved, with the way out where there is one', () => {
    expect(notSaved('changed')).toEqual({ lead: 'Not saved.', text: 'This note was updated.', way: 'reload' });
    expect(notSaved('full')).toEqual({ lead: 'Not saved.', text: 'This note is full.', way: 'marks' });
    expect(notSaved('offline')).toEqual({ lead: 'Not saved.', text: 'You’re offline.', way: null });
    expect(notSaved('refused').text).toBe('This can’t be saved.');
    expect(notSaved('gone')).toEqual({ lead: 'Not saved.', text: 'This note was taken down.', way: null });
  });
});
