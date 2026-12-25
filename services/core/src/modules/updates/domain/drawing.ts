import { PAINTS, Scene, SCENE_SHAPES_MAX, Step, stepIssues } from '@skillrx/contracts';

/** A drawing as the model writes it: every shape one flat row, so its schema stays simple. Checked into a `Scene` here. */
export interface FlatShape { layer: string; kind: 'path' | 'rect' | 'ellipse' | 'text'; d: string | null; x: number | null; y: number | null; w: number | null; h: number | null; r: number | null; say: string | null; size: number | null; bold: boolean | null; fill: string | null; stroke: string | null; width: number | null }
export interface FlatDrawing { alt: string; ground: string; hidden: string[]; shapes: FlatShape[]; moves: Array<{ step: number; layer: string; dx: number; dy: number; show: number }> }

export const SCENE_W = 340;
export const SCENE_H = 190;

export const DRAW_SYSTEM = [
  'You draw small flat medical pictures for a doctors\' app, as shapes. The box is 340 wide and 190 high, 0,0 at the top left; keep everything inside',
  'it with 10 to spare. Style: bold, vivid and clean: one strong subject, large, filling most of the box, of a few simple shapes with rounded',
  'corners, a darker plane on the side away from the light, one bright accent, no tiny detail. Show the real thing the update is about (an organ, a drug, a drip, a scan, a chart), never a person\'s face and',
  'never a logo. Colours are names, used as they are named: teal, aqua and tealSoft lead, gold, sun or coral for the one thing to notice, skin and skinDeep for skin,',
  'tissue and tissuePale for organs, blood for blood, ink for thin lines, paper for white, grey for quiet parts, tealTint, blueTint, amberTint, or a deep navy, for the ground. Never draw a curve or graph whose points you were not given.',
  'Every shape has a layer name (one lowercase word) and shapes of one thing share a layer; at most 12 layers and 45 shapes, drawn in order, the first at the back.',
  'path: d with commands and numbers only, starting with M, coordinates inside the box. rect: x, y, w, h, r. ellipse: x and y are its centre, w and h its half width and half height.',
  'text: x, y is the middle of its baseline, size 13 to 16, at most 3 texts of 1 to 3 words, on empty ground, never crossing a shape or each other.',
  'width is a line\'s thickness, 2 to 8. Leave what a kind does not use null. For a moving picture you are given numbered steps: for each step after the first',
  'say which layers move from where they were drawn (dx, dy) and how strongly they show (show, 0 to 1), so that the picture itself shows what that step',
  'says. A layer not named at a step stands as drawn. `hidden`: layers not seen until a step shows them. alt: one sentence starting "Drawing:".',
].join(' ');

/** A drawing that was liked, given as the example. */
export const DRAW_EXAMPLE = {
  about: 'A drip gives small amounts of fluid; look at the patient after each',
  shapes: [
    { layer: 'arm', kind: 'path', d: 'M20 172 C70 150 120 146 176 150 L236 154 C262 152 284 158 300 170 L300 184 L20 184 Z', fill: 'skin' },
    { layer: 'bag', kind: 'rect', x: 62, y: 18, w: 46, h: 66, r: 10, fill: 'paper', stroke: 'teal', width: 3 },
    { layer: 'fluid', kind: 'rect', x: 65, y: 44, w: 40, h: 37, r: 7, fill: 'tealSoft' },
    { layer: 'line', kind: 'path', d: 'M85 84 V112 C85 132 120 124 136 148', stroke: 'teal', width: 4 },
    { layer: 'nail', kind: 'ellipse', x: 288, y: 164, w: 10, h: 6, fill: 'bloodSoft' },
  ],
};

const paints = new Set<string>(PAINTS);
const paint = (p: string | null) => (p && paints.has(p) ? { p } : null);
const given = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));

export function shapeOf(s: FlatShape): Record<string, unknown> {
  const look = given({ fill: paint(s.fill)?.p, stroke: paint(s.stroke)?.p, width: s.stroke ? s.width : null });
  if (s.kind === 'path') return { kind: 'path', d: (s.d ?? '').trim(), ...look };
  if (s.kind === 'rect') return { kind: 'rect', x: s.x, y: s.y, w: s.w, h: s.h, ...given({ r: s.r }), ...look };
  if (s.kind === 'ellipse') return { kind: 'ellipse', cx: s.x, cy: s.y, rx: s.w, ry: s.h, ...look };
  return { kind: 'text', x: s.x, y: s.y, say: (s.say ?? '').trim(), size: Math.min(18, Math.max(13, s.size ?? 13)), ...given({ fill: paint(s.fill)?.p, bold: s.bold }) };
}

/** Roughly how far a shape leaves the box; words are 0.55 of their size a letter. */
function outside(s: FlatShape): boolean {
  const far = (x0: number, y0: number, x1: number, y1: number) => x0 < -20 || y0 < -20 || x1 > SCENE_W + 20 || y1 > SCENE_H + 20;
  if (s.kind === 'rect') return far(s.x ?? 0, s.y ?? 0, (s.x ?? 0) + (s.w ?? 0), (s.y ?? 0) + (s.h ?? 0));
  if (s.kind === 'ellipse') return far((s.x ?? 0) - (s.w ?? 0), (s.y ?? 0) - (s.h ?? 0), (s.x ?? 0) + (s.w ?? 0), (s.y ?? 0) + (s.h ?? 0));
  if (s.kind === 'text') {
    const half = ((s.say ?? '').length * Math.min(18, Math.max(13, s.size ?? 13)) * 0.55) / 2;
    return (s.x ?? 0) - half < 0 || (s.x ?? 0) + half > SCENE_W || (s.y ?? 0) < 12 || (s.y ?? 0) > SCENE_H - 3;
  }
  return false;
}

export type Drawn = { ok: true; scene: Scene; steps: Step[] } | { ok: false; issues: string[] };

/** The model's shapes as a checked drawing with its steps, or what is wrong with them in words it can act on. */
export function drawingOf(f: FlatDrawing, said: ReadonlyArray<{ title: string; line: string }> = []): Drawn {
  const order = [...new Set(f.shapes.map((s) => s.layer))];
  const issues: string[] = [];
  f.shapes.forEach((s, i) => {
    if (outside(s)) issues.push(`shape ${i + 1} (${s.kind} in ${s.layer}) leaves the 340 by 190 box`);
    if (s.kind !== 'text' && !paint(s.fill) && !paint(s.stroke)) issues.push(`shape ${i + 1} (${s.kind} in ${s.layer}) has no colour from the list`);
  });
  if (f.shapes.length < 3) issues.push('too few shapes to show anything');
  if (f.shapes.length > SCENE_SHAPES_MAX) issues.push('too many shapes');
  const scene = Scene.safeParse({
    w: SCENE_W,
    h: SCENE_H,
    ground: paint(f.ground)?.p ?? 'tealWash',
    alt: f.alt.trim().slice(0, 200),
    layers: order.map((id) => ({ id, ...(f.hidden.includes(id) ? { show: 0 } : {}), shapes: f.shapes.filter((s) => s.layer === id).map(shapeOf) })),
  });
  if (!scene.success) issues.push(...scene.error.issues.slice(0, 12).map((x) => `${x.path.join('.')}: ${x.message}`));
  if (issues.length || !scene.success) return { ok: false, issues };
  const steps = Step.array().safeParse(said.map((s, i) => ({ ...s, at: f.moves.filter((m) => m.step === i + 1).map((m) => ({ layer: m.layer, dx: m.dx, dy: m.dy, show: Math.min(1, Math.max(0, m.show)) })) })));
  if (!steps.success) return { ok: false, issues: steps.error.issues.slice(0, 12).map((x) => `steps ${x.path.join('.')}: ${x.message}`) };
  const wrong = stepIssues(scene.data, steps.data).map((x) => x.message);
  // A picture whose steps change nothing is a still one with buttons.
  if (said.length && new Set(steps.data.map((s) => JSON.stringify(s.at))).size < Math.min(2, said.length)) wrong.push('the picture does not change from step to step');
  return wrong.length ? { ok: false, issues: wrong } : { ok: true, scene: scene.data, steps: steps.data };
}
