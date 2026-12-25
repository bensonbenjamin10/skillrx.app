import { Inject, Injectable } from '@nestjs/common';
import type { TodayPage } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { LeadReadService } from '../../content';
import { ShelfService } from '../../learning';
import { standing } from '../domain/library';

/** The session's note as it lies open on Today (ADR-0045): its first words from content, her place in it from learning. */
@Injectable()
export class TodayPageService {
  constructor(
    @Inject(LeadReadService) private readonly leads: LeadReadService,
    @Inject(ShelfService) private readonly shelves: ShelfService,
  ) {}

  /** The page only dresses the session: any failure in it is null, never a failed Today. */
  async page(
    doctorId: string,
    topic: { slug: string; minutes: number; checks: number } | null,
    mine: { segment: string; finished: ReadonlyArray<{ topicSlug: string; completedAt: Date }> },
  ): Promise<TodayPage | null> {
    if (!topic) return null;
    try {
      const [lead, [note]] = await Promise.all([
        this.leads.lead(topic.slug, mine.segment),
        this.shelves.shelf(doctorId, { slugs: [topic.slug], finished: mine.finished, segment: mine.segment }),
      ]);
      const { minutesLeft } = standing(topic, topic.minutes, note, topic.slug);
      return { slug: topic.slug, lead: lead ?? [], left: minutesLeft === null ? null : { minutes: minutesLeft, section: note?.place?.stoppedAt ?? null } };
    } catch (e) {
      log.warn('PATH_TODAY_PAGE_FAILED', 'The open page of Today’s note could not be read; Today is sent without it', { error: e instanceof Error ? e.name : 'unknown' });
      return null;
    }
  }
}
