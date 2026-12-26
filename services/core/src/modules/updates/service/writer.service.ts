import { Inject, Injectable } from '@nestjs/common';
import { CHART_TONES, type Film, FILM_LOOKS, type FilmScene, PAINTS, type Scene, Step, UPDATE_KINDS, type UpdateDocument } from '@skillrx/contracts';
import { z } from 'zod';
import { log } from '../../../platform/log';
import { AiService, type Structured } from '../../ai';
import { DRAW_EXAMPLE, DRAW_SYSTEM, type Drawn, drawingOf, type FlatDrawing } from '../domain/drawing';
import { FILM_DRAW_EXAMPLE, FILM_DRAW_SYSTEM, filmSceneOf, type FlatFilmDrawing, type SceneWords, stockScene } from '../domain/film-drawing';
import type { StoredFind } from '../domain/model';
import { NEUTRAL, STOCK_HEROES } from '../domain/stock';
import { CHOOSE_BEST_SYSTEM, CHOOSE_SYSTEM, documentOf, type FlatUpdate, mendPrompt, type Pictures, plain, sceneWordsOf, stepsOf, WRITE_SYSTEM, type WriteFrom, writePrompt } from '../domain/writing';

const TIMEOUT_MS = 120_000;
/** The words are written with care: the stronger model where there is one, which thinks for longer.
 * Under five minutes: a fetch gives up on its own there. */
const WORDS = { careful: true, maxOutputTokens: 60_000, timeoutMs: 290_000 } as const;
/** The model's own trouble, and not the document's: a refused key or an empty account is no paper's fault. */
const SILENT: ReadonlySet<string> = new Set(['AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_NOT_CONFIGURED', 'AI_REJECTED']);
const nullable = <T extends z.ZodType>(t: T) => t.nullable();
const FlatUpdateSchema: z.ZodType<FlatUpdate> = z.object({
  worth: z.boolean(),
  why: z.string(),
  kind: z.enum(UPDATE_KINDS),
  india: z.boolean().describe('true only when the document is from an Indian body or about practice in India'),
  title: z.string(),
  summary: z.string(),
  change: z.string(),
  heroIdea: z.string(),
  film: z.object({ alt: z.string(), scenes: z.array(z.object({ look: z.enum(FILM_LOOKS), title: z.string(), line: z.string(), say: z.string(), idea: z.string() })) }),
  parts: z.array(
    z.object({
      type: z.enum(['heading', 'para', 'list', 'table', 'animation', 'drawing', 'number', 'chart', 'check']),
      text: nullable(z.string()),
      items: nullable(z.array(z.string())),
      columns: nullable(z.array(z.string())),
      fresh: nullable(z.number().int()),
      rows: nullable(z.array(z.object({ label: z.string(), a: z.string(), b: z.string() }))),
      idea: nullable(z.string()),
      caption: nullable(z.string()),
      steps: nullable(z.array(z.object({ title: z.string(), line: z.string() }))),
      value: nullable(z.string()),
      unit: nullable(z.string()),
      bars: nullable(z.array(z.object({ group: nullable(z.string()), label: z.string(), value: z.number(), shown: z.string(), tone: z.enum(CHART_TONES) }))),
      options: nullable(z.array(z.string())),
      right: nullable(z.number().int()),
    }),
  ),
  claims: z.array(z.object({ text: z.string(), quote: z.string() })),
  notes: z.array(z.object({ slug: z.string(), line: z.string() })),
});
const num = nullable(z.number());
const shapeFields = { layer: z.string(), kind: z.enum(['path', 'rect', 'ellipse', 'text']), d: nullable(z.string()), x: num, y: num, w: num, h: num, r: num, say: nullable(z.string()), size: num, bold: nullable(z.boolean()), fill: nullable(z.string()), stroke: nullable(z.string()), width: num };
const n = z.number();
const FlatFilmDrawingSchema: z.ZodType<FlatFilmDrawing> = z.object({
  shapes: z.array(z.object({ ...shapeFields, fade: nullable(z.string()), count: nullable(z.boolean()) })),
  motions: z.array(z.object({ layer: z.string(), enter: nullable(z.string()), after: num, loop: nullable(z.string()), every: num, far: num, clip: nullable(z.object({ x: n, y: n, w: n, h: n, r: n })), then: nullable(z.object({ after: n, secs: n, dx: n, dy: n, turn: n, grow: n, show: n })) })),
});
const FlatDrawingSchema: z.ZodType<FlatDrawing> = z.object({
  alt: z.string(),
  ground: z.string(),
  hidden: z.array(z.string()),
  shapes: z.array(z.object(shapeFields)),
  moves: z.array(z.object({ step: z.number().int(), layer: z.string(), dx: z.number(), dy: z.number(), show: z.number() })),
});
const ChoiceSchema = z.object({ chosen: z.array(z.object({ number: z.number().int(), why: z.string() })) });

export type Written = { kind: 'written'; document: UpdateDocument } | { kind: 'notWorth'; why: string } | { kind: 'failed'; why: string; /** The model could not be asked: nothing is known of the document. */ silent?: boolean };

/** Who reads the words before they are drawn, with the original at hand. */
export interface Reader {
  /** The lines it would not sign, each with why. */
  doubts(d: UpdateDocument): Promise<string[]>;
  /** How many the check no model does cannot prove. */
  unproven(d: UpdateDocument): number;
}
type Words = { u: FlatUpdate; film: Film | null; document: UpdateDocument };

/** The engine's model calls (ADR-0038 §3): what is worth writing, the words, and the drawings. Nothing here is trusted: the contract and the claims check read it all. */
@Injectable()
export class UpdatesWriterService {
  constructor(@Inject(AiService) private readonly ai: AiService) {}

  get available(): boolean {
    return this.ai.available;
  }

  /** At most two of these to write today, with why. Null: the model could not be asked. */
  async choose(subject: string, finds: readonly StoredFind[], written: readonly string[]): Promise<Array<{ find: StoredFind; why: string }> | null> {
    return (await this.pick({ system: CHOOSE_SYSTEM, maxOutputTokens: 8_000, timeoutMs: TIMEOUT_MS }, '', subject, finds, written))?.slice(0, 2) ?? null;
  }

  /** The `most` that matter most of a year, best first: asked once for many days' work, so with care. */
  async chooseBest(subject: string, finds: readonly StoredFind[], written: readonly string[], most: number): Promise<Array<{ find: StoredFind; why: string }> | null> {
    return (await this.pick({ system: CHOOSE_BEST_SYSTEM, ...WORDS }, `Choose at most ${most}.\n`, subject, finds, written))?.slice(0, most) ?? null;
  }

  private async pick(how: { system: string; maxOutputTokens: number; timeoutMs: number; careful?: boolean }, ask: string, subject: string, finds: readonly StoredFind[], written: readonly string[]): Promise<Array<{ find: StoredFind; why: string }> | null> {
    const list = finds.map((f, i) => ({ number: i + 1, source: f.sourceName, date: f.publishedOn, title: f.title, about: f.snippet.slice(0, 500) }));
    const reply = await this.ai.structured({ purpose: 'updates.choose', prompt: `${ask}Specialty: ${subject}\nAlready written (JSON): ${JSON.stringify(written)}\nNew documents (JSON): ${JSON.stringify(list)}`, schema: ChoiceSchema, ...how });
    if (!reply.ok) return null;
    const seen = new Set<number>();
    return reply.value.chosen.flatMap((c) => (finds[c.number - 1] && !seen.has(c.number) && seen.add(c.number) ? [{ find: finds[c.number - 1]!, why: c.why }] : []));
  }

  /**
   * One update from its original, drawings and all; asked once more with what was wrong. `reader` reads the words before
   * anything is drawn, and the writer mends once what it would not sign, so that a doctor's check starts from fewer
   * doubts and the drawings follow the mended words.
   */
  async write(w: WriteFrom, slug: string | null, reader: Reader): Promise<Written> {
    let issues: string[] = [];
    let silent = false;
    let last: FlatUpdate | null = null;
    /** An update is not lost for its film: right in all but that, it goes without one. */
    let bare: Words | null = null;
    for (let go = 0; go < 2; go++) {
      const reply: Structured<FlatUpdate> = await this.ai.structured({ purpose: 'updates.write', system: WRITE_SYSTEM, prompt: writePrompt(w, issues, last), schema: FlatUpdateSchema, ...WORDS });
      silent = !reply.ok && SILENT.has(reply.code);
      if (!reply.ok) {
        issues = ['it was cut short or not in the asked form'];
        continue;
      }
      const u: FlatUpdate = reply.value;
      // A draft a doctor sent back is written again whatever the model thinks of the subject.
      if (!u.worth && !w.sentBack) return { kind: 'notWorth', why: u.why };
      // The words are checked before anything is drawn: a drawing is the slow part.
      const undrawn = this.undrawn(u);
      const words = documentOf(u, w, undrawn, slug);
      if (!words.ok) {
        const without = documentOf(u, w, { ...undrawn, film: null }, slug);
        if (without.ok) bare = { u, film: null, document: without.document };
        issues = words.issues;
        last = u;
        continue;
      }
      return this.finish({ u, film: undrawn.film, document: words.document }, w, slug, reader);
    }
    if (bare) return this.finish(bare, w, slug, reader);
    return { kind: 'failed', why: silent ? 'Rx’s model did not answer' : issues.join('; '), silent };
  }

  /** Read, mended if there was something to mend, and drawn. `film` null: its film's words were refused. */
  private async finish(first: Words, w: WriteFrom, slug: string | null, reader: Reader): Promise<Written> {
    const { u, film, document } = (await this.mended(first, w, slug, reader)) ?? first;
    return { kind: 'written', document: this.whole(u, w, await this.pictures(u, film), slug, document) };
  }

  /** The words again without what was doubted. Null: nothing to mend, or the mend cannot be used or is no better. */
  private async mended(first: Words, w: WriteFrom, slug: string | null, reader: Reader): Promise<Words | null> {
    const doubts = await reader.doubts(this.toRead(first, w, slug));
    if (!doubts.length) return null;
    const reply = await this.ai.structured({ purpose: 'updates.mend', system: WRITE_SYSTEM, prompt: mendPrompt(w, doubts, first.u), schema: FlatUpdateSchema, ...WORDS });
    const next = reply.ok && (reply.value.worth || w.sentBack) ? this.wordsOf(reply.value, w, slug) : null;
    // No better: more is unproven, sourced claims went that nobody doubted, or a good film is lost to one long line.
    const worse = (n: Words) => n.document.claims.length < first.document.claims.length - doubts.length || (first.film && !n.film) || reader.unproven(this.toRead(n, w, slug)) > reader.unproven(this.toRead(first, w, slug));
    const better = next && !worse(next) ? next : null;
    log.info('UPDATE_MENDED', better ? 'the mended words are kept' : 'the first words are kept', { doubts: doubts.length, kept: !!better });
    return better;
  }

  /** An answer as words to use, without its film if only the film's words are refused. */
  private wordsOf(u: FlatUpdate, w: WriteFrom, slug: string | null): Words | null {
    const undrawn = this.undrawn(u);
    for (const film of [undrawn.film, null]) {
      const words = documentOf(u, w, { ...undrawn, film }, slug);
      if (words.ok) return { u, film, document: words.document };
    }
    return null;
  }

  /** For the reader: a moving picture's steps are words too, and pictures of ours that will be drawn over say nothing. */
  private toRead({ u, film, document }: Words, w: WriteFrom, slug: string | null): UpdateDocument {
    const scene: Scene = { ...NEUTRAL, ground: 'tealTint', alt: 'Drawing: pages of a document' };
    const figures = new Map<number, { scene: Scene; steps: Extract<Drawn, { ok: true }>['steps'] }>();
    u.parts.forEach((p, i) => {
      const steps = Step.array().min(2).safeParse(stepsOf(p).map((s) => ({ ...s, at: [] })));
      if (p.type === 'animation' && steps.success) figures.set(i, { scene, steps: steps.data });
    });
    const read = documentOf(u, w, { hero: scene, figures, film }, slug);
    return read.ok ? read.document : document;
  }

  /** With its drawings; one that spoils it leaves the update as it was without them. */
  private whole(u: FlatUpdate, w: WriteFrom, pictures: Pictures, slug: string | null, undrawn: UpdateDocument): UpdateDocument {
    const whole = documentOf(u, w, pictures, slug);
    return whole.ok ? whole.document : undrawn;
  }

  /** The update with our plain pictures: what its words are checked with, and what stands where a drawing fails. */
  private undrawn(u: FlatUpdate): Pictures & { film: Film } {
    return { hero: STOCK_HEROES[u.kind], figures: new Map(), film: { alt: plain(u.film.alt), scenes: u.film.scenes.map((s) => stockScene(sceneWordsOf(s))) } };
  }

  private async pictures(u: FlatUpdate, film: Film | null): Promise<Pictures> {
    const figures = new Map<number, { scene: Scene; steps: Extract<Drawn, { ok: true }>['steps'] }>();
    const asked = u.parts.flatMap((p, i) => ((p.type === 'animation' || p.type === 'drawing') && p.idea?.trim() ? [{ p, i }] : [])).slice(0, 3);
    const [hero, scenes] = await Promise.all([
      this.draw(u.heroIdea, u.title, []),
      film ? Promise.all(u.film.scenes.map(async (s, i) => (await this.scene(s.idea, u.title, sceneWordsOf(s))) ?? film.scenes[i]!)) : [],
      ...asked.map(async ({ p, i }) => {
        const drawn = await this.draw(p.idea!, u.title, p.type === 'drawing' ? [] : stepsOf(p));
        if (drawn) figures.set(i, drawn);
      }),
    ]);
    return { hero: hero?.scene ?? STOCK_HEROES[u.kind], figures, film: film && { ...film, scenes } };
  }

  /** One scene of the film, drawn for its words; asked once more with what was wrong. */
  private async scene(idea: string, about: string, words: SceneWords): Promise<FilmScene | null> {
    let issues: string[] = [];
    for (let go = 0; go < 2; go++) {
      const reply = await this.ai.structured({
        purpose: 'updates.film',
        system: `${FILM_DRAW_SYSTEM} The colours: ${PAINTS.join(', ')}. An example (JSON; what is left out is null): ${JSON.stringify(FILM_DRAW_EXAMPLE)}`,
        prompt: [`The update: ${JSON.stringify(about)}`, `The scene (JSON): ${JSON.stringify(words)}`, `Draw: ${JSON.stringify(idea)}`, ...(issues.length ? [`Your last drawing could not be used: ${issues.slice(0, 12).join('; ')}`] : [])].join('\n'),
        schema: FlatFilmDrawingSchema,
        maxOutputTokens: 20_000,
        timeoutMs: TIMEOUT_MS,
      });
      if (!reply.ok) continue;
      const drawn = filmSceneOf(words, reply.value);
      if (drawn.ok) return drawn.scene;
      issues = drawn.issues;
    }
    return null;
  }

  private async draw(idea: string, about: string, steps: Array<{ title: string; line: string }>): Promise<Extract<Drawn, { ok: true }> | null> {
    let issues: string[] = [];
    for (let go = 0; go < 2; go++) {
      const reply = await this.ai.structured({
        purpose: 'updates.draw',
        system: `${DRAW_SYSTEM} The colours: ${PAINTS.join(', ')}. An example (JSON): ${JSON.stringify(DRAW_EXAMPLE)}`,
        prompt: [`The update: ${JSON.stringify(about)}`, `Draw: ${JSON.stringify(idea)}`, steps.length ? `Steps (JSON): ${JSON.stringify(steps.map((s, i) => ({ step: i + 1, ...s })))}` : 'A still picture: no moves, no hidden layers.', ...(issues.length ? [`Your last drawing could not be used: ${issues.slice(0, 12).join('; ')}`] : [])].join('\n'),
        schema: FlatDrawingSchema,
        maxOutputTokens: 20_000,
        timeoutMs: TIMEOUT_MS,
      });
      if (!reply.ok) continue;
      const drawn = drawingOf(steps.length ? reply.value : { ...reply.value, hidden: [], moves: [] }, steps);
      if (drawn.ok) return drawn;
      issues = drawn.issues;
    }
    return null;
  }
}
