import { z } from 'zod';
import { Layer, sceneWords, SCENE_SHAPES_MAX } from './update-scene';

/**
 * The film an update opens with (ADR-0041): three to six upright scenes, each one point, always moving, with a line on
 * the picture and a line Rx says. It is data like every drawing (ADR-0038 §5): shapes on layers, moved by the names
 * below. The app plays it with music and Rx's recorded voice; nothing here is a script, and no sound is stored in it.
 */
export const FILM_W = 400;
export const FILM_H = 500;
/** The picture stands above this; the words are under it. */
export const FILM_ART_H = 350;

/** What a scene stands on; `packages/tokens` (`filmLook`) holds the colours. */
export const FILM_LOOKS = ['ocean', 'deep', 'ember', 'dusk', 'sunrise', 'azure'] as const;
export const FilmLook = z.enum(FILM_LOOKS);
export type FilmLook = z.infer<typeof FilmLook>;

/** How a layer comes in: springing up from its middle, from an edge, stretched from its left, raised from its foot, or fading. */
export const ENTERS = ['pop', 'up', 'down', 'left', 'right', 'stretch', 'raise', 'fade'] as const;
/**
 * What a layer goes on doing: a heart's double beat, a slow float, a sway or a turn about its middle, a blink, or
 * passing by again and again, seen in the middle of its way (`drip` down, `bubble` up, `stream` to the right).
 */
export const LOOPS = ['beat', 'float', 'sway', 'spin', 'blink', 'drip', 'bubble', 'stream'] as const;

const Sec = z.number().min(0).max(8);
export const FilmLayer = Layer.extend({
  enter: z.enum(ENTERS).optional(),
  /** Seconds into the scene that it comes in; its loop starts then too. */
  after: Sec.optional(),
  loop: z.enum(LOOPS).optional(),
  /** Seconds one round of the loop takes, and how far a passing thing goes. */
  every: z.number().min(0.4).max(8).optional(),
  far: z.number().min(10).max(420).optional(),
  /** One change later in the scene: it moves, turns (degrees), grows (1 is its size) or shows more or less, over `secs`. */
  then: z
    .object({ after: Sec, secs: z.number().min(0.2).max(6).optional(), dx: z.number().min(-400).max(400).optional(), dy: z.number().min(-400).max(400).optional(), turn: z.number().min(-360).max(360).optional(), grow: z.number().min(0.1).max(4).optional(), show: z.number().min(0).max(1).optional() })
    .strict()
    .optional(),
  /** What it turns and grows about; left out, its middle. */
  pivot: z.object({ x: z.number().min(-100).max(500), y: z.number().min(-100).max(600) }).strict().optional(),
}).strict();
export type FilmLayer = z.infer<typeof FilmLayer>;

const plain = (min: number, max: number) =>
  z.string().trim().min(min).max(max).refine((s) => !/[—–]\s|\s[—–]|<[a-z/]|\*\*/i.test(s), { message: 'plain words: no long dash, no markup' });

export const FilmScene = z
  .object({
    look: FilmLook,
    /** The two lines on the picture. */
    title: plain(3, 34),
    line: plain(3, 64),
    /** What Rx says over it. */
    say: plain(10, 180),
    layers: z.array(FilmLayer).min(1).max(16),
  })
  .strict()
  .superRefine((s, ctx) => {
    const ids = s.layers.map((l) => l.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['layers'], message: 'each layer has its own name' });
    if (s.layers.reduce((n, l) => n + l.shapes.length, 0) > SCENE_SHAPES_MAX) ctx.addIssue({ code: 'custom', path: ['layers'], message: `at most ${SCENE_SHAPES_MAX} shapes in a scene` });
    if (!s.layers.some((l) => l.enter || l.loop || l.then)) ctx.addIssue({ code: 'custom', path: ['layers'], message: 'something must move' });
  });
export type FilmScene = z.infer<typeof FilmScene>;

export const Film = z
  .object({
    /** What a screen reader says for the whole film. */
    alt: z.string().trim().min(5).max(200),
    scenes: z.array(FilmScene).min(3).max(6),
  })
  .strict();
export type Film = z.infer<typeof Film>;

/** Rx's recording of a film: its file, when each scene's words start, and how long it is, in milliseconds. */
export const FilmVoice = z.object({ key: z.string().regex(/^[0-9a-f]{64}$/), startsMs: z.array(z.number().min(0)).min(1).max(6), totalMs: z.number().positive() });
export type FilmVoice = z.infer<typeof FilmVoice>;

/** How long the last words stand after Rx stops. */
export const FILM_TAIL_SECONDS = 1.6;
/** A scene with no recording: long enough to read it, at about the pace Rx speaks. */
const readSeconds = (s: Pick<FilmScene, 'say'>): number => Math.max(4, s.say.split(/\s+/).length / 2.3 + 0.8);

/** Seconds each scene runs: with the voice, until its next words start. */
export function sceneSeconds(film: Pick<Film, 'scenes'>, voice: FilmVoice | null): number[] {
  if (!voice || voice.startsMs.length !== film.scenes.length) return film.scenes.map(readSeconds);
  return film.scenes.map((_, i) => (i + 1 < film.scenes.length ? (voice.startsMs[i + 1]! - (i ? voice.startsMs[i]! : 0)) / 1000 : (voice.totalMs - voice.startsMs[i]!) / 1000 + FILM_TAIL_SECONDS));
}

/** Everything a film says, for the checks that read it. */
export const filmLines = (film: Film): Array<{ where: string; words: string }> => [
  { where: 'film', words: film.alt },
  ...film.scenes.flatMap((s, i) => [
    { where: `film, scene ${i + 1}`, words: `${s.title}. ${s.line}` },
    { where: `film, spoken over scene ${i + 1}`, words: s.say },
    ...sceneWords(s).map((words) => ({ where: `film, on the picture in scene ${i + 1}`, words })),
  ]),
];
