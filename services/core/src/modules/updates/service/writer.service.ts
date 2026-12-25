import { Inject, Injectable } from '@nestjs/common';
import { PAINTS, type Scene, UPDATE_KINDS, type UpdateDocument } from '@skillrx/contracts';
import { z } from 'zod';
import { AiService, type Structured } from '../../ai';
import { DRAW_EXAMPLE, DRAW_SYSTEM, type Drawn, drawingOf, type FlatDrawing } from '../domain/drawing';
import type { StoredFind } from '../domain/model';
import { STOCK_HEROES } from '../domain/stock';
import { CHOOSE_SYSTEM, documentOf, type Figures, type FlatUpdate, stepsOf, WRITE_SYSTEM, type WriteFrom, writePrompt } from '../domain/writing';

const TIMEOUT_MS = 120_000;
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
  parts: z.array(
    z.object({
      type: z.enum(['heading', 'para', 'list', 'table', 'animation', 'film', 'drawing']),
      text: nullable(z.string()),
      items: nullable(z.array(z.string())),
      columns: nullable(z.array(z.string())),
      fresh: nullable(z.number().int()),
      rows: nullable(z.array(z.object({ label: z.string(), a: z.string(), b: z.string() }))),
      idea: nullable(z.string()),
      caption: nullable(z.string()),
      steps: nullable(z.array(z.object({ title: z.string(), line: z.string() }))),
    }),
  ),
  claims: z.array(z.object({ text: z.string(), quote: z.string() })),
  notes: z.array(z.object({ slug: z.string(), line: z.string() })),
});
const num = nullable(z.number());
const FlatDrawingSchema: z.ZodType<FlatDrawing> = z.object({
  alt: z.string(),
  ground: z.string(),
  hidden: z.array(z.string()),
  shapes: z.array(z.object({ layer: z.string(), kind: z.enum(['path', 'rect', 'ellipse', 'text']), d: nullable(z.string()), x: num, y: num, w: num, h: num, r: num, say: nullable(z.string()), size: num, bold: nullable(z.boolean()), fill: nullable(z.string()), stroke: nullable(z.string()), width: num })),
  moves: z.array(z.object({ step: z.number().int(), layer: z.string(), dx: z.number(), dy: z.number(), show: z.number() })),
});
const ChoiceSchema = z.object({ chosen: z.array(z.object({ number: z.number().int(), why: z.string() })) });

export type Written = { kind: 'written'; document: UpdateDocument } | { kind: 'notWorth'; why: string } | { kind: 'failed'; why: string };

/** The engine's model calls (ADR-0038 §3): what is worth writing, the words, and the drawings. Nothing here is trusted: the contract and the claims check read it all. */
@Injectable()
export class UpdatesWriterService {
  constructor(@Inject(AiService) private readonly ai: AiService) {}

  get available(): boolean {
    return this.ai.available;
  }

  /** At most two of these to write today, with why. Null: the model could not be asked. */
  async choose(subject: string, finds: readonly StoredFind[], written: readonly string[]): Promise<Array<{ find: StoredFind; why: string }> | null> {
    const list = finds.map((f, i) => ({ number: i + 1, source: f.sourceName, date: f.publishedOn, title: f.title, about: f.snippet.slice(0, 500) }));
    const reply = await this.ai.structured({ purpose: 'updates.choose', system: CHOOSE_SYSTEM, prompt: `Specialty: ${subject}\nAlready written (JSON): ${JSON.stringify(written)}\nNew documents (JSON): ${JSON.stringify(list)}`, schema: ChoiceSchema, maxOutputTokens: 8_000, timeoutMs: TIMEOUT_MS });
    if (!reply.ok) return null;
    const seen = new Set<number>();
    return reply.value.chosen.flatMap((c) => (finds[c.number - 1] && !seen.has(c.number) && seen.add(c.number) ? [{ find: finds[c.number - 1]!, why: c.why }] : [])).slice(0, 2);
  }

  /** One update from its original, drawings and all; asked once more with what was wrong. */
  async write(w: WriteFrom, slug: string | null): Promise<Written> {
    let issues: string[] = [];
    let last: FlatUpdate | null = null;
    for (let go = 0; go < 2; go++) {
      const reply: Structured<FlatUpdate> = await this.ai.structured({ purpose: 'updates.write', system: WRITE_SYSTEM, prompt: writePrompt(w, issues, last), schema: FlatUpdateSchema, maxOutputTokens: 32_000, timeoutMs: TIMEOUT_MS });
      if (!reply.ok) {
        issues = ['it was cut short or not in the asked form'];
        continue;
      }
      const u: FlatUpdate = reply.value;
      // A draft a doctor sent back is written again whatever the model thinks of the subject.
      if (!u.worth && !w.sentBack) return { kind: 'notWorth', why: u.why };
      // The words are checked before anything is drawn: a drawing is the slow part.
      const words = documentOf(u, w, new Map(), STOCK_HEROES[u.kind], slug);
      if (!words.ok) {
        issues = words.issues;
        last = u;
        continue;
      }
      const { hero, figures } = await this.figures(u);
      const whole = documentOf(u, w, figures, hero, slug);
      return { kind: 'written', document: whole.ok ? whole.document : words.document };
    }
    return { kind: 'failed', why: issues.join('; ') };
  }

  private async figures(u: FlatUpdate): Promise<{ hero: Scene; figures: Figures }> {
    const figures = new Map<number, { scene: Scene; steps: Extract<Drawn, { ok: true }>['steps'] }>();
    const asked = u.parts.flatMap((p, i) => ((p.type === 'animation' || p.type === 'film' || p.type === 'drawing') && p.idea?.trim() ? [{ p, i }] : [])).slice(0, 3);
    const [hero] = await Promise.all([
      this.draw(u.heroIdea, u.title, []),
      ...asked.map(async ({ p, i }) => {
        const drawn = await this.draw(p.idea!, u.title, p.type === 'drawing' ? [] : stepsOf(p));
        if (drawn) figures.set(i, drawn);
      }),
    ]);
    return { hero: hero?.scene ?? STOCK_HEROES[u.kind], figures };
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
