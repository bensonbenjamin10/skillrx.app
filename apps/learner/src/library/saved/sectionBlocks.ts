import type { TopicRead } from '@skillrx/contracts';

type Block = TopicRead['blocks'][number];

/** The blocks of a saved section: after its level-1 heading ('' for the note's opening) up to the next one. */
export function sectionBlocks(blocks: readonly Block[], anchor: string): Block[] {
  const out: Block[] = [];
  let inside = anchor === '';
  for (const b of blocks) {
    if (b.type === 'heading' && b.level === 1) {
      if (inside) break;
      inside = b.id === anchor;
      continue;
    }
    if (inside) out.push(b);
  }
  return out;
}

/** The blocks whose words `Rich` draws in a section's preview, and so can carry her searched words (not headings). */
export const markedHere = (b: Block): boolean => ['text', 'pearl', 'trap', 'india', 'mnemonic', 'list', 'summary', 'table'].includes(b.type);
