import type { Highlight } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { askOf, cardOf, deleteChange, deletedWords, lassoWords, NOTHING, pillFor } from './caught';

const hl = (id: string, style: Highlight['style']): Highlight => ({ id, anchor: { block: 'b-a', range: [0, 8] }, origin: 'doctor', askId: null, label: null, style, colour: 'red', version: 2, fits: true, at: '2026-12-15T10:00:00.000Z' });
const mark = (id: string, style: Highlight['style'] = 'circle') => ({ highlight: hl(id, style), quote: 'diagnose' });

describe('the lasso pill', () => {
  it('offers by what the loop caught (D-78)', () => {
    expect(pillFor({ ...NOTHING, strokes: ['s1'] })).toEqual({ kind: 'actions', actions: ['delete'] });
    expect(pillFor({ ...NOTHING, strokes: ['s1'], marks: [mark('m1')] })).toEqual({ kind: 'actions', actions: ['ask', 'delete'] });
    expect(pillFor({ ...NOTHING, marks: [mark('m1')] }, { card: true, text: true })).toEqual({ kind: 'actions', actions: ['ask', 'card', 'text', 'delete'] });
    const words = { anchor: { block: 'b-a' }, quote: 'x' };
    expect(pillFor({ ...NOTHING, words })).toEqual({ kind: 'selection', picked: words });
    expect(pillFor({ ...NOTHING, strokes: ['s1'], words })).toEqual({ kind: 'actions', actions: ['delete'] });
    expect(pillFor(NOTHING)).toEqual({ kind: 'none' });
  });

  it('gives way to the room it has (PenLassoStates)', () => {
    const all = ['ask', 'card', 'text', 'delete'] as const;
    expect([...lassoWords(all, 552, 1)]).toEqual([...all]);
    expect([...lassoWords(['ask', 'card', 'delete'], 360, 1)]).toEqual(['ask', 'card']);
    expect([...lassoWords(['ask', 'card', 'delete'], 320, 1)]).toEqual(['ask']);
    expect([...lassoWords(['ask', 'card', 'delete'], 390, 1.4)]).toEqual(['ask']);
    expect([...lassoWords(['delete'], 200, 2)]).toEqual(['delete']);
  });
});

describe('what the lasso does', () => {
  it('asks Rx about the first marked place, and a card names every one', () => {
    const c = { ...NOTHING, strokes: ['s1'], marks: [mark('m1'), mark('m2')] };
    expect(askOf(c)).toEqual({ anchor: { block: 'b-a', range: [0, 8] }, quote: 'diagnose' });
    expect(askOf(NOTHING)).toBeNull();
    expect(cardOf('fuo', 2, c).places.map((p) => p.highlight)).toEqual(['m1', 'm2']);
  });

  it('deletes in one change, and says what went', () => {
    const c = { ...NOTHING, strokes: ['s1', 's2', 's3'], marks: [mark('m1')] };
    expect(deleteChange('c1', 'fuo', 2, c)?.body).toEqual({ topic: 'fuo', version: 2, step: 1, erase: ['s1', 's2', 's3'], hide: ['m1'] });
    expect(deleteChange('c1', 'fuo', 2, NOTHING)).toBeNull();
    expect(deletedWords(c)).toBe('3 strokes and a ring deleted.');
    expect(deletedWords({ strokes: ['s1'], marks: [] })).toBe('1 stroke deleted.');
    expect(deletedWords({ strokes: [], marks: [mark('m1', 'highlight')] })).toBe('1 highlight deleted.');
    expect(deletedWords({ strokes: [], marks: [mark('m1', 'highlight'), mark('m2')] })).toBe('2 marks deleted.');
  });
});
