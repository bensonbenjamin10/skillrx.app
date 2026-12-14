import { Inject, Injectable } from '@nestjs/common';
import { type ConceptCheck, type ConceptPeek, conceptSpans, type TopicDocument } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { conceptCheck } from '../domain/concepts';
import { CONCEPTS, type Concepts } from '../repository/concepts';

/** The slugs a note declares or links, each once, declarations first, then links in reading order. */
const slugsOf = (doc: TopicDocument): string[] => [...new Set([...(doc.concepts ?? []).map((c) => c.slug), ...conceptSpans(doc).map((s) => s.slug)])];

/** Concepts as a note's reader and its admin see them (R1-20, ADR-0025). */
@Injectable()
export class ConceptsService {
  constructor(@Inject(CONCEPTS) private readonly concepts: Concepts) {}

  /** What the document does with concepts against the live notes now: validate, the draft, sign-off's early check. */
  async check(doc: TopicDocument): Promise<ConceptCheck> {
    const [homes, was] = await Promise.all([this.concepts.homes(slugsOf(doc)), this.concepts.declaredBy(doc.topic.slug)]);
    const keeps = new Set((doc.concepts ?? []).map((c) => c.slug));
    const linkedBy = await this.concepts.linkedBy(was.filter((s) => !keeps.has(s)), doc.topic.slug);
    return conceptCheck(doc, homes, was, linkedBy);
  }

  /** The note read's concepts: those the live note `topic` links or declares that have a live home, the same for every doctor. */
  async peeks(doc: TopicDocument, topic: string): Promise<ConceptPeek[]> {
    const order = slugsOf(doc);
    if (!order.length) return [];
    let found;
    try {
      found = await this.concepts.homes(order);
    } catch (e) {
      // The note is still read; only its links fall back to plain text.
      log.error('CONTENT_CONCEPTS_READ_FAILED', `topic ${topic}`, { error: e instanceof Error ? e.name : 'unknown' });
      return [];
    }
    const homes = new Map(found.map((h) => [h.slug, h] as const));
    return order.flatMap((slug) => {
      const h = homes.get(slug);
      return h ? [{ slug, name: h.name, definition: h.definition, home: { topic: h.topic, title: h.title, section: h.section, block: h.blockId }, here: h.topic === topic }] : [];
    });
  }
}
