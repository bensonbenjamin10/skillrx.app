import { Inject, Injectable } from '@nestjs/common';
import type { Span } from '@skillrx/contracts';
import { CONCEPTS, type Concepts, type LiveHome } from '../repository/concepts';

/** A concept's live home, as learning needs it: Save as card, the card's faces, "in her book" and "opens now". */
export interface ConceptHome {
  slug: string;
  /** The home note's slug and title. */
  topic: string;
  title: string;
  block: string;
  name: string;
  definition: Span[];
  specialtyId: string;
}

const homeOf = (h: LiveHome): ConceptHome => ({ slug: h.slug, topic: h.topic, title: h.title, block: h.blockId, name: h.name, definition: h.definition, specialtyId: h.specialtyId });

/** A concept of a live note's read, with its home and the questions of live notes that name it. */
export interface NoteConcept {
  slug: string;
  home: ConceptHome;
  /** With the right option as signed (null on rows written before it was stored). */
  questions: Array<{ topic: string; questionId: string; correct: string | null }>;
}

/** Concepts as other contexts read them (R1-20b): only those with a live home, as the note read lists them. */
@Injectable()
export class ConceptReadService {
  constructor(@Inject(CONCEPTS) private readonly concepts: Concepts) {}

  /**
   * The concepts the live note links or declares that have a live home, by slug; none when it is not live. Read from the
   * rows written at sign-off (two queries, no document read): a learner's topic state asks it on every note open.
   */
  async ofNote(topicSlug: string): Promise<NoteConcept[]> {
    const homes = (await this.concepts.ofTopic(topicSlug)).map(homeOf);
    const questions = await this.concepts.questions(homes.map((h) => h.slug));
    return homes.map((home) => ({ slug: home.slug, home, questions: questions.filter((q) => q.slug === home.slug).map(({ topic, questionId, correct }) => ({ topic, questionId, correct })) }));
  }

  /** The live homes of these concepts; one with none is left out. */
  async homes(slugs: readonly string[]): Promise<ConceptHome[]> {
    if (!slugs.length) return [];
    return (await this.concepts.homes([...new Set(slugs)])).map(homeOf);
  }
}
