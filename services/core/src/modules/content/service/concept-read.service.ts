import { Inject, Injectable } from '@nestjs/common';
import type { Span } from '@skillrx/contracts';
import { conceptSlugsOf } from '../domain/concepts';
import { CONCEPTS, type Concepts } from '../repository/concepts';
import { TOPICS, type Topics } from '../repository/topics';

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

/** A concept of a live note's read, with its home and the questions of live notes that name it. */
export interface NoteConcept {
  slug: string;
  home: ConceptHome;
  questions: Array<{ topic: string; questionId: string }>;
}

/** Concepts as other contexts read them (R1-20b): only those with a live home, as the note read lists them. */
@Injectable()
export class ConceptReadService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CONCEPTS) private readonly concepts: Concepts,
  ) {}

  /** The concepts the live note links or declares that have a live home, in the note read's order; null when it is not live. */
  async ofNote(topicSlug: string): Promise<NoteConcept[] | null> {
    const live = await this.topics.live(topicSlug);
    if (!live || !live.version.signOff) return null;
    const order = conceptSlugsOf(live.document);
    const homes = new Map((await this.homes(order)).map((h) => [h.slug, h] as const));
    const questions = await this.concepts.questions([...homes.keys()]);
    return order.flatMap((slug) => {
      const home = homes.get(slug);
      return home ? [{ slug, home, questions: questions.filter((q) => q.slug === slug).map(({ topic, questionId }) => ({ topic, questionId })) }] : [];
    });
  }

  /** The live homes of these concepts; one with none is left out. */
  async homes(slugs: readonly string[]): Promise<ConceptHome[]> {
    if (!slugs.length) return [];
    return (await this.concepts.homes([...new Set(slugs)])).map((h) => ({
      slug: h.slug,
      topic: h.topic,
      title: h.title,
      block: h.blockId,
      name: h.name,
      definition: h.definition,
      specialtyId: h.specialtyId,
    }));
  }
}
