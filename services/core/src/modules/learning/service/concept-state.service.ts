import { Inject, Injectable } from '@nestjs/common';
import type { ConceptStanding } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { READING_GATE, type ReadingGate, type ReadingStep } from '../../../platform/reading';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { AnswerKeyService, ConceptReadService, type NoteConcept } from '../../content';
import { conceptRecord } from '../domain/concepts';
import { furthestBlock } from '../domain/reach';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { CARDS, type Cards } from '../repository/cards';
import { POSITIONS, type Positions } from '../repository/positions';

const unique = (xs: readonly string[]): string[] => [...new Set(xs)];

/**
 * Her standing on each concept of a note (R1-20b, `TopicLearningState.concepts`): one row per concept the note read
 * lists (live homes only), by slug. `missed` and `right` come from her counted answers to the live questions naming
 * it in any note; `carded` from her concept card kept with its current home; `homeInYourBook` from the specialty she
 * learns on; `opensNow` from the reading gate's own rule at the home's block, without charging the meter.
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
      log.error('LEARNING_CONCEPTS_READ_FAILED', `topic ${slug}: ${e instanceof Error ? e.message.slice(0, 200) : 'unknown'}`, { error: e instanceof Error ? e.name : 'unknown' });
      return undefined;
    }
  }

  /**
   * A few queries whatever the number of concepts or notes (it runs on every note open): the note's concepts and
   * their questions from content's rows, her answers in those notes in one read, her concept cards, her subject, and
   * the meter once. Only a doctor at today's limit costs more: then each home note's blocks and her place in it.
   */
  private async read(doctorId: string, slug: string, now: Date): Promise<ConceptStanding[]> {
    const concepts = await this.concepts.ofNote(slug);
    if (!concepts.length) return [];
    const asked = unique(concepts.flatMap((c) => c.questions.map((q) => q.topic)));
    const [carded, study, counted, everywhere] = await Promise.all([
      this.cards.conceptsCarded(doctorId, concepts.map((c) => c.slug)),
      this.study.studyOf(doctorId),
      this.attempts.countedIn(doctorId, asked),
      this.gate.openEverywhere(doctorId, now),
    ]);
    const opens = everywhere ? concepts.map(() => true) : await this.opensAtHomes(doctorId, concepts, now);
    return concepts.map((c, i) => ({
      slug: c.slug,
      ...conceptRecord(c.questions, counted),
      // Only a card kept with its current home is asked in recall: after the home moves, the peek offers Save again.
      carded: carded.get(c.slug) === c.home.topic,
      homeInYourBook: c.home.specialtyId === study.specialtyId,
      opensNow: opens[i]!,
    }));
  }

  /** At today's limit: would the reading gate let her record a place at each home's block (no charge)? */
  private async opensAtHomes(doctorId: string, concepts: readonly NoteConcept[], now: Date): Promise<boolean[]> {
    const homes = unique(concepts.map((c) => c.home.topic));
    const known = new Map(
      await Promise.all(homes.map(async (t) => [t, await Promise.all([this.keys.liveKey(t), this.positions.find(doctorId, t)])] as const)),
    );
    // A home whose key went missing meanwhile (withdrawn between the reads) does not open.
    const steps = concepts.map((c): ReadingStep | null => {
      const [key, place] = known.get(c.home.topic) ?? [null, null];
      return key ? { topicSlug: c.home.topic, blockIds: key.blockIds, atBlockId: c.home.block, furthestBlockId: furthestBlock(key.blockIds, place) } : null;
    });
    const open = await this.gate.opens(doctorId, steps.filter((x): x is ReadingStep => x !== null), now);
    let next = 0;
    return steps.map((x) => (x ? open[next++]! : false));
  }
}
