import { sectionName, sectionsRead, shareAhead, type TimedSection } from '@skillrx/contracts';
import type { CountedCheck } from './model';

/** What content says of a live note a doctor touched (content's `NoteFacts`, by shape). */
export interface NoteFactsLike {
  slug: string;
  blocks: number;
  blockIndex: number | null;
  checks: ReadonlyArray<{ id: string; correct: string }>;
  segments: readonly string[];
  sections: ReadonlyArray<{ index: number; title: string; minutes: number | null }>;
  narrowed: ReadonlyArray<{ index: number; segments: readonly string[] }>;
}

/** The note's sections as this doctor sees them, and how much of each is behind their place. */
export interface ShelfPlace {
  /** The share of the note still ahead, exactly as the reader works it out: minutes left are rounded from this, never from its complement. */
  ahead: number;
  /** How many blocks the doctor sees, and each section's name, own minutes, first block among those, and share read. */
  blocks: number;
  sections: Array<TimedSection & { title: string; read: number }>;
  /** The section the place is in; null before the first. */
  stoppedAt: string | null;
}

/** A doctor's state in one live note: for the Library's rows and the Path (never a mark, never a gate). */
export interface ShelfNote {
  slug: string;
  finishedAt: Date | null;
  /**
   * How far into the note the doctor's saved place is, 0 to 1: one less the share still ahead, by the reader's own rule
   * (`shareAhead`, ADR-0035 §6), over the blocks their depth shows. Null: never opened,
   * or still on the first block (opening a note is not starting it), or the place is on a block the live version dropped.
   */
  readFraction: number | null;
  /** Set exactly when `readFraction` is. */
  place: ShelfPlace | null;
  /** When the doctor's place in the note was last saved; null when they never opened it. */
  placedAt: Date | null;
  /** Quick checks answered (first answers that still apply to the live version) and how many were right. */
  checksAnswered: number;
  checksRight: number;
}

/**
 * Where the shelf stands the doctor in each note (R1-25 P7, PR 195 review L5, PR 199 review M1). Dated by the later of
 * the reading place and the listen place, so a note last listened to sorts by when she listened; measured by the
 * further of the two, so a replay of the opening or of an earlier section never takes back how far she read. A listen
 * place stands at its section's heading block (a Listen section id is its level-1 heading's block id; '' is the note's
 * opening, its first block, which adds nothing to measure). `blockIds` are the places to measure from: the furthest
 * of them that the live version still has counts (`furthestFacts`), so a listen place on a heading a republish removed
 * falls back to the reading place. The reading place a listen save opens for reach is dated the epoch
 * (`ListenPlaceService`), so it never dates the note.
 */
export function latestPlaces(
  read: ReadonlyArray<{ topicSlug: string; blockId: string; at: Date }>,
  listened: ReadonlyArray<{ topicSlug: string; place: { sectionId: string; at: Date } }>,
): Array<{ topicSlug: string; blockIds: string[]; at: Date }> {
  const out = new Map<string, { topicSlug: string; blockIds: string[]; at: Date }>(read.map((p) => [p.topicSlug, { topicSlug: p.topicSlug, blockIds: [p.blockId], at: p.at }] as const));
  for (const { topicSlug, place } of listened) {
    const r = out.get(topicSlug);
    const blockIds = [...(r?.blockIds ?? []), ...(place.sectionId === '' || r?.blockIds.includes(place.sectionId) ? [] : [place.sectionId])];
    out.set(topicSlug, { topicSlug, blockIds, at: r && r.at >= place.at ? r.at : place.at });
  }
  return [...out.values()];
}

/**
 * One fact per note from facts asked once per place (`latestPlaces`' `blockIds`): the furthest place the live version
 * still has. A place on a block the live version dropped has no index and loses to any that remains.
 */
export function furthestFacts<F extends NoteFactsLike>(facts: readonly F[]): F[] {
  const out = new Map<string, F>();
  for (const f of facts) {
    const was = out.get(f.slug);
    if (!was || (f.blockIndex !== null && (was.blockIndex === null || f.blockIndex > was.blockIndex))) out.set(f.slug, f);
  }
  return [...out.values()];
}

/**
 * A note's place over the blocks `segment` sees (the reader's `visibleBlocks`: a doctor whose segment the note does not
 * serve sees them all). A place on a block their depth hides stands at the next one they see. Null on the first block.
 */
function placeOf(f: NoteFactsLike, segment: string | null): { fraction: number; place: ShelfPlace } | null {
  if (f.blockIndex === null) return null;
  const hidden = segment && f.segments.includes(segment) ? f.narrowed.filter((b) => !b.segments.includes(segment)).map((b) => b.index) : [];
  const seen = (index: number) => index - hidden.filter((h) => h < index).length;
  const at = seen(f.blockIndex);
  const blocks = f.blocks - hidden.length;
  if (at <= 0 || blocks <= 0) return null;
  const timed = f.sections.map((s) => ({ title: sectionName(s.title), minutes: s.minutes, start: seen(s.index) }));
  const read = sectionsRead(timed, at, blocks);
  const ahead = shareAhead(timed, at, blocks);
  return {
    fraction: 1 - ahead,
    place: { ahead, blocks, sections: timed.map((s, i) => ({ ...s, read: read[i]! })), stoppedAt: timed.filter((s) => s.start <= at).pop()?.title ?? null },
  };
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
  segment: string | null = null,
): ShelfNote[] {
  const done = new Map(finished.map((f) => [f.topicSlug, f.completedAt] as const));
  const placed = new Map(places.map((p) => [p.topicSlug, p.at] as const));
  const bySlug = new Map<string, CountedCheck[]>();
  for (const a of answers) bySlug.set(a.topicSlug, [...(bySlug.get(a.topicSlug) ?? []), a]);
  return facts.map((f) => {
    const correct = new Map(f.checks.map((c) => [c.id, c.correct] as const));
    const applies = (bySlug.get(f.slug) ?? []).filter((a) => correct.has(a.questionId) && (a.correctOption === null || a.correctOption === correct.get(a.questionId)));
    const at = placeOf(f, segment);
    return {
      slug: f.slug,
      finishedAt: done.get(f.slug) ?? null,
      readFraction: at?.fraction ?? null,
      place: at?.place ?? null,
      placedAt: placed.get(f.slug) ?? null,
      checksAnswered: applies.length,
      checksRight: applies.filter((a) => a.correct).length,
    };
  });
}
