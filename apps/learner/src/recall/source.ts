import type { Block, RecallCard, Span, TopicRead } from '@skillrx/contracts';
import { blockFor, pageLabel } from '../reader/model';

/** The block of the note a card came from, as the tablet shows it beside the card (board "Recall, tablet"). */
export interface SourceView {
  /** "PEARL · INFECTIVE ENDOCARDITIS": the block's kind and its section. */
  label: string;
  /** "H21 p.1045", when the block names its page. */
  page: string | null;
  /** The block's words, as rich text. */
  text: Span[];
}

const KIND: Partial<Record<Block['type'], string>> = {
  pearl: 'Pearl',
  trap: 'Where people go wrong',
  mnemonic: 'Mnemonic',
  text: 'From the note',
  india: 'India vs the textbook',
  table: 'Table',
  list: 'From the note',
  summary: 'Summary',
  case: 'Case',
  algorithm: 'Algorithm',
  figure: 'Figure',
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
      return joined(b.items);
    case 'summary':
      return joined(b.points);
    case 'table':
      return [{ text: b.caption ?? b.columns.join(' · ') }];
    case 'figure':
      return b.caption ?? [{ text: b.alt }];
    case 'case':
      return b.presentation;
    case 'algorithm':
      return [{ text: b.title ?? b.nodes[0]!.text }];
    case 'question':
      return [];
  }
}

/**
 * The card's source in the live note: the block it was made from (a written card's source block, a question's first
 * teaching block; `blockFor`, the same rule "Open in note" opens at), its kind and section, page and words. Null when
 * the note no longer has it (the card shows its own faces then, and Open in note opens at the saved place).
 */
export function sourceOf(topic: TopicRead, card: Pick<RecallCard, 'source'>): SourceView | null {
  const ids = topic.blocks.map((b) => b.id);
  const id = blockFor(topic, card.source.id, ids);
  const at = id ? ids.indexOf(id) : -1;
  const b = topic.blocks[at];
  if (!b) return null;
  const text = wordsOf(b);
  if (!text.length) return null;
  const heading = topic.blocks.slice(0, at).reverse().find((x): x is Extract<Block, { type: 'heading' }> => x.type === 'heading' && x.level === 1);
  const section = heading ? heading.text.replace(/^\d+\s*·\s*/, '') : topic.topic.title;
  return { label: `${KIND[b.type] ?? 'From the note'} · ${section}`.toUpperCase(), page: pageLabel(topic.trust.book.shortLabel, b.page), text };
}
