import { z } from 'zod';

/**
 * How much of each thing a topic carries: the authoring tuning (ADR-0012 §1a). Reading is the core of SkillRx, and too
 * much and too little are both problems, so these are settings we adjust when we sit down to make content, never limits
 * in code. They live in one file, content/tuning.json; the drafting brief and `pnpm content:validate` read it, and a
 * topic outside a range is reported as advice to weigh, not refused.
 *
 * A "section" is a level-1 heading and the blocks under it.
 */
const Range = z.strictObject({ min: z.number().int().min(0), max: z.number().int().min(0) }).refine((r) => r.min <= r.max, 'min is at most max');

export const AuthoringTuning = z.strictObject({
  lessonsPerTopic: Range,
  stepsPerLesson: Range,
  lessonMinutes: Range,
  questionsPerSection: Range,
  cardsPerSection: Range,
});
export type AuthoringTuning = z.infer<typeof AuthoringTuning>;

interface TuningDoc {
  blocks: ReadonlyArray<{ id: string; type: string; level?: number; steps?: readonly unknown[]; minutes?: number }>;
  cards: ReadonlyArray<{ sourceBlockId: string }>;
}

const outside = (n: number, r: { min: number; max: number }): boolean => n < r.min || n > r.max;
const range = (r: { min: number; max: number }): string => (r.min === r.max ? `${r.min}` : `${r.min}–${r.max}`);

/** Where a topic sits outside the tuning, one plain line each. Pure. */
export function tuningAdvice(d: TuningDoc, t: AuthoringTuning): string[] {
  const out: string[] = [];
  const lessons = d.blocks.filter((b) => b.type === 'active-lesson');
  if (outside(lessons.length, t.lessonsPerTopic)) out.push(`${lessons.length} active lesson(s); the tuning says ${range(t.lessonsPerTopic)} per topic`);
  for (const b of lessons) {
    const steps = b.steps?.length ?? 0;
    if (outside(steps, t.stepsPerLesson)) out.push(`lesson "${b.id}" has ${steps} steps; the tuning says ${range(t.stepsPerLesson)}`);
    if (b.minutes !== undefined && outside(b.minutes, t.lessonMinutes)) out.push(`lesson "${b.id}" runs ${b.minutes} min; the tuning says ${range(t.lessonMinutes)}`);
  }
  const sectionOf = new Map<string, string>();
  const sections: string[] = [];
  let at: string | undefined;
  for (const b of d.blocks) {
    if (b.type === 'heading' && b.level === 1) sections.push((at = b.id));
    if (at) sectionOf.set(b.id, at);
  }
  for (const s of sections) {
    const questions = d.blocks.filter((b) => b.type === 'question' && sectionOf.get(b.id) === s).length;
    const cards = d.cards.filter((c) => sectionOf.get(c.sourceBlockId) === s).length;
    if (outside(questions, t.questionsPerSection)) out.push(`section "${s}" asks ${questions} question(s); the tuning says ${range(t.questionsPerSection)}`);
    if (outside(cards, t.cardsPerSection)) out.push(`section "${s}" makes ${cards} card(s); the tuning says ${range(t.cardsPerSection)}`);
  }
  return out;
}
