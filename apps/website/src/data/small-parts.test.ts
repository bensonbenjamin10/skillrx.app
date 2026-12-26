import { describe, expect, it } from 'vitest';
import { cutAt, findNotes } from './find-notes';
import { markedParts, toggleRange } from './marks';
import { gridFor } from './pages-grid';
import { pathOf, touches } from './pen-strokes';

const note = (slug: string, title: string, names: string[] = []) => ({ slug, title, names, minutes: 12 });
const ALL = {
  subjects: [
    { id: 'obstetrics', name: 'Obstetrics', count: 2, parts: [{ title: 'Labour', notes: [note('pph', 'Postpartum haemorrhage', ['PPH']), note('eclampsia', 'Eclampsia', ['MgSO4'])] }] },
    { id: 'general-medicine', name: 'Medicine', count: 1, parts: [{ title: null, notes: [note('fuo', 'Fever of unknown origin', ['FUO', 'PUO'])] }] },
  ],
};

describe('finding a note', () => {
  it('finds it by the names doctors use, every word asked for, in any subject or one', () => {
    const slugs = (q: string, s: string | null = null) => findNotes(ALL, q, s).flatMap((p) => p.notes.map((n) => n.slug));
    expect(slugs('')).toEqual(['pph', 'eclampsia', 'fuo']);
    expect(slugs('pph')).toEqual(['pph']);
    expect(slugs(' origin  puo ')).toEqual(['fuo']);
    expect(slugs('fever', 'obstetrics')).toEqual([]);
    expect(findNotes(ALL, 'fuo', null)[0]).toMatchObject({ subject: 'Medicine', title: 'Medicine' });
  });
  it('cuts the title at what was typed', () => {
    expect(cutAt('Fever of unknown origin', 'UNKNOWN ')).toEqual(['Fever of ', 'unknown', ' origin']);
    expect(cutAt('Crohn’s disease', "crohn's")).toEqual(['', 'Crohn’s', ' disease']);
    expect(cutAt('Eclampsia', 'MgSO4')).toEqual(['Eclampsia', '', '']);
  });
});

describe('marking a passage', () => {
  it('joins marks that touch, and takes away one that is there already', () => {
    expect(toggleRange([[0, 5]], [4, 9])).toEqual([[0, 9]]);
    expect(toggleRange([[0, 3]], [6, 9])).toEqual([[0, 3], [6, 9]]);
    expect(toggleRange([[0, 9]], [3, 5])).toEqual([[0, 3], [5, 9]]);
    expect(toggleRange([[2, 6]], [2, 6])).toEqual([]);
  });
  it('cuts a line at its marks and its bold words, losing no letter', () => {
    const parts = markedParts('Malaria: fever again', [[3, 12]], 7);
    expect(parts.map((p) => p.text).join('')).toBe('Malaria: fever again');
    expect(parts.map((p) => [p.bold, p.marked])).toEqual([[true, false], [true, true], [false, true], [false, false]]);
  });
});

describe('the planner\'s pages', () => {
  it.each([[5, 330], [420, 330], [900, 760], [1400, 760], [3000, 1000]])('%i pages at %i px stay a calm height, in whole rows', (total, width) => {
    const g = gridFor(total, width);
    expect(g.cols * Math.ceil(total / g.cols)).toBeGreaterThanOrEqual(total);
    expect(g.height).toBeLessThan(width < 520 ? 350 : 390);
    expect((g.cols - 1) * g.step + g.size).toBeLessThanOrEqual(width + 0.01);
  });
});

describe('the pen pad', () => {
  it('draws a tap as a dot and a stroke to its last point', () => {
    expect(pathOf([[4, 5]])).toBe('M4,5L4,5');
    expect(pathOf([[0, 0], [10, 0], [20, 10]])).toBe('M0,0Q10,0 15,5L20,10');
  });
  it('rubs out a stroke between two far points of it', () => {
    expect(touches([[0, 0], [200, 0]], [100, 8])).toBe(true);
    expect(touches([[0, 0], [200, 0]], [100, 30])).toBe(false);
  });
});
