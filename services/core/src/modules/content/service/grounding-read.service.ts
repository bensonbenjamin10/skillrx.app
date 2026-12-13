import { Inject, Injectable } from '@nestjs/common';
import type { Block, SegmentId } from '@skillrx/contracts';
import { checkFor, depthIn, locate, type MediaFacts, mediaFacts, partOrder, type Place, type Selection, selectedLine, visibleAt } from '../domain/grounding-places';
import { liveOf } from '../domain/model';
import { passagesOf } from '../domain/passages';
import { TOPICS, type Topics } from '../repository/topics';
import { type QueryVector, SearchReadService, type SearchScope } from './search-read.service';

/** Characters of the open note Rx is given at most (about 6k tokens); the selected line and its neighbours come first. */
const OPEN_NOTE_CHARS = 24_000;
/** Blocks either side of the selected one that come before the rest of the note. */
const NEIGHBOURS = 3;
/** Blocks of the doctor's other notes, found by the same search as Search (each with every row of it that was found). */
const OTHER_NOTES = 8;
const SEARCH_WIDE = 12;

/** One passage Rx may answer from, with what the answer needs to point back at it. */
export interface GroundingPassage {
  topic: { slug: string; title: string };
  /** From the note the doctor has open: only these can carry marks, labels and clips. */
  open: boolean;
  block: string;
  part: string | null;
  blockType: string;
  /** "Diagnosis › Duke criteria", or null above the first heading. */
  section: string | null;
  text: string;
  /** The line the doctor selected. */
  selected: boolean;
  media: MediaFacts | null;
}

export interface Grounding {
  /** The open note and the version answered from; null when asked of all notes. */
  topic: { slug: string; title: string; version: number } | null;
  passages: GroundingPassage[];
  /**
   * The exact words the doctor selected, when they are less than a whole passage (an item of a list, a cell, some
   * words of a paragraph), cut from the note here; null for a whole block.
   */
  selectedLine: string | null;
  /** The search for passages of the doctor's notes could not be run at all (not: it found nothing). */
  searchFailed: boolean;
  check: { questionId: string; block: string } | null;
  /** The exact place of a quote in a block of the open note (for a mark); null: no such block. */
  place(block: string, part: string | null, quote: string | null): Place | null;
}

/**
 * What Rx reads to answer (R1-21, ADR-0014 §6), for learning's Ask Rx: the open note's live version in the doctor's
 * depth, the selected line first, then passages of their other notes found by search. Only live, signed-off notes;
 * never a question's options or a case's reveals (the index's own cut). Learning never reads content's tables.
 */
@Injectable()
export class GroundingReadService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(SearchReadService) private readonly search: SearchReadService,
  ) {}

  /** Null: the topic is not live, or the anchor is not a block, part, cell or range this doctor is shown in it. */
  async gather(
    scope: SearchScope,
    at: ({ topic: string; block: string | null } & Selection) | null,
    question: string,
    vector: QueryVector | null,
    /** Asked of all notes and nothing found: searched again with these words (a follow-up falls back to the question before it). */
    orElse: { question: string; vector: QueryVector | null } | null = null,
  ): Promise<Grounding | null> {
    if (!at) {
      let found = await this.search.passages(scope, question, vector, SEARCH_WIDE, null);
      if (orElse && found.hits.length === 0 && !found.failed) found = await this.search.passages(scope, orElse.question, orElse.vector, SEARCH_WIDE, null);
      return { topic: null, passages: found.hits.map((h) => other(h)), selectedLine: null, searchFailed: found.failed, check: null, place: () => null };
    }
    const open = await this.open(scope.segment, at);
    if (!open) return null;
    // The open note answers on its own: a failed search of the other notes only narrows what Rx reads.
    const others = (await this.search.passages(scope, question, vector, OTHER_NOTES, open.topic!.slug)).hits.map((h) => other(h));
    return { ...open, passages: [...open.passages, ...others] };
  }

  /**
   * The open note alone, read at a depth: the selected line first, then its neighbours, then the rest. No search of
   * other notes, so no embedding is needed: what the website's demo reads (ADR-0021). Null as `gather`.
   */
  async open(segment: SegmentId | null, at: { topic: string; block: string | null } & Selection): Promise<Grounding | null> {
    const live = await this.topics.live(at.topic);
    if (!live || !live.version.signOff) return null;
    const doc = live.document;
    const blocks = new Map<string, Block>(doc.blocks.map((b) => [b.id, b]));
    // The depth in THIS note. A search of the other notes keeps the doctor's own scope: each note there is cut by its
    // own served segments, in the query.
    const depth = depthIn(doc.topic.segments, segment);
    const shown = doc.blocks.filter((b) => visibleAt(b, depth));
    const index = new Map(shown.map((b, i) => [b.id, i]));
    if (at.block !== null && !index.has(at.block)) return null;
    const cut = at.block === null ? { ok: true as const, line: null } : selectedLine(blocks.get(at.block)!, at);
    if (!cut.ok) return null;
    const topic = { slug: live.slug, title: doc.topic.title };
    const mine: GroundingPassage[] = passagesOf(doc)
      .filter((p) => p.kind === 'block' && index.has(p.anchorId))
      .map((p) => ({ topic, open: true, block: p.anchorId, part: p.part, blockType: p.blockType, section: p.section, text: p.text, selected: false, media: mediaFacts(blocks.get(p.anchorId)!) }));
    if (at.block !== null) select(mine, blocks.get(at.block)!, at.part);
    const centre = at.block === null ? 0 : index.get(at.block)!;
    const near = (p: GroundingPassage) => Math.abs(index.get(p.block)! - centre);
    const ordered = at.block === null ? mine : [...mine.filter((p) => p.selected), ...mine.filter((p) => !p.selected && near(p) <= NEIGHBOURS), ...mine.filter((p) => !p.selected && near(p) > NEIGHBOURS)];
    const passages: GroundingPassage[] = [];
    let used = 0;
    for (const p of ordered) {
      if (used + p.text.length > OPEN_NOTE_CHARS) break;
      passages.push(p);
      used += p.text.length;
    }
    return {
      topic: { ...topic, version: live.version.version },
      passages,
      selectedLine: cut.line,
      searchFailed: false,
      check: at.block === null ? null : checkFor(doc, at.block, depth),
      place: (block, part, quote) => (blocks.has(block) ? locate(blocks.get(block)!, part, quote) : null),
    };
  }

  /** The live version's number, or null when the note is no longer live (an answer's marks are then withheld). */
  async liveVersion(slug: string): Promise<number | null> {
    return liveOf(await this.topics.find(slug))?.version ?? null;
  }
}

const other = (h: { topicSlug: string; topicTitle: string; anchorId: string; part: string | null; blockType: string; section: string | null; text: string }): GroundingPassage => ({
  topic: { slug: h.topicSlug, title: h.topicTitle },
  open: false,
  block: h.anchorId,
  part: h.part,
  blockType: h.blockType,
  section: h.section,
  text: h.text,
  selected: false,
  media: null,
});

/**
 * Marks the passages of the selected block that hold the selection: the row's own passage; for a list, summary or
 * algorithm (cut into groups that start at their first item) the group the item is in; otherwise every passage of
 * the block.
 */
function select(passages: GroundingPassage[], block: Block, part: string | null): void {
  const own = passages.filter((p) => p.block === block.id);
  const order = partOrder(block);
  const at = part === null ? -1 : order.indexOf(part);
  let holder: GroundingPassage | null = null;
  if (at >= 0) for (const p of own) if (p.part !== null && order.indexOf(p.part) >= 0 && order.indexOf(p.part) <= at) holder = p;
  // A long row or group is cut into several passages that share its part: all of them are the selection.
  for (const p of own) p.selected = holder === null || p.part === holder.part;
}
