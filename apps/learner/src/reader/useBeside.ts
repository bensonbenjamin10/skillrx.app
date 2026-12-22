import type { Block } from '@skillrx/contracts';
import { useMemo, useRef } from 'react';
import { besideBlocks, inkedBeside, type BesideBlock } from './beside';
import type { InkLine } from './ink/engine';

const NONE: ReadonlyMap<string, BesideBlock> = new Map();

/**
 * What stands in the note's margin now (`besideBlocks`), and the blocks whose margin her pen has. Her ink is read once,
 * as the note is first shown: what she writes in this visit never moves a mnemonic from beside her pen. `room`: the
 * window has a margin; without one everything is in the text.
 */
export function useBeside(blocks: readonly Block[], lines: readonly InkLine[] | null, shown: boolean, room: boolean) {
  const first = useRef<ReadonlySet<string> | null>(null);
  if (shown) first.current ??= inkedBeside(lines ?? [], blocks);
  const inked = first.current ?? inkedBeside(lines ?? [], blocks);
  const beside = useMemo(() => (room ? besideBlocks(blocks, inked) : NONE), [blocks, inked, room]);
  const inMargin = useMemo(() => new Set([...beside.values()].map((b) => b.block.id)), [beside]);
  return { beside, inMargin, inked };
}
