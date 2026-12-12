import { z } from 'zod';

/**
 * How much of each thing a topic carries: the authoring tuning (ADR-0012 §1a). Reading is the core of SkillRx, and too
 * much and too little are both problems, so these are settings we adjust when we sit down to make content, never limits
 * in code. They live in one file, content/tuning.json; the drafting brief and `pnpm content:validate` read it, and a
 * topic outside a range is reported as advice to weigh, not refused.
 *
 * A "section" is a level-1 heading and the blocks under it; blocks before the first one count with it. A lesson planned
 * as a media slot counts as a lesson, and a question asked by a case step counts as a question. Pictures (image and
 * labelled image) and videos count written blocks and slots that want one; video minutes are each video's whole length,
 * rounded up, because the reader plays a video block from the start (a `play` link is what plays a range).
 */
const Range = z.strictObject({ min: z.number().int().min(0), max: z.number().int().min(0) }).refine((r) => r.min <= r.max, 'min is at most max');

export const AuthoringTuning = z.strictObject({
  lessonsPerTopic: Range,
  stepsPerLesson: Range,
  lessonMinutes: Range,
  questionsPerSection: Range,
  cardsPerSection: Range,
  picturesPerTopic: Range,
  videosPerTopic: Range,
  videoMinutesPerTopic: Range,
});
export type AuthoringTuning = z.infer<typeof AuthoringTuning>;

interface TuningDoc {
  blocks: ReadonlyArray<{ id: string; type: string; level?: number; steps?: readonly unknown[]; minutes?: number; wants?: string; durationSec?: number }>;
  cards: ReadonlyArray<{ sourceBlockId: string }>;
}

const outside = (n: number, r: { min: number; max: number }): boolean => n < r.min || n > r.max;
const range = (r: { min: number; max: number }): string => (r.min === r.max ? `${r.min}` : `${r.min}–${r.max}`);

/** Where a topic sits outside the tuning, one plain line each. Pure. */
export function tuningAdvice(d: TuningDoc, t: AuthoringTuning): string[] {
  const out: string[] = [];
  const lessons = d.blocks.filter((b) => b.type === 'active-lesson');
  const planned = lessons.length + d.blocks.filter((b) => b.type === 'media-slot' && b.wants === 'active-lesson').length;
  if (outside(planned, t.lessonsPerTopic)) out.push(`${planned} active lesson(s), written or planned; the tuning says ${range(t.lessonsPerTopic)} per topic`);
  const isPicture = (type: string | undefined): boolean => type === 'image' || type === 'labelled-image';
  const pictures = d.blocks.filter((b) => isPicture(b.type) || (b.type === 'media-slot' && isPicture(b.wants))).length;
  if (outside(pictures, t.picturesPerTopic)) out.push(`${pictures} picture(s), written or planned; the tuning says ${range(t.picturesPerTopic)} per topic`);
  const videos = d.blocks.filter((b) => b.type === 'video');
  const plannedVideos = videos.length + d.blocks.filter((b) => b.type === 'media-slot' && b.wants === 'video').length;
  if (outside(plannedVideos, t.videosPerTopic)) out.push(`${plannedVideos} video(s), written or planned; the tuning says ${range(t.videosPerTopic)} per topic`);
  const videoMinutes = videos.reduce((n, b) => n + Math.ceil((b.durationSec ?? 0) / 60), 0);
  if (outside(videoMinutes, t.videoMinutesPerTopic)) out.push(`${videoMinutes} min of video (whole lengths); the tuning says ${range(t.videoMinutesPerTopic)} per topic`);
  for (const b of lessons) {
    const steps = b.steps?.length ?? 0;
    if (outside(steps, t.stepsPerLesson)) out.push(`lesson "${b.id}" has ${steps} steps; the tuning says ${range(t.stepsPerLesson)}`);
    if (b.minutes !== undefined && outside(b.minutes, t.lessonMinutes)) out.push(`lesson "${b.id}" runs ${b.minutes} min; the tuning says ${range(t.lessonMinutes)}`);
  }
  const sectionOf = new Map<string, string>();
  const sections: string[] = [];
  let at = d.blocks.find((b) => b.type === 'heading' && b.level === 1)?.id;
  for (const b of d.blocks) {
    if (b.type === 'heading' && b.level === 1) sections.push((at = b.id));
    if (at) sectionOf.set(b.id, at);
  }
  /** In-note questions, plus the questions case steps ask. */
  const asks = (b: TuningDoc['blocks'][number]): number =>
    b.type === 'question' ? 1 : b.type === 'case' ? (b.steps as Array<{ questionId?: string }> | undefined)?.filter((x) => x.questionId).length ?? 0 : 0;
  for (const s of sections) {
    const questions = d.blocks.filter((b) => sectionOf.get(b.id) === s).reduce((n, b) => n + asks(b), 0);
    const cards = d.cards.filter((c) => sectionOf.get(c.sourceBlockId) === s).length;
    if (outside(questions, t.questionsPerSection)) out.push(`section "${s}" asks ${questions} question(s); the tuning says ${range(t.questionsPerSection)}`);
    if (outside(cards, t.cardsPerSection)) out.push(`section "${s}" makes ${cards} card(s); the tuning says ${range(t.cardsPerSection)}`);
  }
  return out;
}
