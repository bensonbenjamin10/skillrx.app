import type { Block } from '@skillrx/contracts';
import { useCallback, useMemo, useRef, useSyncExternalStore } from 'react';
import { besideBlocks, inkedBeside, takenBeside, type BesideBlock } from './beside';
import { NO_STEPS, shownLines } from './ink/pen/steps';
import type { NoteInkSource } from './ink/useNoteInk';

const NONE: ReadonlyMap<string, BesideBlock> = new Map();
const unsubscribed = () => () => {};

/** Where her ink takes a margin place now, this session's strokes too; a new set only when that changes, so a stroke elsewhere never draws the reader again. */
function useInked(source: NoteInkSource | null, blocks: readonly Block[]): ReadonlySet<string> {
  const saved = source?.lines ?? null;
  const store = source?.pen?.store;
  const read = useCallback(() => JSON.stringify([...inkedBeside(shownLines(saved, store?.get() ?? NO_STEPS) ?? [], blocks)].sort()), [saved, store, blocks]);
  const key = useSyncExternalStore(store?.subscribe ?? unsubscribed, read, read);
  return useMemo(() => new Set(JSON.parse(key) as string[]), [key]);
}

interface Args {
  /** The note's blocks as shown now (to the daily limit), and all of them at her depth. */
  shown: readonly Block[];
  blocks: readonly Block[];
  source: NoteInkSource | null;
  /** The window has a margin now; without one everything is in the text. */
  room: boolean;
  /** Whether a question's further explanation is there to stand in the margin: she has answered it. */
  answered: (questionId: string) => boolean;
}

/**
 * What stands in the note's margin now (`besideBlocks`), and the blocks whose margin is her pen's (`takenBeside`). Her
 * saved ink comes first whenever it arrives; what she writes in this visit never moves what already stands there.
 */
export function useBeside({ shown, blocks, source, room, answered }: Args) {
  const live = useInked(source, blocks);
  const taken = useRef<ReadonlySet<string>>(new Set());
  const before = useRef(NONE);
  const loaded = useRef(false);
  const arriving = !loaded.current && !!source?.loaded;
  if (arriving) loaded.current = true;
  const questions = useMemo(() => new Map(blocks.flatMap((b) => (b.type === 'question' ? [[b.id, b.questionId] as const] : []))), [blocks]);
  const standing = (id: string) => room && !arriving && (before.current.has(id) || (questions.has(id) && answered(questions.get(id)!)));
  taken.current = takenBeside(taken.current, live, standing);
  const inked = taken.current;
  const beside = useMemo(() => (room ? besideBlocks(shown, inked) : NONE), [shown, inked, room]);
  before.current = beside;
  const inMargin = useMemo(() => new Set([...beside.values()].map((b) => b.block.id)), [beside]);
  return { beside, inMargin, inked };
}
