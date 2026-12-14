import { Inject, Injectable } from '@nestjs/common';
import { addDays, type ConceptCardMade } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_ZONES, type DoctorZones } from '../../../platform/zones';
import { CardMaterialService, ConceptReadService } from '../../content';
import { faceOf, PRIORITY } from '../domain/cards';
import { readingDate } from '../domain/recall';
import { CARDS, type Cards } from '../repository/cards';

/**
 * Save as card and Undo on a concept's peek (R1-20b). The one card a doctor makes herself: once per concept, kept with
 * the concept's live home note (`topic_slug`), shown in recall from the home's declaration while it declares it, else
 * from the faces saved with it. Priority "note", first due on her next reading day. Recall is free: the meter is
 * never asked. A concept with no live home cannot be saved (NOT_FOUND).
 */
@Injectable()
export class ConceptCardsService {
  constructor(
    @Inject(ConceptReadService) private readonly concepts: ConceptReadService,
    @Inject(CardMaterialService) private readonly material: CardMaterialService,
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(DOCTOR_ZONES) private readonly zones: DoctorZones,
  ) {}

  async save(doctorId: string, slug: string, now = new Date()): Promise<ConceptCardMade> {
    const [home] = await this.concepts.homes([slug]);
    // The home note as signed: its version and its declaration (gone between the two reads reads as no home).
    const m = home ? await this.material.material(home.topic) : null;
    const face = m && faceOf(m, { kind: 'concept', id: slug });
    if (!home || !m || !face) throw new AppError('NOT_FOUND', 'This concept is not taught in a live note.');
    const dueOn = addDays(readingDate(now, await this.zones.zoneOf(doctorId)), 1);
    const r = await this.cards.saveConcept({ doctorId, topicSlug: home.topic, topicVersion: m.version, sourceKind: 'concept', sourceId: slug, priority: PRIORITY.note, front: face.front, back: face.back, picked: null, sure: null, correctOption: null, optionKeys: null, pickedText: null, blockType: null, dueOn });
    if (r.created) log.info('LEARNING_CONCEPT_CARD_MADE', 'a doctor saved a concept as a card');
    return { cardId: r.id, created: r.created };
  }

  /** Undo a Save: only her concept card, never used. Another doctor's card or none: NOT_FOUND; else CONFLICT. */
  async undo(doctorId: string, cardId: string): Promise<void> {
    const r = await this.cards.undoConcept(doctorId, cardId);
    if (r === 'notFound') throw new AppError('NOT_FOUND', 'That card was not found.');
    if (r === 'notConcept') throw new AppError('CONFLICT', 'Only a card you saved from a concept can be undone. You can set it aside.');
    if (r === 'used') throw new AppError('CONFLICT', 'This card is already in your recall. You can set it aside.');
    log.info('LEARNING_CONCEPT_CARD_UNDONE', 'a doctor undid a concept card');
  }
}
