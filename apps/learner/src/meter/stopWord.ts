import type { Block } from '@skillrx/contracts';

/**
 * The word for where free reading stops (design pass PRs 194/198, ruling 1 and L1): the server stops at a block, so the
 * limit line and the meter pill name the block she is in or heard last: "paragraph" for prose, the block's own word
 * otherwise ("list", "table", "case", "box"), and "section" only when that block is its section's last (or, while
 * listening under the server's `section` rule, always: the voice then stops at the section's end). The approved R1-08
 * wording is "you'll finish this block"; "enough to finish this section" (a copy pass, PR 32) promised more than the
 * server keeps, and this replaces it. Pure.
 */
export type StopWord = 'paragraph' | 'list' | 'table' | 'case' | 'box' | 'flowchart' | 'picture' | 'video' | 'lesson' | 'question' | 'section';

const WORDS: Partial<Record<Block['type'], StopWord>> = {
  list: 'list',
  table: 'table',
  case: 'case',
  pearl: 'box',
  trap: 'box',
  india: 'box',
  mnemonic: 'box',
  summary: 'box',
  algorithm: 'flowchart',
  image: 'picture',
  'labelled-image': 'picture',
  video: 'video',
  'active-lesson': 'lesson',
  question: 'question',
};

/** Whether the block at `i` is the last of its section: the next block opens a section (a level-1 heading) or the note ends. */
const sectionLast = (blocks: readonly Block[], i: number): boolean => {
  const next = blocks[i + 1];
  return !next || (next.type === 'heading' && next.level === 1);
};

/**
 * Blocks the voice says only a line about (re-walk N2): it stops at the end of that line, not of the video, lesson or
 * picture, so while listening such a block is named as the prose around it.
 */
const SPOKEN_AS_PROSE = new Set<StopWord>(['video', 'lesson', 'picture']);

/**
 * The word for the block `id` of the note's shown `blocks`; null or unknown: "paragraph". `spoken`: the voice is at the
 * block (the pill while listening, the limit card), so a video, lesson or picture is a "paragraph" (re-walk N2).
 */
export function stopWord(blocks: readonly Block[], id: string | null, wholeSection = false, spoken = false): StopWord {
  if (wholeSection) return 'section';
  const i = id === null ? -1 : blocks.findIndex((b) => b.id === id);
  const b = blocks[i];
  if (!b) return 'paragraph';
  if (sectionLast(blocks, i)) return 'section';
  const word = WORDS[b.type] ?? 'paragraph';
  return spoken && SPOKEN_AS_PROSE.has(word) ? 'paragraph' : word;
}

/**
 * The block Listen stopped at when it ends at the limit (re-walk N1): the server's stop (`listenStopIndex`: the stop
 * block or the furthest reached, its section's end under the `section` rule) when the voice went on to it, else the
 * last block the voice said (a refusal mid-way). Never null for a voice that said anything, so the card never falls
 * back to "paragraph" at a check that ends a section. Pure.
 */
export function limitBlock(ids: readonly string[], stop: number | null, said: string | null): string | null {
  const i = said ? ids.indexOf(said) : -1;
  return ids[Math.max(stop ?? -1, i)] ?? said;
}

/** The meter pill (board Meter5, R1-08 wording): "5 min of free reading left · you’ll finish this paragraph". */
export const pillLine = (minutes: number, word: StopWord): string => `${minutes} min of free reading left · you’ll finish this ${word}`;
