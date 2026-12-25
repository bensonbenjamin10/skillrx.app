import { UPDATE_KINDS, Scene } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { drawingOf, type FlatDrawing, type FlatShape } from './drawing';
import { STOCK_HEROES } from './stock';

const shape = (s: Partial<FlatShape>): FlatShape => ({ layer: 'bag', kind: 'rect', d: null, x: 60, y: 20, w: 40, h: 60, r: null, say: null, size: null, bold: null, fill: 'teal', stroke: null, width: null, ...s });
const flat = (d: Partial<FlatDrawing>): FlatDrawing => ({ alt: 'Drawing: a drip', ground: 'tealWash', hidden: [], shapes: [shape({}), shape({ layer: 'fluid' }), shape({ kind: 'text', layer: 'say', say: 'Fluid', x: 170, y: 100, size: 13 })], moves: [], ...d });
const steps = [{ title: 'Give', line: 'A small amount.' }, { title: 'Look', line: 'At the patient.' }];

describe('a drawing the model wrote', () => {
  it('becomes layers in the order drawn, with its steps', () => {
    const r = drawingOf(flat({ hidden: ['fluid'], moves: [{ step: 2, layer: 'fluid', dx: 0, dy: 12, show: 1 }] }), steps);
    expect(r).toMatchObject({ ok: true, scene: { w: 340, h: 190 }, steps: [{ title: 'Give', at: [] }, { title: 'Look', at: [{ layer: 'fluid', dy: 12, show: 1 }] }] });
    if (r.ok) expect(r.scene.layers.map((l) => [l.id, l.show])).toEqual([['bag', undefined], ['fluid', 0], ['say', undefined]]);
  });
  it('is refused with reasons: out of the box, no colour, markup, a layer that is not there, steps that change nothing', () => {
    const issues = (d: Partial<FlatDrawing>, s = steps.slice(0, 0)) => {
      const r = drawingOf(flat(d), s);
      return r.ok ? [] : r.issues.join(' ');
    };
    expect(issues({ shapes: [shape({ x: 900 }), shape({}), shape({})] })).toContain('leaves the 340 by 190 box');
    expect(issues({ shapes: [shape({ fill: '#ff0000' }), shape({}), shape({})] })).toContain('no colour');
    expect(issues({ shapes: [shape({ kind: 'path', d: 'M0 0"/><script>' }), shape({}), shape({})] })).toContain('path data');
    expect(issues({ moves: [{ step: 2, layer: 'moon', dx: 1, dy: 1, show: 1 }] }, steps)).toContain('no layer');
    expect(issues({}, steps)).toContain('does not change');
  });
  it('has a plain one of ours to fall back on for each kind', () => {
    for (const k of UPDATE_KINDS) expect(Scene.safeParse(STOCK_HEROES[k]).success, k).toBe(true);
  });
});
