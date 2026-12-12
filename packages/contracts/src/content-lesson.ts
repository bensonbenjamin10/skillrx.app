import { z } from 'zod';
import type { Obj } from './schema-mode';

/**
 * The active lesson block (ADR-0012): our own lesson, written in the note as a few typed steps and drawn by our app.
 * No package, signature or player: it is published, versioned and withdrawn with its note. Defined once and built per
 * mode by `defineBlocks` (./content-blocks).
 *
 * Every step and every box, option and item inside it has an id that is unique in the block, so `block#part` can point at
 * any of them (ADR-0008 §2): Rx points at a box, a span links to a step, recall cites one.
 *
 * How many lessons a topic has, and how many steps and minutes a lesson runs, are tuning settings (content/tuning.json,
 * ./authoring-tuning), not limits here. The bounds below only stop a broken document.
 */

const ID = /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$|^[a-z0-9]$/;
const Id = z.string().regex(ID, 'an id is 1–64 lowercase letters, digits or dashes, not starting or ending with a dash');
const line = (max: number) => z.string().min(1).max(max);

/** The step kinds, kept few on purpose. A new kind needs a contracts change, approved boards and a reader view. */
export const LESSON_STEP_KINDS = ['sort', 'pick', 'order', 'reveal'] as const;
export type LessonStepKind = (typeof LESSON_STEP_KINDS)[number];

/** How a doctor finished a step. A learning record for them and for recall, never a mark (ADR-0012 §3). */
export const LESSON_OUTCOMES = ['first-try', 'after-hint', 'shown'] as const;
export type LessonOutcome = (typeof LESSON_OUTCOMES)[number];

/**
 * The lesson block for one mode. `base` is every block's id, page and segments; `RichText` is that mode's text.
 * `reading`: a learner build meeting a step kind it does not know yet keeps the lesson with no steps, so the card offers
 * only "Read as text" instead of the whole note failing to parse.
 */
export function defineLesson<B extends z.ZodRawShape, R extends z.ZodType>(obj: Obj, base: B, RichText: R, reading: boolean) {
  /** What every step has: its id, the question it puts, a hint, and why the answer is what it is. */
  const step = <K extends LessonStepKind, S extends z.ZodRawShape>(kind: K, shape: S) =>
    obj({
      kind: z.literal(kind),
      id: Id,
      prompt: line(300),
      /** A line the case card gains when this step opens ("TEE: a 9 mm vegetation…"), so a case can unfold. */
      adds: RichText.optional(),
      hint: line(300).optional(),
      /** Shown once the step is answered or shown: why the answer is right. */
      why: RichText,
      ...shape,
    });

  /** Put each finding in its box: 2–4 boxes, 2–8 findings, each belonging to one box. */
  const SortStep = step('sort', {
    bins: z.array(obj({ id: Id, label: line(60) })).min(2).max(4),
    items: z.array(obj({ id: Id, text: line(160), bin: Id, /** Said when it is put in the wrong box. */ why: line(300) })).min(2).max(8),
  });
  /** Choose one: 2–5 options, exactly one right; every wrong option says why it is wrong. */
  const PickStep = step('pick', {
    options: z.array(obj({ id: Id, text: line(200), right: z.boolean().default(false), why: line(300).optional() })).min(2).max(5),
  });
  /** Put 3–7 items in order. They are written in the right order; the app shuffles them. */
  const OrderStep = step('order', { items: z.array(obj({ id: Id, text: line(160) })).min(3).max(7) });
  /** Think, then reveal the answer, and say whether you had it. */
  const RevealStep = step('reveal', { answer: RichText });

  const LessonStep = z.discriminatedUnion('kind', [SortStep, PickStep, OrderStep, RevealStep]);
  const steps = z.array(LessonStep).min(1).max(12);

  const ActiveLessonBlock = obj({
    type: z.literal('active-lesson'),
    ...base,
    title: line(120),
    minutes: z.number().int().min(1).max(30),
    /** Why this is a lesson and not text: what doing it teaches that reading would not. Read by the review, never shown. */
    reason: line(300),
    /** The opening scenario the case card shows; steps may add to it. */
    case: RichText.optional(),
    /** One line under the title on the card at rest ("Sort one real case…"). */
    intro: line(200),
    steps: reading ? steps.catch([]) : steps,
    /** "Read as text": the same teaching in words, always there, and all a device sees if it cannot draw a step. */
    fallback: RichText,
  });

  return { SortStep, PickStep, OrderStep, RevealStep, LessonStep, ActiveLessonBlock };
}

type Step = { kind: string; id: string } & Record<string, unknown>;

/** The part ids of a lesson block, in order: each step, then its boxes, options or items. */
export function lessonPartIds(b: { steps?: ReadonlyArray<Step> }): string[] {
  const out: string[] = [];
  for (const s of b.steps ?? []) {
    out.push(s.id);
    for (const f of ['bins', 'options', 'items'] as const) for (const x of (s[f] as Array<{ id: string }> | undefined) ?? []) out.push(x.id);
  }
  return out;
}

type Path = (string | number)[];

/** The rules a per-field schema cannot say: ids unique in the block, texts unique in a step, every box used, one right option, reasons on wrong ones. */
export function lessonIssues(b: { steps: ReadonlyArray<Step> }, at: Path, add: (path: Path, message: string) => void): void {
  const seen = new Set<string>();
  const once = (id: string, path: Path) => {
    if (seen.has(id)) add([...path, 'id'], `part id "${id}" is used more than once in this lesson`);
    seen.add(id);
  };
  b.steps.forEach((s, i) => {
    const p = [...at, 'steps', i];
    once(s.id, p);
    for (const f of ['bins', 'options', 'items'] as const) {
      const parts = (s[f] as Array<{ id: string; text?: string; label?: string }> | undefined) ?? [];
      const texts = new Set<string>();
      parts.forEach((x, j) => {
        once(x.id, [...p, f, j]);
        const t = (x.text ?? x.label ?? '').trim().toLowerCase();
        if (t && texts.has(t)) add([...p, f, j], `"${x.text ?? x.label}" appears twice in this step; a doctor cannot tell them apart`);
        texts.add(t);
      });
    }
    if (s.kind === 'sort') {
      const bins = new Set((s.bins as Array<{ id: string }>).map((x) => x.id));
      const items = s.items as Array<{ bin: string }>;
      items.forEach((x, j) => !bins.has(x.bin) && add([...p, 'items', j, 'bin'], `no box "${x.bin}" in this step`));
      for (const bin of bins) if (!items.some((x) => x.bin === bin)) add([...p, 'bins'], `box "${bin}" gets no finding; every box needs at least one`);
    }
    if (s.kind === 'pick') {
      const options = s.options as Array<{ right: boolean; why?: string }>;
      const right = options.filter((o) => o.right).length;
      if (right !== 1) add([...p, 'options'], `a pick step has exactly one right option; this one has ${right}`);
      options.forEach((o, j) => !o.right && !o.why && add([...p, 'options', j, 'why'], 'say why this option is wrong; the doctor sees it when they pick it'));
    }
  });
}
