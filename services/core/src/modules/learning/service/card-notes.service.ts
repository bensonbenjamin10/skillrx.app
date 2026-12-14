import { Inject, Injectable } from '@nestjs/common';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { CardMaterialService } from '../../content';
import type { CardMaterial } from '../domain/cards';

/** Reads the live note behind a card for one doctor: null when the note is not live. */
export type NoteReader = (slug: string) => Promise<CardMaterial | null>;

/**
 * The live note behind a doctor's cards, as her reader shows it at her depth (R1-53, R1-103): her depth's blocks and
 * the written cards made from them, through content's CardMaterialService with her segment from the DOCTOR_STUDY port.
 * Her cards are made from it and shown from it, so a card never draws on a block, or names a heading, that the note
 * keeps for other doctors. A card whose source her depth hides (made before this rule, or at a depth she has left)
 * shows the faces stored when it was made, as a card whose source left the note does (`cardView`).
 */
@Injectable()
export class CardNotesService {
  constructor(
    @Inject(CardMaterialService) private readonly material: CardMaterialService,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  /** A reader for one request: her depth is read once, and each note once, however many of her cards ask. */
  reader(doctorId: string): NoteReader {
    let depth: Promise<{ segment: string | null }> | undefined;
    const notes = new Map<string, Promise<CardMaterial | null>>();
    return (slug) => {
      depth ??= this.study.studyOf(doctorId).then((s) => ({ segment: s.segment }));
      if (!notes.has(slug)) notes.set(slug, depth.then((d) => this.material.material(slug, d)));
      return notes.get(slug)!;
    };
  }
}
