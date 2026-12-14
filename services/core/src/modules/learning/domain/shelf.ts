import type { CountedCheck } from './model';

/** What content says of a live note a doctor touched (content's `NoteFacts`, by shape). */
export interface NoteFactsLike {
  slug: string;
  blocks: number;
  blockIndex: number | null;
  checks: ReadonlyArray<{ id: string; correct: string }>;
}

/** A doctor's state in one live note: for the Library's rows and the Path (never a mark, never a gate). */
export interface ShelfNote {
  slug: string;
  finishedAt: Date | null;
  /**
   * How far into the note the doctor's saved place is, 0 to 1 (the share of blocks before it). Null: never opened,
   * or still on the first block (opening a note is not starting it), or the place is on a block the live version dropped.
   */
  readFraction: number | null;
  /** When the doctor's place in the note was last saved; null when they never opened it. */
  placedAt: Date | null;
  /** Quick checks answered (first answers that still apply to the live version) and how many were right. */
  checksAnswered: number;
  checksRight: number;
}

/**
 * Where the shelf stands the doctor in each note (R1-25 P7, PR 195 review L5): the later of the reading place and the
 * listen place. A listen place stands at its section's heading block (a Listen section id is its level-1 heading's
 * block id; '' is the note's opening, its first block), so a note listened far through reads as far through, never
 * further than the section she is in, and a note last listened to sorts by when she listened. The reading place a
 * listen save opens for reach is dated the epoch (`ListenPlaceService`), so it never wins over the listen place.
 */
export function latestPlaces(
  read: ReadonlyArray<{ topicSlug: string; blockId: string; at: Date }>,
  listened: ReadonlyArray<{ topicSlug: string; place: { sectionId: string; at: Date } }>,
): Array<{ topicSlug: string; blockId: string | null; at: Date }> {
  const out = new Map<string, { topicSlug: string; blockId: string | null; at: Date }>(read.map((p) => [p.topicSlug, p] as const));
  for (const { topicSlug, place } of listened) {
    const r = out.get(topicSlug);
    if (r && r.at >= place.at) continue;
    out.set(topicSlug, { topicSlug, blockId: place.sectionId === '' ? null : place.sectionId, at: place.at });
  }
  return [...out.values()];
}

/**
 * The doctor's state in every live note they touched (opened, answered in, or finished). `facts` are content's, one per
 * live note asked about; a note that is no longer live has none and is left out. The checks follow the same rule as the
 * first win's summary (`stillApplies`): an answer counts while its question is still in the note with the same answer.
 */
export function shelfOf(
  facts: readonly NoteFactsLike[],
  finished: ReadonlyArray<{ topicSlug: string; completedAt: Date }>,
  answers: readonly CountedCheck[],
  places: ReadonlyArray<{ topicSlug: string; at: Date }> = [],
): ShelfNote[] {
  const done = new Map(finished.map((f) => [f.topicSlug, f.completedAt] as const));
  const placed = new Map(places.map((p) => [p.topicSlug, p.at] as const));
  const bySlug = new Map<string, CountedCheck[]>();
  for (const a of answers) bySlug.set(a.topicSlug, [...(bySlug.get(a.topicSlug) ?? []), a]);
  return facts.map((f) => {
    const correct = new Map(f.checks.map((c) => [c.id, c.correct] as const));
    const applies = (bySlug.get(f.slug) ?? []).filter((a) => correct.has(a.questionId) && (a.correctOption === null || a.correctOption === correct.get(a.questionId)));
    return {
      slug: f.slug,
      finishedAt: done.get(f.slug) ?? null,
      readFraction: f.blockIndex !== null && f.blockIndex > 0 && f.blocks > 0 ? Math.min(1, f.blockIndex / f.blocks) : null,
      placedAt: placed.get(f.slug) ?? null,
      checksAnswered: applies.length,
      checksRight: applies.filter((a) => a.correct).length,
    };
  });
}
