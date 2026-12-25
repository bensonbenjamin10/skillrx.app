import type { FilmLayer } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { boxOf, pivotOf } from './box';
import { groupsOf, poseAt, stillTrack, trackOf } from './track';

const layer = (l: Partial<FilmLayer>): FilmLayer => ({ id: 'a', shapes: [{ kind: 'rect', x: 100, y: 50, w: 40, h: 20, fill: 'teal' }], ...l });

describe('a layer in a film', () => {
  it('waits unseen, springs in, and stands as drawn', () => {
    const l = layer({ enter: 'pop', after: 1 });
    expect(poseAt(l, 0.5).show).toBe(0);
    expect(poseAt(l, 1.3).sx).toBeGreaterThan(1);
    expect(poseAt(l, 3)).toEqual({ x: 0, y: 0, sx: 1, sy: 1, turn: 0, show: 1 });
  });
  it('changes later: moved, turned, grown', () => {
    const l = layer({ then: { after: 1, secs: 1, dx: 30, turn: 90, grow: 2, show: 0.5 } });
    expect(poseAt(l, 1)).toMatchObject({ x: 0, turn: 0 });
    expect(poseAt(l, 2)).toMatchObject({ x: 30, turn: 90, sx: 2, sy: 2, show: 0.5 });
  });
  it('passes by unseen at both ends, and never sweeps back while it can be seen', () => {
    const t = trackOf(layer({ loop: 'stream', after: 0.4, every: 1.3, far: 200 }), 6);
    expect(t.at[0]).toBe(0);
    expect(t.at.at(-1)).toBe(1);
    t.at.forEach((x, i) => {
      if (i) expect(x).toBeGreaterThan(t.at[i - 1]!);
      if (i && t.poses[i]!.x < t.poses[i - 1]!.x - 1) expect(Math.max(t.poses[i]!.show, t.poses[i - 1]!.show)).toBeLessThan(0.02);
    });
  });
  it('is short where nothing happens, and still when the doctor asked for less motion', () => {
    expect(trackOf(layer({ enter: 'fade' }), 6).at.length).toBeLessThan(16);
    const l = layer({ enter: 'up', after: 2, loop: 'spin', then: { after: 3, dy: -40 } });
    expect(stillTrack(l, 6).poses[0]).toEqual({ x: 0, y: -40, sx: 1, sy: 1, turn: 0, show: 1 });
  });
  it('turns about its middle, stretches from its left and is raised from its foot', () => {
    expect(pivotOf(layer({}))).toEqual({ x: 120, y: 60 });
    expect(pivotOf(layer({ enter: 'stretch' })).x).toBe(100);
    expect(pivotOf(layer({ enter: 'raise' })).y).toBe(70);
    expect(boxOf({ shapes: [{ kind: 'path', d: 'M10 10h30v-20l5 5z', fill: 'teal' }] })).toEqual({ x0: 10, y0: -10, x1: 45, y1: 10 });
  });
  it('holds still layers that stand together as one drawing', () => {
    const ids = (g: FilmLayer[][]) => g.map((x) => x.map((l) => l.id).join('+'));
    expect(ids(groupsOf([layer({ id: 'a' }), layer({ id: 'b' }), layer({ id: 'c', loop: 'beat' }), layer({ id: 'd' })]))).toEqual(['a+b', 'c', 'd']);
  });
});
