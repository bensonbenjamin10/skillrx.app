import { Inject, Injectable } from '@nestjs/common';
import type { ReadingPlaces } from '../../../platform/reading';
import { reachIn } from '../domain/reach';
import { POSITIONS, type Positions } from '../repository/positions';

/**
 * The furthest block a doctor reached in a topic, for the meter (bound to READING_PLACES at the composition root): a
 * beat that uses up the day records its stop no later than one block past it. Falls back to the saved block on rows
 * saved before reach was kept.
 */
@Injectable()
export class ReadingPlaceService implements ReadingPlaces {
  constructor(@Inject(POSITIONS) private readonly positions: Positions) {}

  async furthestBlockId(doctorId: string, topicSlug: string, blockIds: readonly string[]): Promise<string | null> {
    const p = await this.positions.find(doctorId, topicSlug);
    const r = reachIn(blockIds, p?.furthestBlockId ?? null, p?.blockId ?? null, null);
    return r.index < 0 ? null : blockIds[r.index]!;
  }
}
