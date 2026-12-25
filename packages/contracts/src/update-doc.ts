import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { ChartBlock, CheckBlock, NumberBlock, WRONG_OPTION } from './update-extras';
import { Film, filmLines, sceneSeconds } from './update-film';
import { Scene, sceneWords, Step, stepIssues } from './update-scene';

/**
 * One update as it is written (ADR-0038): what changed, for whom, from which original, in our own words and drawings.
 * `claims` tie each fact to the line of the original it rests on. They are for the doctor who signs off: a learner's
 * copy leaves them out.
 */

export const UPDATE_KINDS = ['guideline', 'trial', 'approval'] as const;
export const UpdateKind = z.enum(UPDATE_KINDS);
export type UpdateKind = z.infer<typeof UpdateKind>;

export const UPDATE_TITLE_MAX = 110;
/** Words a minute, as the notes' own reading time counts them. */
const WORDS_PER_MINUTE = 180;
export const FILM_STEP_SECONDS = 5;

/** Plain words: no long dash (the house style), no markup. */
const words = (min: number, max: number) =>
  z.string().trim().min(min).max(max).refine((s) => !/[—–]\s|\s[—–]|<[a-z/]|\*\*/i.test(s), { message: 'plain words: no long dash, no markup' });
const HttpsUrl = z.url({ protocol: /^https$/ }).max(500);

const Cell = words(1, 120);
export const UpdateBlock = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), id: ContentId, text: words(3, 80) }).strict(),
  z.object({ type: z.literal('para'), id: ContentId, text: words(3, 700) }).strict(),
  z.object({ type: z.literal('list'), id: ContentId, items: z.array(words(2, 220)).min(2).max(8) }).strict(),
  z.object({ type: z.literal('drawing'), id: ContentId, scene: Scene, caption: words(3, 200).optional() }).strict(),
  z.object({ type: z.literal('animation'), id: ContentId, scene: Scene, steps: z.array(Step).min(2).max(6) }).strict(),
  /** A short film from the same drawings: it plays its steps by itself, with the words on the picture. */
  z.object({ type: z.literal('film'), id: ContentId, title: words(3, 80), caption: words(3, 200), scene: Scene, steps: z.array(Step).min(2).max(12) }).strict(),
  z
    .object({
      type: z.literal('table'),
      id: ContentId,
      columns: z.tuple([words(1, 40), words(1, 40)]),
      /** The column that is new, tinted. */
      fresh: z.union([z.literal(0), z.literal(1)]),
      rows: z.array(z.object({ label: words(1, 40), cells: z.tuple([Cell, Cell]) }).strict()).min(2).max(8),
    })
    .strict(),
  /** A picture from the media library (ADR-0008 §4), pinned by its original's hash. */
  z
    .object({
      type: z.literal('picture'),
      id: ContentId,
      asset: z.object({ sha256: z.string().regex(/^[0-9a-f]{64}$/), width: z.number().int().positive(), height: z.number().int().positive() }).strict(),
      alt: words(5, 200),
      caption: words(3, 200),
      credit: z.string().trim().min(2).max(200),
    })
    .strict(),
  NumberBlock,
  ChartBlock,
  CheckBlock,
]);
export type UpdateBlock = z.infer<typeof UpdateBlock>;

export const UpdateSource = z
  .object({ name: z.string().trim().min(2).max(40), title: z.string().trim().min(5).max(240), url: HttpsUrl, publishedOn: z.iso.date() })
  .strict();
export type UpdateSource = z.infer<typeof UpdateSource>;

/** A fact the update states, and the words of the original it rests on (`quote`, copied exactly). No quote: nothing to rest on yet. */
export const UpdateClaim = z
  .object({ id: ContentId, text: z.string().trim().min(3).max(240), quote: z.string().trim().min(8).max(600).nullable(), url: HttpsUrl.nullable(), sourceName: z.string().trim().min(2).max(80) })
  .strict();
export type UpdateClaim = z.infer<typeof UpdateClaim>;

/** A SkillRx note the update touches, and one line on what the note says now. */
export const UpdateNoteLink = z.object({ slug: Slug, line: words(3, 120) }).strict();
export type UpdateNoteLink = z.infer<typeof UpdateNoteLink>;

/** The ids the check gives what it adds beside the claims, so a tick on one is never taken for a tick on another. */
const CHECK_ID = /^(number-|line-|second-reading$)/;

export const UpdateDocument = z
  .object({
    schemaVersion: z.literal(1),
    slug: Slug,
    kind: UpdateKind,
    /** From an Indian body, or about practice in India: the India chip, and "India" over the title. */
    india: z.boolean(),
    specialties: z.array(Slug).min(1).max(8),
    title: words(10, UPDATE_TITLE_MAX),
    summary: words(20, 240),
    /** "What changes for you": the one thing to do differently. */
    change: words(20, 360),
    source: UpdateSource,
    hero: Scene,
    /** The film it opens with, in the picture's place (ADR-0041). The picture still stands on its card. */
    film: Film.optional(),
    blocks: z.array(UpdateBlock).min(2).max(30),
    notes: z.array(UpdateNoteLink).max(4),
    claims: z.array(UpdateClaim).min(1).max(40),
  })
  .strict()
  .superRefine((d, ctx) => {
    const once = (ids: string[], path: string) => {
      if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: [path], message: 'each has its own id' });
    };
    once(d.blocks.map((b) => b.id), 'blocks');
    once(d.claims.map((c) => c.id), 'claims');
    d.claims.forEach((c, i) => {
      if (CHECK_ID.test(c.id)) ctx.addIssue({ code: 'custom', path: ['claims', i, 'id'], message: 'the check keeps this id for its own lines' });
    });
    once(d.specialties, 'specialties');
    once(d.notes.map((n) => n.slug), 'notes');
    d.blocks.forEach((b, i) => {
      if (b.type === 'animation' || b.type === 'film')
        for (const p of stepIssues(b.scene, b.steps)) ctx.addIssue({ code: 'custom', path: ['blocks', i, ...p.path], message: p.message });
    });
  });
export type UpdateDocument = z.infer<typeof UpdateDocument>;

/** Every piece of words a doctor reads in a part of the update. */
export function blockWords(b: UpdateBlock): string[] {
  switch (b.type) {
    case 'heading':
    case 'para':
      return [b.text];
    case 'list':
      return b.items;
    case 'drawing':
      return [...sceneWords(b.scene), ...(b.caption ? [b.caption] : [])];
    case 'animation':
    case 'film':
      return [...(b.type === 'film' ? [b.title, b.caption] : []), ...sceneWords(b.scene), ...b.steps.flatMap((s) => [s.title, s.line, ...s.at.flatMap((a) => (a.say ? [a.say] : []))])];
    case 'table':
      return [...b.columns, ...b.rows.flatMap((r) => [r.label, ...r.cells])];
    case 'picture':
      return [b.alt, b.caption];
    case 'number':
      return [`${b.value}${b.unit ? ` ${b.unit}` : ''}. ${b.line}`];
    case 'chart':
      return [`${b.title} (${b.unit})`, ...b.bars.map((x) => `${x.group ? `${x.group}, ` : ''}${x.label}: ${x.shown}`)];
    case 'check':
      return [`${b.question} Answer: ${b.options[b.right]}.`, b.why];
  }
}

/** What a drawing says to a doctor who cannot see it. */
const altOf = (b: UpdateBlock): string[] => (b.type === 'drawing' || b.type === 'animation' || b.type === 'film' ? [b.scene.alt] : []);

/**
 * Everything the update says, in reading order, with where it stands ("title", "table"): its head, each part, the words
 * a screen reader says for each drawing, and the line on each note. Nothing a doctor may read or hear is left out, so
 * the check of an update reads this. A table's row is one line, read with its columns.
 */
export const updateLines = (d: Pick<UpdateDocument, 'title' | 'summary' | 'change' | 'hero' | 'blocks'> & { film?: Film | null; notes: ReadonlyArray<{ line: string }> }): Array<{ where: string; words: string }> => [
  { where: 'title', words: d.title },
  { where: 'summary', words: d.summary },
  { where: 'what changes', words: d.change },
  ...[d.hero.alt, ...sceneWords(d.hero)].map((words) => ({ where: 'top drawing', words })),
  ...(d.film ? filmLines(d.film) : []),
  ...d.blocks.flatMap((b) => (b.type === 'check' ? b.options.flatMap((o, i) => (i === b.right ? [] : [{ where: WRONG_OPTION, words: o }])) : [])),
  ...d.blocks.flatMap((b) =>
    (b.type === 'table' ? b.rows.map((r) => `${r.label}. ${b.columns[0]}: ${r.cells[0]}. ${b.columns[1]}: ${r.cells[1]}.`) : [...altOf(b), ...blockWords(b)]).map((words) => ({ where: b.type, words })),
  ),
  ...d.notes.map((n) => ({ where: 'note', words: n.line })),
];

/** Seconds a film runs. */
export const filmSeconds = (steps: readonly unknown[]): number => steps.length * FILM_STEP_SECONDS;

/** Whole minutes to read it, its films included: at least 1. */
export function updateMinutes(d: Pick<UpdateDocument, 'change' | 'film' | 'blocks'>): number {
  const count = [d.change, ...d.blocks.flatMap(blockWords)].join(' ').split(/\s+/).filter(Boolean).length;
  const films = d.blocks.reduce((n, b) => n + (b.type === 'film' ? filmSeconds(b.steps) : 0), d.film ? sceneSeconds(d.film, null).reduce((a, b) => a + b, 0) : 0);
  return Math.max(1, Math.round(count / WORDS_PER_MINUTE + films / 60));
}

/** What moves in it, for the card's label: a film before an animation. */
export const updateMedia = (d: Pick<UpdateDocument, 'film' | 'blocks'>): 'film' | 'animation' | null =>
  d.film || d.blocks.some((b) => b.type === 'film') ? 'film' : d.blocks.some((b) => b.type === 'animation') ? 'animation' : null;
