import type { FilmLayer } from '@skillrx/contracts';
import { ENTERS, LOOPS } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { poseAt as inApp } from '../../../learner/src/updates/film/track';
import { countAt, poseAt } from './pose';

const at = { shapes: [{ kind: 'rect', x: 0, y: 0, w: 10, h: 10, fill: 'ink' }] } as const;
const LAYERS = [
  ...ENTERS.map((enter) => ({ id: enter, ...at, enter, after: 0.4, show: 0.8 })),
  ...LOOPS.map((loop) => ({ id: loop, ...at, loop, after: 0.3 })),
  ...LOOPS.map((loop) => ({ id: `${loop}-then`, ...at, loop, enter: 'pop', every: 1.7, far: 90, then: { after: 2, secs: 1.1, dx: 30, dy: -10, turn: 40, grow: 1.5, show: 0.2 } })),
  { id: 'later', ...at, after: 3, then: { after: 1, show: 1 } },
] as unknown as FilmLayer[];

describe('a film on the site', () => {
  it('moves every layer exactly as the app does, playing and still', () => {
    for (const l of LAYERS) {
      for (let t = 0; t < 6; t += 0.07) expect(poseAt(l, t), `${l.id} at ${t}`).toEqual(inApp(l, t));
      expect(poseAt(l, 0, true)).toEqual(inApp(l, 8, true));
    }
  });
  it('counts a number up, keeping its commas, decimals and unit', () => {
    expect(countAt('1,200 mL', 1, 1)).toBe('0 mL');
    expect(countAt('2.5 mg', 0, 0.3)).toMatch(/^\d\.\d mg$/);
    expect(countAt('1,200 mL', 1, 9)).toBe('1,200 mL');
  });
});
