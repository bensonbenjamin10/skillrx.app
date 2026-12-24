import { Inject, Injectable } from '@nestjs/common';
import { AnswerKeyService } from '../../content';
import { furthestFacts, latestPlaces, shelfOf, type ShelfNote } from '../domain/shelf';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { LISTEN_PLACES, type ListenPlaces } from '../repository/listen-places';
import { POSITIONS, type Positions } from '../repository/positions';
import { PROGRESS, type Progress } from '../repository/progress';

export type { ShelfNote };

/**
 * The doctor's state in every live note they touched (finished, how far in, checks right), for the Library and the
 * Path (R1-36). At most five queries whatever the number of notes: finishes, reading and listen places and counted
 * answers here, and the notes' facts from content (through its service, worked out in the database). Read only. A note
 * last listened to is dated by the listen; how far in is the further of the two places (R1-25 P7, `latestPlaces`).
 */
@Injectable()
export class ShelfService {
  constructor(
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(PROGRESS) private readonly progress: Progress,
    @Inject(POSITIONS) private readonly positions: Positions,
    @Inject(LISTEN_PLACES) private readonly listens: ListenPlaces,
  ) {}

  /**
   * `only.slugs`: the notes the caller is showing (a book's); others the doctor touched are left out, so content is
   * asked about no more notes than the page lists. `only.finished`: the doctor's finishes, when the caller has
   * already read them (path does, for the planner), so they are not read twice. `only.segment`: the doctor's depth, whose
   * blocks the place in each note is measured over (as the reader's).
   */
  async shelf(doctorId: string, only: { slugs?: readonly string[]; finished?: ReadonlyArray<{ topicSlug: string; completedAt: Date }>; segment?: string | null } = {}): Promise<ShelfNote[]> {
    const [finished, read, listened, answers] = await Promise.all([
      only.finished ?? this.progress.completions(doctorId),
      this.positions.places(doctorId),
      this.listens.all(doctorId),
      this.attempts.countedChecks(doctorId),
    ]);
    const places = latestPlaces(read, listened);
    const place = new Map(places.map((p) => [p.topicSlug, p.blockIds] as const));
    const touched = new Set([...finished.map((f) => f.topicSlug), ...place.keys(), ...answers.map((a) => a.topicSlug)]);
    const shown = only.slugs ? only.slugs.filter((s) => touched.has(s)) : [...touched];
    // One ask per place (at most two a note, still one query): the further one the live version has counts (review M1).
    const asks = shown.flatMap((slug): Array<{ slug: string; blockId: string | null }> => {
      const ids = place.get(slug) ?? [];
      return ids.length ? ids.map((blockId) => ({ slug, blockId })) : [{ slug, blockId: null }];
    });
    const facts = furthestFacts(await this.keys.noteFacts(asks));
    return shelfOf(facts, finished, answers, places, only.segment ?? null);
  }
}
