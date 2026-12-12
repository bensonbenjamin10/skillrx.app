import { Inject, Injectable } from '@nestjs/common';
import { AnswerKeyService } from '../../content';
import { shelfOf, type ShelfNote } from '../domain/shelf';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { POSITIONS, type Positions } from '../repository/positions';
import { PROGRESS, type Progress } from '../repository/progress';

export type { ShelfNote };

/**
 * The doctor's state in every live note they touched (finished, how far in, checks right), for the Library and the
 * Path (R1-36). At most four queries whatever the number of notes: finishes, places and counted answers here, and the notes'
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

  /**
   * `only.slugs`: the notes the caller is showing (a book's); others the doctor touched are left out, so content is
   * asked about no more notes than the page lists. `only.finished`: the doctor's finishes, when the caller has
   * already read them (path does, for the planner), so they are not read twice.
   */
  async shelf(doctorId: string, only: { slugs?: readonly string[]; finished?: ReadonlyArray<{ topicSlug: string; completedAt: Date }> } = {}): Promise<ShelfNote[]> {
    const [finished, places, answers] = await Promise.all([only.finished ?? this.progress.completions(doctorId), this.positions.places(doctorId), this.attempts.countedChecks(doctorId)]);
    const place = new Map(places.map((p) => [p.topicSlug, p.blockId] as const));
    const touched = new Set([...finished.map((f) => f.topicSlug), ...place.keys(), ...answers.map((a) => a.topicSlug)]);
    const shown = only.slugs ? only.slugs.filter((s) => touched.has(s)) : [...touched];
    const facts = await this.keys.noteFacts(shown.map((slug) => ({ slug, blockId: place.get(slug) ?? null })));
    return shelfOf(facts, finished, answers, places);
  }
}
