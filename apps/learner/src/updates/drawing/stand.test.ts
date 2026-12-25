import { Scene, type Step } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { coverOf, longestStep, standOf } from './stand';

const scene = Scene.parse({ w: 320, h: 180, ground: 'tealTint', alt: 'Drawing: a drip', layers: [{ id: 'drip', show: 0.4, shapes: [{ kind: 'rect', x: 0, y: 0, w: 10, h: 10 }] }] });
const step = (at: Step['at'], title = 'One step'): Step => ({ title, line: 'A line', at });

describe('a drawing’s layers', () => {
  it('stand as drawn until a step names them, and each step starts from the drawing', () => {
    const layer = scene.layers[0]!;
    expect(standOf(layer, null)).toEqual({ dx: 0, dy: 0, show: 0.4, say: undefined });
    expect(standOf(layer, step([{ layer: 'drip', dy: 12, show: 1 }]))).toEqual({ dx: 0, dy: 12, show: 1, say: undefined });
    expect(standOf(layer, step([]))).toEqual({ dx: 0, dy: 0, show: 0.4, say: undefined });
  });
  it('fill the box, cut evenly', () => {
    expect(coverOf(scene, 320, 90)).toEqual({ scale: 1, left: 0, top: -45 });
    expect(coverOf(scene, 640, 360)).toEqual({ scale: 2, left: 0, top: 0 });
  });
  it('hold room for the longest words', () => {
    expect(longestStep([step([]), step([], 'A much longer title than the other')]).title).toBe('A much longer title than the other');
  });
});
