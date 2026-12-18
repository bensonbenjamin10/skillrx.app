import { Inject, Injectable } from '@nestjs/common';
import type { Block, Card, Question, Span } from '@skillrx/contracts';
import { depthIn, visibleAt } from '../domain/grounding-places';
import { TOPICS, type Topics } from '../repository/topics';

/**
 * What a live topic offers spaced recall (learning's cards, R1-07): its title, its blocks in reading order (the
 * learning context picks the card-worthy ones: pearl, mnemonic, trap), its questions (stem, options, answer, why),
 * the cards an editor or the pipeline wrote into the document, and the concepts it declares. The same note the reader
 * is served, so nothing here is a secret; it is read through this service so learning never reads content's tables.
 */
export interface CardMaterial {
  slug: string;
  version: number;
  title: string;
  blocks: Block[];
  questions: Question[];
  cards: Card[];
  /** The concepts this note declares as their home (R1-20b): a concept card shows its name and definition from here. */
  concepts: Array<{ slug: string; name: string; definition: Span[]; block: string }>;
}

@Injectable()
export class CardMaterialService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  /**
   * The live, signed-off version's material, or null (never published, withdrawn, unknown): as for the reader.
   * With `reader`: the note as that doctor's reader shows it at their depth (the one rule, `depthIn` and `visibleAt`),
   * so only its blocks and the written cards made from them are offered; her cards are made from this (R1-53) and
   * shown from it (R1-103). Questions are not hidden by depth, so all are offered. Without: the whole note (a card
   * made from her own answer is made from it).
   */
  async material(slug: string, reader?: { segment: string | null }): Promise<CardMaterial | null> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return null;
    const d = live.document;
    const concepts = (d.concepts ?? []).map((c) => ({ slug: c.slug, name: c.name, definition: c.definition, block: c.block }));
    const whole = { slug: live.slug, version: live.version.version, title: d.topic.title, blocks: d.blocks, questions: d.questions, cards: d.cards, concepts };
    const depth = reader ? depthIn(d.topic.segments, reader.segment) : null;
    if (!depth) return whole;
    const hidden = new Set(d.blocks.filter((b) => !visibleAt(b, depth)).map((b) => b.id));
    return { ...whole, blocks: d.blocks.filter((b) => !hidden.has(b.id)), cards: d.cards.filter((c) => !hidden.has(c.sourceBlockId)) };
  }

  /** Which of these topics are live and signed off, the same rule as `material` (recall filters its cards by it). */
  liveSlugs(slugs: readonly string[]): Promise<string[]> {
    return this.topics.liveSlugs(slugs);
  }
}
