import type { Block, Card, CardOrigin, Confidence, OptionKey, Question, Span } from '@skillrx/contracts';

/**
 * Cards without effort (canon 07 part 7, R1-07): what a card is made from and what it shows. Pure.
 *
 * A card has one source in a topic, and a doctor has at most one card per source:
 * - `card`: a card written into the note (the document's `cards`, by the pipeline or an editor): its own front and back.
 * - `block`: a pearl, mnemonic or trap block that no written card already covers (`CARD_BLOCK_TYPES`).
 * - `question`: a question the doctor answered wrong, or right on a guess (its counted answer, warm-up or note).
 * - `concept`: a concept she saved from its peek (R1-20b); the source id is its slug, the topic its home note.
 *
 * The faces, per source (rich text; see docs/domains/learning.md "Cards and recall"):
 * - pearl:    front "Pearl · <section>"                                   back the pearl
 * - mnemonic: front "<mnemonic> · what does it stand for?"               back the expansion
 * - trap:     front "Where people go wrong · <trap title, else section>" back the trap
 * - written:  the card's own front and back
 * - question: front the stem; back "<key>. <right option> · <why it is right>"; plus what the doctor picked
 * - concept:  front the concept's name                                   back its definition, as its home declares it
 * `<section>` is the nearest heading above the block, else the topic's title.
 */

/** The part of a live topic a card is made from (content's `CardMaterial`, by shape). */
export interface CardMaterial {
  version: number;
  title: string;
  blocks: Block[];
  questions: Question[];
  cards: Card[];
  /** The concepts the note declares as their home (absent in material read before R1-20b). */
  concepts?: Array<{ slug: string; name: string; definition: Span[]; block: string }>;
}

export type SourceKind = 'block' | 'card' | 'question' | 'concept';
export interface CardSource {
  kind: SourceKind;
  id: string;
}

export interface CardFace {
  front: Span[];
  back: Span[];
  /** The block type a block or written card comes from; null for a question card. */
  blockType: string | null;
  youPicked: { option: OptionKey; text: Span[]; sure: boolean } | null;
}

/** The block types that become cards when a topic is finished. */
export const CARD_BLOCK_TYPES: readonly string[] = ['pearl', 'mnemonic', 'trap'];

/** Priority by origin, 0 first: a confident miss outranks a guessed miss, a right guess, and the note's own cards. */
export const PRIORITY: Readonly<Record<CardOrigin, number>> = { sureWrong: 0, missed: 1, guessed: 2, note: 3 };
export const ORIGINS: readonly CardOrigin[] = ['sureWrong', 'missed', 'guessed', 'note'];

/**
 * Why a counted answer makes a card, or null when it does not (right and sure). A spoken answer (`unasked`, R1-25 P5)
 * was never asked Sure / Guess: wrong is a plain miss, never a confident one; right makes no guess card.
 */
export function originOfAnswer(correct: boolean, confidence: Confidence): CardOrigin | null {
  if (!correct) return confidence === 'sure' ? 'sureWrong' : 'missed';
  return confidence === 'guess' ? 'guessed' : null;
}

const plain = (text: string, bold = false): Span => (bold ? { text, bold: true } : { text });

/** The nearest heading above block `i`, else null. */
function sectionOf(blocks: readonly Block[], i: number): string | null {
  for (let j = i - 1; j >= 0; j--) {
    const b = blocks[j]!;
    if (b.type === 'heading') return b.text;
  }
  return null;
}

function blockFace(m: CardMaterial, i: number): CardFace | null {
  const b = m.blocks[i]!;
  const where = sectionOf(m.blocks, i) ?? m.title;
  const face = (front: Span[], back: Span[]): CardFace => ({ front, back, blockType: b.type, youPicked: null });
  if (b.type === 'pearl') return face([plain('Pearl · '), plain(where, true)], b.content);
  if (b.type === 'mnemonic') return face([plain(b.mnemonic, true), plain(' · what does it stand for?')], b.expansion);
  if (b.type === 'trap') return face([plain('Where people go wrong · '), plain(b.title ?? where, true)], b.content);
  return null;
}

function questionFace(q: Question, picked: OptionKey | null, sure: boolean): CardFace {
  const right = q.options.find((o) => o.key === q.correct)!;
  const mine = picked ? q.options.find((o) => o.key === picked) : undefined;
  return {
    front: q.stem,
    back: [plain(`${q.correct}. `, true), ...right.text, plain(' · '), ...q.explanation.whyRight],
    blockType: null,
    youPicked: mine ? { option: mine.key, text: mine.text, sure } : null,
  };
}

/** What a source shows in this version of the note, or null when the source is not in it (any more). */
export function faceOf(m: CardMaterial, source: CardSource, picked: OptionKey | null = null, sure = false): CardFace | null {
  if (source.kind === 'question') {
    const q = m.questions.find((x) => x.id === source.id);
    return q ? questionFace(q, picked, sure) : null;
  }
  if (source.kind === 'concept') {
    // Live while the note is still the concept's home and declares it; else the card shows its pinned faces.
    const c = m.concepts?.find((x) => x.slug === source.id);
    return c ? { front: [plain(c.name)], back: c.definition, blockType: null, youPicked: null } : null;
  }
  if (source.kind === 'card') {
    const c = m.cards.find((x) => x.id === source.id);
    if (!c) return null;
    const type = m.blocks.find((b) => b.id === c.sourceBlockId)?.type ?? null;
    return { front: c.front, back: c.back, blockType: type, youPicked: null };
  }
  const i = m.blocks.findIndex((b) => b.id === source.id);
  return i < 0 || !CARD_BLOCK_TYPES.includes(m.blocks[i]!.type) ? null : blockFace(m, i);
}

/**
 * The cards a finished topic makes: every card written into the note, then every pearl, mnemonic and trap block that
 * no written card already covers (by `sourceBlockId`), in reading order.
 */
export function topicCards(m: CardMaterial): Array<{ source: CardSource; face: CardFace }> {
  const written = m.cards.map((c) => ({ source: { kind: 'card' as const, id: c.id }, face: faceOf(m, { kind: 'card', id: c.id })! }));
  const covered = new Set(m.cards.map((c) => c.sourceBlockId));
  const blocks = m.blocks.flatMap((b, i) => {
    if (covered.has(b.id)) return [];
    const face = blockFace(m, i);
    return face ? [{ source: { kind: 'block' as const, id: b.id }, face }] : [];
  });
  return [...written, ...blocks];
}

/** A card as stored, as far as what it shows goes. */
export interface ShownCard {
  sourceKind: SourceKind;
  sourceId: string;
  front: Span[];
  back: Span[];
  picked: OptionKey | null;
  sure: boolean | null;
  correctOption: OptionKey | null;
  optionKeys: OptionKey[] | null;
  pickedText: Span[] | null;
  blockType?: string | null;
}

/** What a card of a live topic does today: show a face, or retire (a corrected key made the doctor's pick right). */
export type CardView = { kind: 'show'; face: CardFace } | { kind: 'retire' };

const sameKeys = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/**
 * The face of a card in this live version (R1-07 review M3). The live text while the source is in the note (a
 * correction reaches the card), else the faces pinned when it was made, with the kind of block it was made from
 * (R1-104: a trap stays a trap when its block has left her note). A question card made against a pinned key
 * shows the live question only while the live right option and option keys match the pinned ones; when the live key
 * is now the doctor's pick (they were right after all) the card is retired, as learning's `stillApplies` drops an
 * answer whose key changed; any other change shows the pinned faces, the pick with its pinned text.
 */
export function cardView(m: CardMaterial, c: ShownCard): CardView {
  const v = viewOf(m, c);
  return v.kind === 'retire' ? v : { kind: 'show', face: v.face };
}

/**
 * Which faces the doctor is shown for this card now: the live note's (`live`) or those pinned when it was made
 * (`pinned`: the source left the note, the key changed, or the topic is not live). A report records it (review of
 * revision 2, M3), so a reviewer reads what the doctor read.
 */
export function shownFaces(m: CardMaterial | null, c: ShownCard): 'live' | 'pinned' {
  if (!m) return 'pinned';
  const v = viewOf(m, c);
  return v.kind === 'show' && v.live ? 'live' : 'pinned';
}

function viewOf(m: CardMaterial, c: ShownCard): { kind: 'show'; face: CardFace; live: boolean } | { kind: 'retire' } {
  const sure = c.sure ?? false;
  const pinned: CardFace = {
    front: c.front,
    back: c.back,
    blockType: c.blockType ?? null,
    youPicked: c.picked ? { option: c.picked, text: c.pickedText ?? [{ text: c.picked }], sure } : null,
  };
  if (c.sourceKind === 'question' && c.correctOption) {
    const q = m.questions.find((x) => x.id === c.sourceId);
    if (q && c.picked && q.correct === c.picked && c.correctOption !== c.picked) return { kind: 'retire' };
    if (q && (q.correct !== c.correctOption || !sameKeys(q.options.map((o) => o.key), c.optionKeys ?? []))) return { kind: 'show', face: pinned, live: false };
  }
  const live = faceOf(m, { kind: c.sourceKind, id: c.sourceId }, c.picked, sure);
  return live ? { kind: 'show', face: live, live: true } : { kind: 'show', face: pinned, live: false };
}
