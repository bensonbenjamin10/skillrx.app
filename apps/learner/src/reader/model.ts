import type { Block, Question, Span, TopicRead } from '@skillrx/contracts';

/**
 * The doctor's depth (canon 07 part 8): a block that names segments shows only for those. A doctor whose segment the
 * topic does not serve reads every block: the reader never hides teaching it has no lens for.
 */
export function visibleBlocks(topic: TopicRead, segment: string | null): Block[] {
  const serves = !!segment && topic.topic.segments.some((s) => s.segment === segment);
  if (!serves) return topic.blocks;
  return topic.blocks.filter((b) => !b.segments || b.segments.includes(segment as never));
}

/** Minutes for this doctor's depth: their segment's estimate, or the first one the topic gives. */
export function topicMinutes(topic: TopicRead, segment: string | null): number {
  return (topic.topic.segments.find((s) => s.segment === segment) ?? topic.topic.segments[0])?.minutes ?? 0;
}

export interface Section {
  blockId: string;
  title: string;
  minutes: number | null;
  /** Index in the visible blocks where the section starts. */
  start: number;
}

/** The note's sections: its level-1 headings, in order. */
export function sectionsOf(blocks: readonly Block[]): Section[] {
  return blocks.flatMap((b, i) => (b.type === 'heading' && b.level === 1 ? [{ blockId: b.id, title: b.text.replace(/^\d+\s*·\s*/, ''), minutes: b.minutes ?? null, start: i }] : []));
}

/** The index of the section a block belongs to (-1 before the first). */
export const sectionIndexAt = (sections: readonly Section[], blockIndex: number): number => {
  let at = -1;
  sections.forEach((s, i) => s.start <= blockIndex && (at = i));
  return at;
};

/** How many quick checks the doctor missed in each section (the section list says "1 check missed" in amber). */
export const sectionMisses = (sections: readonly Section[], ids: readonly string[], markOf: ReadonlyMap<string, 'knew' | 'missed' | undefined>): number[] =>
  sections.map((s, i) => ids.slice(s.start, sections[i + 1]?.start ?? ids.length).filter((id) => markOf.get(id) === 'missed').length);

/**
 * "About N min left", one number wherever the reader shows it: the topic's minutes for this doctor (the same estimate
 * Today shows) times the share of the note still ahead. The share is weighted by the sections' own minutes when every
 * section carries them (part of the current section counts as read, by block), else it is the blocks still ahead. It
 * only ever goes down as the doctor reads on (it once summed the sections alone, so the bar said 7 min at one place and
 * 11 at another).
 */
export function minutesLeft(sections: readonly Section[], blockIndex: number, blockCount: number, total: number): number {
  const progress = blockCount > 1 ? Math.min(1, blockIndex / (blockCount - 1)) : 0;
  const timed = sections.length > 0 && sections.every((s) => s.minutes !== null);
  let ahead = 1 - progress;
  if (timed) {
    const all = sections.reduce((n, s) => n + (s.minutes ?? 0), 0);
    const here = sectionIndexAt(sections, blockIndex);
    if (all > 0 && here >= 0) {
      const s = sections[here]!;
      const end = sections[here + 1]?.start ?? blockCount;
      const through = end > s.start + 1 ? (blockIndex - s.start) / (end - 1 - s.start) : 1;
      const later = sections.slice(here + 1).reduce((n, x) => n + (x.minutes ?? 0), 0);
      ahead = (later + (s.minutes ?? 0) * (1 - Math.min(1, through))) / all;
    } else if (all > 0) ahead = 1;
  }
  return Math.max(1, Math.round(total * ahead));
}

/** A rich text's words, for places that show it plain (a subtitle, an accessibility label). */
export const plain = (spans: readonly Span[]): string => spans.map((s) => s.text).join('');

/** "H21 p.134", "H21 p.134–135". */
export const pageLabel = (shortLabel: string, page: { from: number; to?: number } | undefined): string | null =>
  page ? `${shortLabel} p.${page.from}${page.to && page.to !== page.from ? `–${page.to}` : ''}` : null;

export const questionIndex = (topic: TopicRead): Map<string, Question> => new Map(topic.questions.map((q) => [q.id, q]));

/** What a "Show me the …" link back to the teaching block calls it. */
export function blockNoun(b: Block | undefined): string {
  if (!b) return 'the note';
  if (b.type === 'pearl' || b.type === 'trap' || b.type === 'table' || b.type === 'algorithm' || b.type === 'summary' || b.type === 'mnemonic') return `the ${b.type}`;
  if (b.type === 'image' || b.type === 'labelled-image') return 'the picture';
  if (b.type === 'video') return 'the video';
  if (b.type === 'india') return 'the India note';
  return 'where it’s taught';
}

/** A fresh id for an answer, so a retry or a later sync is recorded once (the server refuses one reused for anything else). */
export function newAttemptId(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16));
  hex[12] = '4';
  hex[16] = ((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16);
  const h = hex.join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The block that asks question `qid` in the note: its question block, or the case whose steps hold it. */
export const askingBlock = (blocks: readonly Block[], qid: string): string | undefined =>
  blocks.find((b) => (b.type === 'question' && b.questionId === qid) || (b.type === 'case' && b.steps.some((s) => s.questionId === qid)))?.id;

/** How a concept's card names its place to open at (`blockFor`): a slug can equal a block's, card's or question's id. */
export const CONCEPT_AT = 'concept:';

/**
 * The block to open a note at for a recall card's source (R1-07 "Open in note"): a block card's own block; a written
 * card's source block; for a question, the first block that teaches it (where a wrong pick is sent back to), else where
 * the note asks it. Null when none of those is among `shown` (another depth, a later version): the saved place then.
 */
export function blockFor(topic: TopicRead, sourceId: string, shown: readonly string[]): string | null {
  // A concept's card (R1-20b) opens at `concept:<slug>`: where the concept is taught in this note, and nothing else.
  if (sourceId.startsWith(CONCEPT_AT)) {
    const slug = sourceId.slice(CONCEPT_AT.length);
    const home = topic.concepts?.find((c) => c.slug === slug && c.home.topic === topic.topic.slug)?.home.block;
    return home && shown.includes(home) ? home : null;
  }
  const q = topic.questions.find((x) => x.id === sourceId);
  const candidates = [
    sourceId,
    topic.cards.find((c) => c.id === sourceId)?.sourceBlockId,
    ...(q?.teaches ?? []),
    ...topic.blocks.filter((b) => (b.type === 'question' && b.questionId === sourceId) || (b.type === 'case' && b.steps.some((s) => s.questionId === sourceId))).map((b) => b.id),
  ];
  return candidates.find((id): id is string => !!id && shown.includes(id)) ?? null;
}
