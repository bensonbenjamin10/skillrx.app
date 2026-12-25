import { ENTERS, FILM_ART_H, FILM_W, type FilmLayer, FilmScene, LOOPS, PAINTS, SCENE_SHAPES_MAX } from '@skillrx/contracts';
import { shapeOf as plainShape, type FlatShape } from './drawing';
import { NEUTRAL } from './stock';

/** A film scene as the model draws it: shapes in flat rows, and one row for how each layer moves. Checked into a `FilmScene` here. */
export interface FlatFilmShape extends FlatShape {
  fade: string | null;
  count: boolean | null;
}
export interface FlatMotion {
  layer: string;
  enter: string | null;
  after: number | null;
  loop: string | null;
  every: number | null;
  far: number | null;
  clip: { x: number; y: number; w: number; h: number; r: number } | null;
  then: { after: number; secs: number; dx: number; dy: number; turn: number; grow: number; show: number } | null;
}
export interface FlatFilmDrawing {
  shapes: FlatFilmShape[];
  motions: FlatMotion[];
}

export const FILM_DRAW_SYSTEM = [
  `You draw one scene of a short film for doctors, as shapes that move. The picture's box is ${FILM_W} wide and ${FILM_ART_H} high, 0,0 at the top left. Under it stand the`,
  'scene\'s title and line, already set: never draw them. Style: bold, vivid and modern, like the best explainer films. ONE strong subject, large, filling most of the box',
  '(180 to 320 units across), built of 3 to 8 clean shapes with rounded corners, with light and depth: a lighter fill running to a deeper one (fade), a darker plane on the side',
  'away from the light, one bright accent. Draw the real thing the scene is about (an organ, a vessel with cells, a drip, a syringe, a monitor trace, a scan, a dial, a pill,',
  'a cell, two groups of dots), so that a doctor knows it at a glance; never a face, never a logo, never a real photograph. The ground is a rich colour already there: ocean',
  '(teal), deep (navy), ember (orange to rose), dusk (violet), sunrise (amber to orange), azure (blue). Use paints that stand out on it: paper, sun, mint, sky, lilac on dark',
  'ones; paper, ink, navy, sun on warm ones. Do not colour the subject like its ground.',
  'Something always moves. Everything comes in within the first 2.5 seconds, one thing after another, and at least one thing goes on moving to the end. Move what moves in life:',
  'a drip drips, a heart beats, cells stream, a needle turns to its mark and stays, a level falls behind a clip, a bar is raised to its value. Two to five things that move are',
  'enough; what is still stays still.',
  'A scene whose idea is a flow is 2 to 4 rounded boxes, each a colour of its own with its words inside, joined by arrows: each box and the arrow to it come in one after another,',
  'about 0.6 seconds apart, down the box or from left to right, and something small goes on streaming along the arrows. The film has no voice: the picture must explain by itself.',
  'shapes: every shape has a layer name (one lowercase word, a number after a dash if needed); the shapes of one thing share a layer; at most 14 layers and 50 shapes, drawn in',
  'order, the first at the back. path: d with commands and numbers only, starting with M. rect: x, y, w, h, r. ellipse: x and y its centre, w and h its HALF width and HALF height.',
  'text: x the middle, y the baseline; size 18 to 30 for a label on the thing it names, 60 to 150 for one great number; at most 4 texts of 1 to 3 words, never over each other',
  'or over the edge; count true makes its number count up. fill, fade, stroke: names from the list; width is a line\'s thickness, 3 to 14. What a kind does not use is null.',
  `motions: one row for each layer that moves. enter: ${ENTERS.join(', ')} (stretch grows from its left, raise from its foot). after: seconds into the scene it comes in, 0 to 4.`,
  `loop: ${LOOPS.join(', ')}; drip, bubble and stream pass by again and again over far units, seen in the middle of the way; every is one round in seconds. then: one later`,
  'change, starting at after and taking secs: moved by dx, dy, turned by turn degrees, grown to grow (1 is as it was), shown at show (1 is fully). clip: a window the layer is',
  'seen through, for a level that falls or rises in a vessel or a bag; the window stays while the layer moves. Use null for what a layer does not do. Turning and growing are',
  'about the middle of the layer. Numbers on the picture are only those given to you. Never draw a curve, a',
  'survival plot or any graph whose points you were not given: two results stand as two bars or two great numbers. A beam, a glow or a badge stands beside or behind',
  'the subject, never over it. What a doctor would not know at a glance (a nerve, a node, a small organ) has its name beside it.',
].join(' ');

/** A scene that was liked, given as the example. */
export const FILM_DRAW_EXAMPLE = {
  about: 'Give fluid in a small bolus: a drip bag whose level falls, drops falling, "250 mL" counting up. Ground: ocean',
  shapes: [
    { layer: 'bag', kind: 'rect', x: 132, y: 44, w: 136, h: 186, r: 28, fill: 'paper' },
    { layer: 'fluid', kind: 'rect', x: 140, y: 84, w: 120, h: 200, r: 0, fill: 'sky', fade: 'aqua' },
    { layer: 'port', kind: 'rect', x: 186, y: 226, w: 28, h: 34, r: 9, fill: 'tealWash' },
    { layer: 'drop', kind: 'path', d: 'M200 264c7 10 10 15 10 20a10 10 0 0 1-20 0c0-5 3-10 10-20z', fill: 'sky' },
    { layer: 'amount', kind: 'rect', x: 262, y: 196, w: 122, h: 64, r: 22, fill: 'sun' },
    { layer: 'amount', kind: 'text', x: 323, y: 238, say: '250 mL', size: 27, fill: 'ink', count: true },
  ],
  motions: [
    { layer: 'bag', enter: 'down', after: 0 },
    { layer: 'fluid', enter: 'fade', after: 0.3, clip: { x: 140, y: 52, w: 120, h: 170, r: 22 }, then: { after: 1.4, secs: 4, dx: 0, dy: 56, turn: 0, grow: 1, show: 1 } },
    { layer: 'port', enter: 'down', after: 0 },
    { layer: 'drop', loop: 'drip', after: 0.8, every: 0.9, far: 56 },
    { layer: 'amount', enter: 'pop', after: 1.2 },
  ],
};

const paints = new Set<string>(PAINTS);
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const oneOf = <T extends string>(list: readonly T[], v: string | null): T | undefined => list.find((x) => x === v);

function shapeOf(s: FlatFilmShape): Record<string, unknown> {
  if (s.kind === 'text') return { kind: 'text', x: s.x, y: s.y, say: (s.say ?? '').trim(), size: within(s.size ?? 22, 16, 160), fill: s.fill && paints.has(s.fill) ? s.fill : 'paper', bold: true, ...(s.count && /\d/.test(s.say ?? '') ? { count: true } : {}) };
  return { ...plainShape(s), ...(s.fill && s.fade && paints.has(s.fill) && paints.has(s.fade) ? { fade: s.fade } : {}) };
}

/** What a layer does, held to what the format allows: a number a little out of range is not worth another drawing. */
function motionOf(m: FlatMotion | undefined): Partial<FilmLayer> {
  if (!m) return {};
  const enter = oneOf(ENTERS, m.enter);
  const loop = oneOf(LOOPS, m.loop);
  const t = m.then;
  const changes = t && (t.dx || t.dy || t.turn || t.grow !== 1 || t.show !== 1);
  return {
    ...(enter ? { enter } : {}),
    ...(m.after ? { after: within(m.after, 0, 4) } : {}),
    ...(loop ? { loop, ...(m.every ? { every: within(m.every, 0.4, 8) } : {}), ...(m.far ? { far: within(Math.abs(m.far), 10, 420) } : {}) } : {}),
    ...(m.clip ? { clip: { ...m.clip, r: within(m.clip.r, 0, 80) } } : {}),
    ...(changes ? { then: { after: within(t.after, 0, 5), secs: within(t.secs, 0.2, 6), dx: within(t.dx, -400, 400), dy: within(t.dy, -400, 400), turn: within(t.turn, -360, 360), grow: within(t.grow, 0.1, 4), show: within(t.show, 0, 1) } } : {}),
  };
}

const LETTER = 0.58;
const textBox = (s: FlatFilmShape) => {
  const size = within(s.size ?? 22, 16, 160);
  const half = ((s.say ?? '').length * size * LETTER) / 2;
  return { x0: (s.x ?? 0) - half, x1: (s.x ?? 0) + half, y0: (s.y ?? 0) - size * 0.74, y1: s.y ?? 0 };
};

/** What is wrong with a drawing, in words the model can act on. */
function faults(f: FlatFilmDrawing): string[] {
  const out: string[] = [];
  const names = new Set(f.shapes.map((s) => s.layer));
  f.shapes.forEach((s, i) => {
    const at = `shape ${i + 1} (${s.kind} in ${s.layer})`;
    if (s.kind !== 'text' && !paints.has(s.fill ?? '') && !paints.has(s.stroke ?? '')) out.push(`${at} has no colour from the list`);
    if (s.kind === 'rect' && ((s.x ?? 0) > FILM_W || (s.y ?? 0) > FILM_ART_H || (s.x ?? 0) + (s.w ?? 0) < 0 || (s.y ?? 0) + (s.h ?? 0) < 0)) out.push(`${at} is outside the picture`);
    if (s.kind !== 'text') return;
    const b = textBox(s);
    if (b.x0 < 6 || b.x1 > FILM_W - 6 || b.y0 < 22 || b.y1 > FILM_ART_H) out.push(`${at} "${s.say}" leaves the box: make it smaller or move it`);
    f.shapes.slice(0, i).forEach((o) => {
      if (o.kind !== 'text') return;
      const a = textBox(o);
      if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) out.push(`the words "${o.say}" and "${s.say}" stand over each other`);
    });
  });
  if (f.shapes.length < 3) out.push('too few shapes to show anything');
  if (f.shapes.length > SCENE_SHAPES_MAX) out.push('too many shapes');
  for (const m of f.motions) if (!names.has(m.layer)) out.push(`motions name "${m.layer}", which has no shapes`);
  if (new Set(f.motions.map((m) => m.layer)).size !== f.motions.length) out.push('a layer has one row in motions');
  if (!f.motions.some((m) => oneOf(LOOPS, m.loop) || (m.then && m.then.after + m.then.secs >= 3))) out.push('nothing goes on moving after everything has come in');
  return out;
}

/** The words of a scene, already cleaned. */
export type SceneWords = Pick<FilmScene, 'look' | 'title' | 'line' | 'say'>;

/** The model's shapes as a scene that has been checked, or what is wrong with it. */
export function filmSceneOf(words: SceneWords, f: FlatFilmDrawing): { ok: true; scene: FilmScene } | { ok: false; issues: string[] } {
  const issues = faults(f);
  const order = [...new Set(f.shapes.map((s) => s.layer))];
  const scene = FilmScene.safeParse({ ...words, layers: order.map((id) => ({ id, ...motionOf(f.motions.find((m) => m.layer === id)), shapes: f.shapes.filter((s) => s.layer === id).map(shapeOf) })) });
  if (!scene.success) issues.push(...scene.error.issues.slice(0, 12).map((x) => `${x.path.join('.')}: ${x.message}`));
  return issues.length || !scene.success ? { ok: false, issues } : { ok: true, scene: scene.data };
}

/** A scene whose picture could not be drawn keeps its words over a plain one of ours, so the film's story stays whole. */
export function stockScene(words: SceneWords): FilmScene {
  const [w, h] = [NEUTRAL.w, NEUTRAL.h];
  const card: FilmLayer = { id: 'card', enter: 'up', shapes: [{ kind: 'rect', x: (FILM_W - w) / 2, y: 76, w, h: h + 12, r: 26, fill: 'paper' }] };
  const moved: FilmLayer[] = NEUTRAL.layers.map((l, i) => ({
    id: l.id,
    enter: 'pop',
    after: 0.3 + i * 0.5,
    loop: 'float' as const,
    shapes: l.shapes.map((s) => {
      const [dx, dy] = [(FILM_W - w) / 2, 82];
      if (s.kind === 'rect') return { ...s, x: s.x + dx, y: s.y + dy };
      if (s.kind === 'ellipse') return { ...s, cx: s.cx + dx, cy: s.cy + dy };
      if (s.kind === 'path') return { ...s, d: movePath(s.d, dx, dy) };
      return { ...s, x: s.x + dx, y: s.y + dy };
    }),
  }));
  return { ...words, layers: [card, ...moved] };
}

/** Moves a path written with M, L, H and V alone, as ours are (`stock.ts`). */
const movePath = (d: string, dx: number, dy: number): string =>
  d.replace(/([MLHV])\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/g, (_, c: string, a: string, b?: string) => (c === 'H' ? `H${Number(a) + dx}` : c === 'V' ? `V${Number(a) + dy}` : `${c}${Number(a) + dx} ${Number(b) + dy}`));
