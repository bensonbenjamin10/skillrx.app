import { Inject, Injectable } from '@nestjs/common';
import { dateInZone, type BookToc, type SegmentId } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { TopicMapService } from '../../content';
import { orderTopics, noteMinutes, type Finished, type MapTopic } from '../domain/planner';

/** A topic map's topics as the planner takes them, each with the date (in `tz`, the doctor's zone) and the moment it was first published. */
export function topicsOf(map: BookToc | null, tz = 'UTC'): MapTopic[] {
  if (!map) return [];
  return map.chapters.flatMap((c) =>
    c.topics.map((t) => ({
      slug: t.slug,
      title: t.title,
      chapter: { number: c.number, title: c.title },
      order: t.order,
      highYield: t.highYield,
      segments: t.segments,
      sections: t.sections,
      checks: t.checks,
      liveOn: t.liveSince ? dateInZone(new Date(t.liveSince), tz) : null,
      liveAt: t.liveSince && Number.isFinite(Date.parse(t.liveSince)) ? Date.parse(t.liveSince) : null,
    })),
  );
}

/** The doctor's finishes as the planner takes them: each on the doctor's date (in `tz`) and at its exact moment. */
export function finishesOf(rows: ReadonlyArray<{ topicSlug: string; completedAt: Date; readingSeconds: number | null }>, tz: string): Finished[] {
  return rows.map((f) => ({ slug: f.topicSlug, date: dateInZone(f.completedAt, tz), at: f.completedAt.getTime(), readingSeconds: f.readingSeconds }));
}

/**
 * The planner's inputs from other contexts: the live topic map of the doctor's textbook (content, through its
 * exported service) and the curriculum's planned pass. Never another context's tables.
 */
@Injectable()
export class PlanSources {
  constructor(
    @Inject(TopicMapService) private readonly maps: TopicMapService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {}

  /** The live topic map of the textbook the goal learns on; null when nothing is published for it. */
  map(specialtyId: string | null): Promise<BookToc | null> {
    return this.maps.liveMap(this.catalogue.learningSpecialtyId(specialtyId));
  }

  /** The live topics of the textbook the goal learns on, with their chapters. Empty when none is published. */
  async topics(specialtyId: string | null): Promise<MapTopic[]> {
    return topicsOf(await this.map(specialtyId));
  }

  /**
   * The length of one pass for the preview: the live notes' minutes at the doctor's depth, or the curriculum's planned
   * pass while the published notes add up to less (then `provisional`).
   */
  async pass(specialtyId: string | null, segment: SegmentId): Promise<{ minutes: number; provisional: boolean }> {
    const live = orderTopics(await this.topics(specialtyId), null).reduce((s, t) => s + noteMinutes(t, segment), 0);
    const planned = this.catalogue.plannedPassMinutes(specialtyId);
    return live >= planned ? { minutes: live, provisional: false } : { minutes: planned, provisional: true };
  }
}
