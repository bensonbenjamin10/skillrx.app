import type { Block, LessonOutcome, LessonRun, RichText } from '@skillrx/contracts';

/** An active lesson block as the reader receives it (ADR-0012), and one of its steps. */
export type Lesson = Extract<Block, { type: 'active-lesson' }>;
export type Step = Lesson['steps'][number];
export type StepOf<K extends Step['kind']> = Extract<Step, { kind: K }>;

/** The words after "Step 2 of 5 · " in the running card's header. */
export const STEP_LABEL: Record<Step['kind'], string> = { sort: 'Sort the findings', pick: 'Choose one', order: 'Put in order', reveal: 'Think, then reveal' };

/**
 * How a step went, from what the doctor did: right on the first check with no hint is `first-try`; right after a hint
 * or a second try is `after-hint`; the answer shown (or "I didn't" on a reveal) is `shown`.
 */
export function outcomeOf(checks: number, hinted: boolean, shown: boolean): LessonOutcome {
  if (shown) return 'shown';
  return checks <= 1 && !hinted ? 'first-try' : 'after-hint';
}

/** The done line: "5 steps: 4 on the first try, 1 on a later try." (a hint or a second try) Steps are counted, never scored. */
export function doneLine(steps: readonly Step[], outcomes: LessonRun['outcomes']): string {
  const n = (o: LessonOutcome) => steps.filter((s) => outcomes[s.id] === o).length;
  const parts = [
    n('first-try') ? `${n('first-try')} on the first try` : '',
    n('after-hint') ? `${n('after-hint')} on a later try` : '',
    n('shown') ? `${n('shown')} shown` : '',
  ].filter(Boolean);
  return `${steps.length} step${steps.length === 1 ? '' : 's'}: ${parts.join(', ')}.`;
}

/** Where a saved run resumes: the first step it has no outcome for (the start if finished or never begun). */
export function resumeAt(steps: readonly Step[], run: LessonRun | undefined): number {
  if (!run || run.finishedAt) return 0;
  const i = steps.findIndex((s) => !(s.id in run.outcomes));
  return i < 0 ? steps.length - 1 : i;
}

/** The case as it stands at step `at`: the opening, then each line a step up to `at` added. The line step `at` adds is new. */
export function caseLines(lesson: Pick<Lesson, 'case' | 'steps'>, at: number): Array<{ text: RichText; isNew: boolean }> {
  const out: Array<{ text: RichText; isNew: boolean }> = lesson.case ? [{ text: lesson.case, isNew: false }] : [];
  lesson.steps.slice(0, at + 1).forEach((s, i) => s.adds && out.push({ text: s.adds, isNew: i === at && at > 0 }));
  return out;
}

/** The findings a sort put in the wrong box (or in none). */
export function misplaced(step: StepOf<'sort'>, placed: Readonly<Record<string, string>>): string[] {
  return step.items.filter((x) => placed[x.id] !== x.bin).map((x) => x.id);
}

/** Whether an order step's items are in the order they were written in (the right one). */
export function inOrder(step: StepOf<'order'>, order: readonly string[]): boolean {
  return step.items.every((x, i) => order[i] === x.id);
}

/**
 * A fixed shuffle of `ids` for `seed` (the step id), so the order a doctor sees is the same on every render and device,
 * and never already solved: two or more items always start out of order.
 */
export function shuffled(ids: readonly string[], seed: string): string[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  if (out.length > 1 && out.every((id, i) => id === ids[i])) out.push(out.shift()!);
  return out;
}

/** Moves the item at `from` one place up (-1) or down (+1). */
export function moved(order: readonly string[], from: number, by: -1 | 1): string[] {
  const to = from + by;
  if (to < 0 || to >= order.length) return [...order];
  const out = [...order];
  [out[from], out[to]] = [out[to]!, out[from]!];
  return out;
}
