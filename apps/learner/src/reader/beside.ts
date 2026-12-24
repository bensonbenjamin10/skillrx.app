import type { Block } from '@skillrx/contracts';
import type { InkLine } from './ink/engine';

type Mnemonic = Extract<Block, { type: 'mnemonic' }>;

/** A mnemonic in the margin beside the block it follows. `holds`: that block is made at least as tall as it, for what comes next has the margin too. */
export interface BesideBlock {
  block: Mnemonic;
  holds: boolean;
}

/** A block with these under it keeps its mnemonic in the text: a heading is one line tall, a question's margin is its own explanation's. */
const NOT_BESIDE: ReadonlySet<Block['type']> = new Set(['heading', 'question', 'mnemonic', 'media-slot']);

const goesBeside = (blocks: readonly Block[], i: number, inked: ReadonlySet<string>): boolean => {
  const [host, b] = [blocks[i - 1], blocks[i]];
  return !!host && b?.type === 'mnemonic' && !NOT_BESIDE.has(host.type) && !inked.has(host.id) && !inked.has(b.id);
};

/**
 * The mnemonics that stand in the margin (ADR-0035 §5), by the block each stands beside: the one it follows. A mnemonic
 * she has written on stays in the text, and so does one whose place in the margin holds her pen's note (`inked`). Pure.
 */
export function besideBlocks(blocks: readonly Block[], inked: ReadonlySet<string>): Map<string, BesideBlock> {
  const out = new Map<string, BesideBlock>();
  blocks.forEach((b, i) => {
    if (b.type !== 'mnemonic' || !goesBeside(blocks, i, inked)) return;
    const next = blocks[i + 1];
    out.set(blocks[i - 1]!.id, { block: b, holds: !next || next.type === 'question' || goesBeside(blocks, i + 2, inked) });
  });
  return out;
}

/** The blocks where her pen has written beside the words or on what goes there: a note in the right margin, or ink on the block itself where that is a mnemonic. */
export function inkedBeside(lines: readonly Pick<InkLine, 'block' | 'side'>[], blocks: readonly Block[]): Set<string> {
  const mnemonics = new Set(blocks.flatMap((b) => (b.type === 'mnemonic' ? [b.id] : [])));
  return new Set(lines.flatMap((l) => (l.side === 'right' || mnemonics.has(l.block) ? [l.block] : [])));
}

/**
 * The blocks whose place in the margin is her pen's, from what was taken before (`was`) and where she has ink now. Once
 * taken it stays so for the visit, and a mnemonic she wrote on stays in the text. A note she writes in the margin while
 * something already stands there (`standing`) takes nothing, so nothing moves from beside her pen. `was` itself where
 * nothing is new. Pure.
 */
export function takenBeside(was: ReadonlySet<string>, inked: ReadonlySet<string>, standing: (id: string) => boolean): ReadonlySet<string> {
  const added = [...inked].filter((id) => !was.has(id) && !standing(id));
  return added.length ? new Set([...was, ...added]) : was;
}
