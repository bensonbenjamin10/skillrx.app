import { Inject, Injectable } from '@nestjs/common';
import type { ConceptStanding } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { READING_GATE, type ReadingGate, type ReadingStep } from '../../../platform/reading';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { AnswerKeyService, ConceptReadService } from '../../content';
import { conceptRecord } from '../domain/concepts';
import { stillApplies } from '../domain/grading';
import type { AnswerKey } from '../domain/model';
import { furthestBlock } from '../domain/reach';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { CARDS, type Cards } from '../repository/cards';
import { POSITIONS, type Positions } from '../repository/positions';

const unique = (xs: readonly string[]): string[] => [...new Set(xs)];

/**
 * Her standing on each concept of a note (R1-20b, `TopicLearningState.concepts`): one row per concept the note read
 * lists (live homes only), in the same order. `missed` and `right` come from her counted answers to the live
 * questions naming it in any note; `carded` from her concept cards; `homeInYourBook` from the specialty she learns
 * on; `opensNow` from the reading gate's own rule at the home's block, without charging the meter.
 */
@Injectable()
export class ConceptStateService {
  constructor(
    @Inject(ConceptReadService) private readonly concepts: ConceptReadService,
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(POSITIONS) private readonly positions: Positions,
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(READING_GATE) private readonly gate: ReadingGate,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  /** The rows, or undefined when they cannot be read: the note's state is still served, its links read as new. */
  async of(doctorId: string, slug: string, now = new Date()): Promise<ConceptStanding[] | undefined> {
    try {
      return await this.read(doctorId, slug, now);
    } catch (e) {
      log.error('LEARNING_CONCEPTS_READ_FAILED', `topic ${slug}`, { error: e instanceof Error ? e.name : 'unknown' });
      return undefined;
    }
  }

  private async read(doctorId: string, slug: string, now: Date): Promise<ConceptStanding[]> {
    const concepts = await this.concepts.ofNote(slug);
    if (!concepts?.length) return [];
    const asked = unique(concepts.flatMap((c) => c.questions.map((q) => q.topic)));
    const homes = unique(concepts.map((c) => c.home.topic));
    const keys = new Map<string, AnswerKey | null>(await Promise.all(unique([...asked, ...homes]).map(async (t) => [t, await this.keys.liveKey(t)] as const)));
    const [carded, study, counted, places] = await Promise.all([
      this.cards.conceptsCarded(doctorId, concepts.map((c) => c.slug)),
      this.study.studyOf(doctorId),
      // Only answers that still apply to their note's live key count, as for the note's own marks.
      Promise.all(
        asked.map(async (t) => {
          const key = keys.get(t);
          return key ? stillApplies(key, await this.attempts.counted(doctorId, t)) : [];
        }),
      ),
      Promise.all(homes.map(async (t) => [t, await this.positions.find(doctorId, t)] as const)),
    ]);
    const placeOf = new Map(places);
    const answers = counted.flat();
    // A home whose key went missing meanwhile (withdrawn between the reads) does not open.
    const steps = concepts.map((c): ReadingStep | null => {
      const key = keys.get(c.home.topic);
      return key ? { topicSlug: c.home.topic, blockIds: key.blockIds, atBlockId: c.home.block, furthestBlockId: furthestBlock(key.blockIds, placeOf.get(c.home.topic) ?? null) } : null;
    });
    const open = await this.gate.opens(doctorId, steps.filter((s): s is ReadingStep => s !== null), now);
    let next = 0;
    return concepts.map((c, i) => ({
      slug: c.slug,
      ...conceptRecord(c.questions, answers),
      carded: carded.has(c.slug),
      homeInYourBook: c.home.specialtyId === study.specialtyId,
      opensNow: steps[i] ? open[next++]! : false,
    }));
  }
}
