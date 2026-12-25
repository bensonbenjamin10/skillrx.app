import { z } from 'zod';

/**
 * A drawing of ours, as data (ADR-0038 §5): shapes on layers, coloured only from {@link PAINTS}. The app draws it the
 * same on phone, tablet and web, and a step moves its layers, so a drawing, an animation and a short film are one
 * format. No markup and no script is ever stored or run: what the engine or a person writes is checked here.
 */

/** The colours a drawing may use, by name; `packages/tokens` (`drawing`) holds their values. */
export const PAINTS = [
  'ink', 'paper', 'label', 'teal', 'tealText', 'tealSoft', 'tealTint', 'tealWash', 'gold', 'skin', 'skinDeep', 'skinShade', 'tissue', 'tissuePale', 'blood', 'bloodSoft', 'blueTint', 'blue', 'night', 'amberTint', 'grey', 'tealMid', 'plum', 'plumDeep',
  // Bolder ones, for films (ADR-0041).
  'navy', 'sky', 'aqua', 'mint', 'coral', 'rose', 'crimson', 'violet', 'lilac', 'sun', 'amber', 'cocoa',
] as const;
export const Paint = z.enum(PAINTS);
export type Paint = z.infer<typeof Paint>;

/** A drawing's box, at most this many units a side; every shape's numbers are in it. */
export const SCENE_SIDE_MAX = 400;
export const SCENE_SHAPES_MAX = 90;
const N = z.number().min(-SCENE_SIDE_MAX).max(SCENE_SIDE_MAX * 2);
const Size = z.number().positive().max(SCENE_SIDE_MAX * 2);
const LayerId = z.string().regex(/^[a-z][a-z0-9-]{0,23}$/, 'a layer is named in lowercase, like drip');

/** `fade`: the fill runs from its colour at the top of the shape to this one at its foot. */
const look = { fill: Paint.optional(), fade: Paint.optional(), stroke: Paint.optional(), width: z.number().positive().max(14).optional() };
/** Path data only: commands and numbers. */
const PathData = z.string().min(3).max(900).regex(/^[MmLlHhVvCcSsQqTtAaZz0-9\s.,-]+$/, 'path data is commands and numbers only').regex(/^\s*[Mm]/, 'a path starts with a move');

export const Shape = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('path'), d: PathData, ...look }).strict(),
  z.object({ kind: z.literal('rect'), x: N, y: N, w: Size, h: Size, r: z.number().min(0).max(80).optional(), ...look }).strict(),
  z.object({ kind: z.literal('ellipse'), cx: N, cy: N, rx: Size, ry: Size, turn: z.number().min(-180).max(180).optional(), ...look }).strict(),
  z.object({ kind: z.literal('text'), x: N, y: N, say: z.string().min(1).max(28), size: z.number().min(11).max(160), anchor: z.enum(['start', 'middle', 'end']).default('middle'), fill: Paint.default('label'), bold: z.boolean().optional(), /** Its first number counts up from 0 as it comes in. */ count: z.boolean().optional() }).strict(),
]);
export type Shape = z.infer<typeof Shape>;

export const Layer = z
  .object({
    id: LayerId,
    /** Only what is inside this box is drawn (a level falling in a bag). It stays put while the layer moves. */
    clip: z.object({ x: N, y: N, w: Size, h: Size, r: z.number().min(0).max(80).optional() }).strict().optional(),
    /** How strongly it shows before any step changes it. */
    show: z.number().min(0).max(1).optional(),
    shapes: z.array(Shape).min(1).max(30),
  })
  .strict();
export type Layer = z.infer<typeof Layer>;

export const Scene = z
  .object({
    w: z.number().int().min(100).max(SCENE_SIDE_MAX),
    h: z.number().int().min(60).max(SCENE_SIDE_MAX),
    ground: Paint,
    /** What a screen reader says ("Drawing: a drip running into a forearm"). */
    alt: z.string().trim().min(5).max(200),
    layers: z.array(Layer).min(1).max(16),
  })
  .strict()
  .superRefine((s, ctx) => {
    const ids = s.layers.map((l) => l.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['layers'], message: 'each layer has its own name' });
    if (s.layers.reduce((n, l) => n + l.shapes.length, 0) > SCENE_SHAPES_MAX) ctx.addIssue({ code: 'custom', path: ['layers'], message: `at most ${SCENE_SHAPES_MAX} shapes in a drawing` });
  });
export type Scene = z.infer<typeof Scene>;

/** Where a layer stands at a step: moved by `dx`, `dy`, shown at `show`, its words changed to `say`. Left out: as drawn. */
export const LayerAt = z
  .object({ layer: LayerId, dx: z.number().min(-400).max(400).optional(), dy: z.number().min(-400).max(400).optional(), show: z.number().min(0).max(1).optional(), say: z.string().min(1).max(28).optional() })
  .strict();
export type LayerAt = z.infer<typeof LayerAt>;

export const Step = z
  .object({ title: z.string().trim().min(3).max(60), line: z.string().trim().min(3).max(150), at: z.array(LayerAt).max(16) })
  .strict();
export type Step = z.infer<typeof Step>;

/** Problems in a set of steps against their drawing: a step names only layers that exist, each once. */
export function stepIssues(scene: Scene, steps: readonly Step[]): Array<{ path: Array<string | number>; message: string }> {
  const ids = new Set(scene.layers.map((l) => l.id));
  return steps.flatMap((s, i) => {
    const named = s.at.map((a) => a.layer);
    return [
      ...s.at.flatMap((a, k) => (ids.has(a.layer) ? [] : [{ path: ['steps', i, 'at', k, 'layer'], message: `the drawing has no layer "${a.layer}"` }])),
      ...(new Set(named).size === named.length ? [] : [{ path: ['steps', i, 'at'], message: 'a step names a layer once' }]),
    ];
  });
}

/** Every word a drawing shows, for the checks that read it. */
export const sceneWords = (scene: Pick<Scene, 'layers'>): string[] => scene.layers.flatMap((l) => l.shapes.flatMap((s) => (s.kind === 'text' ? [s.say] : [])));
