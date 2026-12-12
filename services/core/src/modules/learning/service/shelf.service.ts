import { Inject, Injectable } from '@nestjs/common';
import { AnswerKeyService } from '../../content';
import { shelfOf, type ShelfNote } from '../domain/shelf';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { POSITIONS, type Positions } from '../repository/positions';
import { PROGRESS, type Progress } from '../repository/progress';

export type { ShelfNote };

/**
 * The doctor's state in every live note they touched (finished, how far in, checks right), for the Library and the
 * Path (R1-36). Four queries whatever the number of notes: finishes, places and counted answers here, and the notes'
 * facts from content (through its service, worked out in the database). Read only.
 */
@Injectable()
export class ShelfService {
  constructor(
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(PROGRESS) private readonly progress: Progress,
    @Inject(POSITIONS) private readonly positions: Positions,
  ) {}

  async shelf(doctorId: string): Promise<ShelfNote[]> {
    const [finished, places, answers] = await Promise.all([this.progress.completions(doctorId), this.positions.places(doctorId), this.attempts.countedChecks(doctorId)]);
    const place = new Map(places.map((p) => [p.topicSlug, p.blockId] as const));
    const slugs = new Set([...finished.map((f) => f.topicSlug), ...place.keys(), ...answers.map((a) => a.topicSlug)]);
    const facts = await this.keys.noteFacts([...slugs].map((slug) => ({ slug, blockId: place.get(slug) ?? null })));
    return shelfOf(facts, finished, answers, places);
  }
}
