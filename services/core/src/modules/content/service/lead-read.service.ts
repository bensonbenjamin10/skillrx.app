import { Inject, Injectable } from '@nestjs/common';
import { type LeadRun, leadOf } from '../domain/lead';
import { TOPICS, type Topics } from '../repository/topics';

export type { LeadRun };

/**
 * A live note's first words, for the page that lies open on Today (ADR-0045). A sentence or two, not a reading of the
 * note, so the meter is not asked. Never a draft: null when the note is not live and signed off.
 */
@Injectable()
export class LeadReadService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  async lead(slug: string, segment: string | null): Promise<LeadRun[] | null> {
    const live = await this.topics.live(slug);
    return live?.version.signOff ? leadOf(live.document, segment) : null;
  }
}
