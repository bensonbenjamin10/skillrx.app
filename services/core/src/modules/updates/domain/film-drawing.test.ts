import { FilmScene } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { FILM_DRAW_EXAMPLE, filmSceneOf, type FlatFilmDrawing, type FlatFilmShape, type FlatMotion, type SceneWords, stockScene } from './film-drawing';

const words: SceneWords = { look: 'ocean', title: 'Give a small bolus', line: 'Then look again.', say: 'Give a small bolus, and then look at the patient again.' };
const shape = (s: Partial<FlatFilmShape>): FlatFilmShape => ({ layer: 'bag', kind: 'rect', d: null, x: 60, y: 60, w: 200, h: 200, r: null, say: null, size: null, bold: null, fill: 'paper', stroke: null, width: null, fade: null, count: null, ...s });
const motion = (m: Partial<FlatMotion>): FlatMotion => ({ layer: 'bag', enter: null, after: null, loop: null, every: null, far: null, clip: null, then: null, ...m });
const example = (): FlatFilmDrawing => ({ shapes: FILM_DRAW_EXAMPLE.shapes.map((s) => shape({ x: null, y: null, w: null, h: null, fill: null, ...(s as Partial<FlatFilmShape>) })), motions: FILM_DRAW_EXAMPLE.motions.map((m) => motion(m)) });
const issues = (d: Partial<FlatFilmDrawing>) => {
  const r = filmSceneOf(words, { ...example(), ...d });
  return r.ok ? '' : r.issues.join('\n');
};

describe('a film scene the model drew', () => {
  it('takes the example the model is shown, as it is', () => {
    const r = filmSceneOf(words, example());
    expect(r.ok ? [] : r.issues).toEqual([]);
    if (r.ok) expect(r.scene.layers.map((l) => [l.id, l.enter ?? l.loop])).toEqual([['bag', 'down'], ['fluid', 'fade'], ['port', 'down'], ['drop', 'drip'], ['amount', 'pop']]);
  });
  it('says what is wrong: words off the edge or over each other, a layer that is not there, nothing that goes on moving', () => {
    const [a, b] = [shape({ layer: 'a', kind: 'text', x: 200, y: 100, say: '250 mL', size: 60 }), shape({ layer: 'b', kind: 'text', x: 210, y: 110, say: '30', size: 60 })];
    expect(issues({ shapes: [shape({}), a, b], motions: [motion({ loop: 'float' })] })).toContain('stand over each other');
    expect(issues({ shapes: [shape({}), shape({}), { ...a, x: 380 }] })).toContain('leaves the box');
    expect(issues({ motions: [motion({ layer: 'moon', loop: 'spin' })] })).toContain('has no shapes');
    expect(issues({ motions: [motion({ enter: 'pop' })] })).toContain('goes on moving');
    expect(issues({ shapes: [shape({ fill: '#f00' }), shape({}), shape({})] })).toContain('no colour');
  });
  it('holds a number a little out of range, and drops a word it does not know', () => {
    const r = filmSceneOf(words, { ...example(), motions: [motion({ enter: 'explode', loop: 'beat', every: 0.1, after: 9 })] });
    expect(r).toMatchObject({ ok: true, scene: { layers: [{ id: 'bag', loop: 'beat', every: 0.4, after: 4 }, {}, {}, {}, {}] } });
  });
  it('has a plain one of ours to fall back on', () => {
    expect(FilmScene.safeParse(stockScene(words)).error?.issues ?? []).toEqual([]);
  });
});
