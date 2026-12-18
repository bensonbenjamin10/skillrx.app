import type { Block, RecallCard, Span, TopicRead } from '@skillrx/contracts';
import { blockFor, pageLabel } from '../reader/model';

/** The block of the note a card came from, as the tablet shows it beside the card (board "Recall, tablet"). */
export interface SourceView {
  /** The block's id: whose ink the card's back shows (R1-173). */
  block: string;
  /** "Pearl · Infective endocarditis": the block's kind and its section. */
  label: string;
  /** The section it sits in ("What counts as FUO"): the panel's heading (round 3, A3-16). */
  section: string;
  /** The block's kind ("Pearl"); null for plain note text. */
  kind: string | null;
  /** "H21 p.1045", when the block names its page. */
  page: string | null;
  /** The block's words, as rich text. */
  text: Span[];
}

const KIND: Partial<Record<Block['type'], string>> = {
  pearl: 'Pearl',
  trap: 'Where people go wrong',
  mnemonic: 'Mnemonic',
  text: 'From your note',
  india: 'India vs the textbook',
  table: 'Table',
  list: 'From your note',
  summary: 'Summary',
  case: 'Case',
  algorithm: 'Algorithm',
  image: 'Picture',
  'labelled-image': 'Labelled picture',
  video: 'Video',
  'active-lesson': 'Lesson',
};

const joined = (parts: ReadonlyArray<readonly Span[]>, sep = ' · '): Span[] => parts.flatMap((p, i) => (i ? [{ text: sep }, ...p] : [...p]));

/** A block's words in one run of rich text: what the doctor would read there (a picture by its caption or alt text). */
function wordsOf(b: Block): Span[] {
  switch (b.type) {
    case 'heading':
      return [{ text: b.text }];
    case 'text':
    case 'pearl':
    case 'india':
      return b.content;
    case 'trap':
      return b.title ? [{ text: `${b.title}. `, bold: true }, ...b.content] : b.content;
    case 'mnemonic':
      return [{ text: `${b.mnemonic}: `, bold: true }, ...b.expansion];
    case 'list':
      return joined(b.items.map((i) => i.text));
    case 'summary':
      return joined(b.points.map((p) => p.text));
    case 'table':
      return [{ text: b.caption ?? b.columns.join(' · ') }];
    case 'image':
    case 'labelled-image':
      return b.caption ?? [{ text: b.alt }];
    case 'video':
    case 'active-lesson':
      return [{ text: b.title }];
    case 'case':
      return b.presentation;
    case 'algorithm':
      return [{ text: b.title ?? b.nodes[0]!.text }];
    case 'question':
    case 'media-slot':
      return [];
  }
}

/**
 * The card's source in the live note: the block it was made from (a written card's source block, a question's first
 * teaching block; `blockFor`, the same rule "Open in note" opens at), its kind and section, page and words. Null when
 * the note no longer has it (the card shows its own faces then, and Open in note opens at the saved place).
 */
export function sourceOf(topic: TopicRead, card: Pick<RecallCard, 'source' | 'concept'>): SourceView | null {
  const ids = topic.blocks.map((b) => b.id);
  // A concept's card (R1-20b) names the concept's slug as its source, which may equal a written card's id: its block is
  // the one the concept is taught in, asked first.
  const home = card.concept ? topic.concepts?.find((c) => c.slug === card.concept && c.home.topic === topic.topic.slug)?.home.block : undefined;
  const id = card.concept ? (home && ids.includes(home) ? home : null) : blockFor(topic, card.source.id, ids);
  const at = id ? ids.indexOf(id) : -1;
  const b = topic.blocks[at];
  if (!b) return null;
  const text = wordsOf(b);
  if (!text.length) return null;
  const heading = topic.blocks.slice(0, at).reverse().find((x): x is Extract<Block, { type: 'heading' }> => x.type === 'heading' && x.level === 1);
  const section = heading ? heading.text.replace(/^\d+\s*·\s*/, '') : topic.topic.title;
  const kind = b.type === 'text' ? null : (KIND[b.type] ?? null);
  return { block: b.id, label: `${KIND[b.type] ?? 'From your note'} · ${section}`, section, kind, page: pageLabel(topic.trust.book.shortLabel, b.page), text };
}

/** What the source block shows: still loading, the block, or none (the note no longer has it, or it could not be read). */
export type CardSource = { state: 'loading' } | { state: 'ready'; view: SourceView } | { state: 'none' };

/**
 * What the source column may show for the card on screen. On the question side only the topic and the way into the
 * note: the block's words are what the card asks for, so they wait for the answer (board "Recall, tablet" draws the
 * answer side; review of revision 2, H1). Once the answer shows, the block (or its bones while the note loads).
 */
export type SourceSide = { kind: 'topic' } | { kind: 'loading' } | { kind: 'block'; view: SourceView };

export function sourceSide(source: CardSource, revealed: boolean): SourceSide {
  if (!revealed || source.state === 'none') return { kind: 'topic' };
  return source.state === 'ready' ? { kind: 'block', view: source.view } : { kind: 'loading' };
}
