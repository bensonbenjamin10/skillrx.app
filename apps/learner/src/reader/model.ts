import { type Block, minutesOf, type Question, sectionMinutes, sectionName, shareAhead, sectionsRead, type Span, type TopicRead } from '@skillrx/contracts';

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
  return blocks.flatMap((b, i) => (b.type === 'heading' && b.level === 1 ? [{ blockId: b.id, title: sectionName(b.text), minutes: b.minutes ?? null, start: i }] : []));
}

/** The index of the section a block belongs to (-1 before the first). */
export const sectionIndexAt = (sections: readonly Section[], blockIndex: number): number => {
  let at = -1;
  sections.forEach((s, i) => s.start <= blockIndex && (at = i));
  return at;
};

/** What a report from Contents is about (R1-270): the section she is in, or the note before its first. */
export const placeName = (sections: readonly Section[], at: number, title: string): string => {
  const s = sections[sectionIndexAt(sections, at)];
  return s ? `This section: ${s.title}` : `This note: ${title}`;
};

/** Where she missed a check, in the note's order: the block that asks it, once per check, so the contents and the note's end count the same checks. */
export function missedAt(blocks: readonly Block[], answers: readonly { questionId: string; status: string; correct?: boolean }[]): string[] {
  const wrong = answers.flatMap((a) => (a.status === 'done' && a.correct === false ? (askingBlock(blocks, a.questionId) ?? []) : []));
  return wrong.sort((a, b) => blocks.findIndex((x) => x.id === a) - blocks.findIndex((x) => x.id === b));
}

/** How many quick checks the doctor missed in each section (the section list says "1 check missed" in amber). */
export const sectionMisses = (sections: readonly Section[], ids: readonly string[], missed: readonly string[]): number[] =>
  sections.map((s, i) => missed.filter((id) => ids.indexOf(id) >= s.start && ids.indexOf(id) < (sections[i + 1]?.start ?? ids.length)).length);

/**
 * "About N min left", one number wherever the reader shows it, and the Library too (`shareAhead`, ADR-0035 §6): the topic's minutes for this doctor (the same estimate
 * Today shows) times the share of the note still ahead. The share is weighted by the sections' own minutes when every
 * section carries them (part of the current section counts as read, by block), else it is the blocks still ahead. It
 * only ever goes down as the doctor reads on (it once summed the sections alone, so the bar said 7 min at one place and
 * 11 at another).
 */
export function minutesLeft(sections: readonly Section[], blockIndex: number, blockCount: number, total: number): number {
  return minutesOf(total, shareAhead(sections, blockIndex, blockCount));
}

/**
 * The block to open the note at for a saved place (R1-266). A block her depth now hides opens at the next one she sees
 * (the last, after it), as the Library counts it. Null: no place, or one this version of the note does not have.
 */
export function placeShown(all: readonly { id: string }[], ids: readonly string[], place: string | null): string | null {
  if (!place) return null;
  if (ids.includes(place)) return place;
  const from = all.findIndex((b) => b.id === place);
  if (from < 0) return null;
  const shown = new Set(ids);
  return all.slice(from).find((b) => shown.has(b.id))?.id ?? ids[ids.length - 1] ?? null;
}

/** The furthest block she has reached, as one she sees: a hidden one gives the last she sees before it, never one she has not reached. */
export function reachedShown(all: readonly { id: string }[], ids: readonly string[], furthest: string | null): string | null {
  if (!furthest || ids.includes(furthest)) return furthest;
  const to = all.findIndex((b) => b.id === furthest);
  const shown = new Set(ids);
  return to < 0 ? furthest : ([...all.slice(0, to)].reverse().find((b) => shown.has(b.id))?.id ?? null);
}

/** What the bar's thin line draws: each section's minutes and how much of it is read; one piece for a note with no sections. */
export function lineOf(sections: readonly Section[], blockIndex: number, blockCount: number, total: number): { minutes: number; read: number }[] {
  if (!sections.length) return [{ minutes: total, read: 1 - shareAhead(sections, blockIndex, blockCount) }];
  const read = sectionsRead(sections, blockIndex, blockCount);
  return sectionMinutes(sections, blockCount, total).map((minutes, i) => ({ minutes, read: read[i]! }));
}

/**
 * The minutes ahead in the section she is in: what the note has left, less the sections after it, so the contents always
 * add up to the bar's number. 0: under a minute.
 */
export function minutesHere(line: readonly { minutes: number; read: number }[], section: number, left: number): number {
  const after = line.slice(section + 1).reduce((n, s) => n + s.minutes, 0);
  return Math.max(0, left - after);
}

/**
 * The bar's two lines (boards ReaderPhoneOpen, ReaderPhoneBar, ReaderPhoneUp): the note's name and its minutes as it
 * opens; once she reads, the section she is in, "2 min here, 6 in the note", and in the last one, or with
 * under a minute to go here, only what is left.
 */
export function barWords(o: { title: string; sections: readonly Section[]; line: readonly { minutes: number; read: number }[]; at: number; reading: boolean; left: number; total: number }): { title: string; sub: string } {
  const i = sectionIndexAt(o.sections, o.at);
  if (!o.reading || o.at === 0 || i < 0) return { title: o.title, sub: o.at === 0 ? `${o.total} min` : `${o.left} min left` };
  const here = minutesHere(o.line, i, o.left);
  const last = i === o.sections.length - 1 || here < 1 || here >= o.left;
  return { title: o.sections[i]!.title, sub: last ? `${o.left} min left` : `${here} min here, ${o.left} in the note` };
}

/** The next check she missed after `at`, starting again from the note's top; null when she missed none. `missed`: {@link missedAt}. */
export const nextMissed = (ids: readonly string[], missed: readonly string[], at: number): string | null => missed.find((id) => ids.indexOf(id) > at) ?? missed[0] ?? null;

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

/**
 * The blocks drawn when the limit cuts the note after block `upTo` (null: the whole note). A heading left last, with
 * nothing of its section open under it, is not drawn: the note never ends on a bare name, unless that is where she is.
 */
export function openBlocks<B extends { id: string; type: string }>(blocks: readonly B[], upTo: number | null, current: string | null): readonly B[] {
  if (upTo === null) return blocks;
  let n = upTo + 1;
  while (n > 1 && blocks[n - 1]?.type === 'heading' && blocks[n - 1]?.id !== current) n--;
  return blocks.slice(0, n);
}
