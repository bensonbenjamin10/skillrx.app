import { Inject, Injectable } from '@nestjs/common';
import { readingDate, type BookMap, type SegmentId } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { TopicMapService } from '../../content';
import { joinBooks, type PlanMap } from '../domain/plan-map';
import { noteMinutes, type Finished, type MapTopic } from '../domain/planner';

/** The moment a note was first published; NaN when there is none or it cannot be read. */
const liveAt = (since: string | null | undefined): number => (since ? Date.parse(since) : Number.NaN);

/** A topic map's topics as the planner takes them, each with the reading day (in `tz`, the doctor's zone; it turns at 4 am) and the moment it was first published. */
export function topicsOf(map: PlanMap | null, tz = 'UTC'): MapTopic[] {
  if (!map) return [];
  return map.chapters.flatMap((c) =>
    c.topics.map((t) => ({
      slug: t.slug,
      title: t.title,
      chapter: { number: c.number, title: c.title, ...(c.bookAt ? { bookAt: c.bookAt } : {}) },
      order: t.order,
      highYield: t.highYield,
      segments: t.segments,
      sections: t.sections,
      checks: t.checks,
      // A date that cannot be read counts as "always there".
      liveOn: Number.isFinite(liveAt(t.liveSince)) ? readingDate(new Date(liveAt(t.liveSince)), tz) : null,
      liveAt: Number.isFinite(liveAt(t.liveSince)) ? liveAt(t.liveSince) : null,
    })),
  );
}

/** The doctor's finishes as the planner takes them: each on the doctor's reading day (in `tz`) and at its exact moment. */
export function finishesOf(rows: ReadonlyArray<{ topicSlug: string; completedAt: Date; readingSeconds: number | null }>, tz: string): Finished[] {
  return rows.map((f) => ({ slug: f.topicSlug, date: readingDate(f.completedAt, tz), at: f.completedAt.getTime(), readingSeconds: f.readingSeconds }));
}

/** One pass over `topics` at a stage's depth, or the `planned` pass while the live notes add up to less (`provisional`). */
export function passOf(topics: readonly MapTopic[], segment: SegmentId, planned: number): { minutes: number; provisional: boolean } {
  const live = topics.reduce((s, t) => s + noteMinutes(t, segment), 0);
  return live >= planned ? { minutes: live, provisional: false } : { minutes: planned, provisional: true };
}

/**
 * The planner's inputs from other contexts: the live topic maps of the doctor's textbooks (content, through its
 * exported service) and the curriculum's planned pass. Never another context's tables.
 */
@Injectable()
export class PlanSources {
  constructor(
    @Inject(TopicMapService) private readonly maps: TopicMapService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {}

  /** The live topic map of the textbooks the goal learns on, as one; null when nothing is published for it. */
  async map(specialtyId: string | null): Promise<PlanMap | null> {
    return joinBooks(await this.maps.liveMaps(this.catalogue.learningSpecialtyId(specialtyId)));
  }

  /** The same textbooks, whole: their parts and sections and every chapter (the Library at full-book scale). */
  books(specialtyId: string | null): Promise<BookMap[]> {
    return this.maps.liveBooks(this.catalogue.learningSpecialtyId(specialtyId));
  }

  /** How many live notes each specialty has; a specialty with none is left out. */
  liveCounts(): Promise<Map<string, number>> {
    return this.maps.liveCounts();
  }

  /** The specialty of a book with live notes, by the book's slug; null for any other slug. */
  specialtyOfBook(slug: string): Promise<string | null> {
    return this.maps.specialtyOfBook(slug);
  }

  /** The live topics of the textbooks the goal learns on, with their chapters. Empty when none is published. */
  async topics(specialtyId: string | null): Promise<MapTopic[]> {
    return topicsOf(await this.map(specialtyId));
  }

  /**
   * The length of one pass for the preview: the live notes' minutes at the doctor's depth, or the curriculum's planned
   * pass while the published notes add up to less (then `provisional`).
   */
  async pass(specialtyId: string | null, segment: SegmentId): Promise<{ minutes: number; provisional: boolean }> {
    return passOf(await this.topics(specialtyId), segment, this.catalogue.plannedPassMinutes(specialtyId));
  }
}
