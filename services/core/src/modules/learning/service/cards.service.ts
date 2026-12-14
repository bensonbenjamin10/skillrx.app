import { Inject, Injectable } from '@nestjs/common';
import { addDays, type Confidence, type OptionKey } from '@skillrx/contracts';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { DOCTOR_ZONES, type DoctorZones } from '../../../platform/zones';
import { log } from '../../../platform/log';
import { CardMaterialService } from '../../content';
import { faceOf, originOfAnswer, PRIORITY, topicCards } from '../domain/cards';
import { readingDate } from '../domain/recall';
import { CARDS, type Cards } from '../repository/cards';

/** A counted answer, as the card maker needs it. */
export interface AnsweredQuestion {
  questionId: string;
  chosen: OptionKey;
  confidence: Confidence;
  correct: boolean;
  counted: boolean;
}

/**
 * Cards without effort (canon 07 part 7): the server makes them, the doctor never does. From a counted answer that
 * was wrong or a guess, at once; from a finished topic, its written cards and its pearls, mnemonics and traps. Each is
 * made once per doctor and source (a retry or a replay makes nothing new) and is first due on the doctor's next
 * reading day. Material is read from the live version through content's CardMaterialService; a finished topic's, as
 * her reader shows the note at her depth (the DOCTOR_STUDY port).
 */
@Injectable()
export class CardsService {
  constructor(
    @Inject(CardMaterialService) private readonly material: CardMaterialService,
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(DOCTOR_ZONES) private readonly zones: DoctorZones,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  /** A counted answer that was wrong, or right on a guess, makes (or strengthens) the question's card. */
  async fromAnswer(doctorId: string, slug: string, a: AnsweredQuestion, now = new Date()): Promise<void> {
    const origin = a.counted ? originOfAnswer(a.correct, a.confidence) : null;
    if (!origin) return;
    const m = await this.material.material(slug);
    const sure = a.confidence === 'sure';
    const face = m && faceOf(m, { kind: 'question', id: a.questionId }, a.chosen, sure);
    const q = m?.questions.find((x) => x.id === a.questionId);
    if (!m || !face || !q) return;
    const dueOn = await this.firstDue(doctorId, now);
    // The key it was made against and the pick's text are pinned, so a later change of the key is noticed (review M3).
    const pin = { correctOption: q.correct, optionKeys: q.options.map((o) => o.key), pickedText: face.youPicked?.text ?? null };
    await this.cards.make({ doctorId, topicSlug: slug, topicVersion: m.version, sourceKind: 'question', sourceId: a.questionId, priority: PRIORITY[origin], front: face.front, back: face.back, picked: a.chosen, sure, ...pin, dueOn });
    log.info('LEARNING_CARD_MADE', 'a card was made from an answer', { origin });
  }

  /**
   * A finished topic makes its cards: the note's written cards, then each pearl, mnemonic and trap no card covers.
   * Only from what her reader shows at her depth: a block the note keeps for other doctors makes her no card (R1-53).
   */
  async fromTopic(doctorId: string, slug: string, now = new Date()): Promise<void> {
    const m = await this.material.material(slug, { segment: (await this.study.studyOf(doctorId)).segment });
    if (!m) return;
    const dueOn = await this.firstDue(doctorId, now);
    for (const { source, face } of topicCards(m))
      await this.cards.make({ doctorId, topicSlug: slug, topicVersion: m.version, sourceKind: source.kind, sourceId: source.id, priority: PRIORITY.note, front: face.front, back: face.back, picked: null, sure: null, correctOption: null, optionKeys: null, pickedText: null, dueOn });
  }

  /** A new card is first due on the doctor's next reading day: recall is of yesterday's blocks (canon 07 part 7). */
  private async firstDue(doctorId: string, now: Date): Promise<string> {
    return addDays(readingDate(now, await this.zones.zoneOf(doctorId)), 1);
  }
}
