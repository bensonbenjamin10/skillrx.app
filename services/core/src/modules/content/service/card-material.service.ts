import { Inject, Injectable } from '@nestjs/common';
import type { Block, Card, Question } from '@skillrx/contracts';
import { TOPICS, type Topics } from '../repository/topics';

/**
 * What a live topic offers spaced recall (learning's cards, R1-07): its title, its blocks in reading order (the
 * learning context picks the card-worthy ones: pearl, mnemonic, trap), its questions (stem, options, answer, why) and
 * the cards an editor or the pipeline wrote into the document. The same note the reader is served, so nothing here is
 * a secret; it is read through this service so learning never reads content's tables.
 */
export interface CardMaterial {
  slug: string;
  version: number;
  title: string;
  blocks: Block[];
  questions: Question[];
  cards: Card[];
}

@Injectable()
export class CardMaterialService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  /** The live, signed-off version's material, or null (never published, withdrawn, unknown): as for the reader. */
  async material(slug: string): Promise<CardMaterial | null> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return null;
    const d = live.document;
    return { slug: live.slug, version: live.version.version, title: d.topic.title, blocks: d.blocks, questions: d.questions, cards: d.cards };
  }

  /** Which of these topics are live and signed off, the same rule as `material` (recall filters its cards by it). */
  liveSlugs(slugs: readonly string[]): Promise<string[]> {
    return this.topics.liveSlugs(slugs);
  }
}
