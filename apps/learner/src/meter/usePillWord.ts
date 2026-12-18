import type { Block } from '@skillrx/contracts';
import { useSyncExternalStore } from 'react';
import { listenLine } from '../reader/listen/line';
import { stopWord, type StopWord } from './stopWord';

const lineBlock = (): string | null => listenLine.get()?.block ?? null;

/**
 * The meter pill's word (design pass L1): while listening, the block the voice is saying (the whole section under the
 * server's `section` rule; a video, lesson or picture line as prose, since the voice stops at the end of its line, not
 * of the lesson: re-walk N2); while reading, the block on the reading line.
 */
export interface PillPlace {
  blocks: readonly Block[];
  /** The block on the reading line. */
  reading: string | null;
  listening: boolean;
  /** Listening under the server's `section` rule. */
  wholeSection: boolean;
}

export function usePillWord({ blocks, reading, listening, wholeSection }: PillPlace): StopWord {
  const said = useSyncExternalStore(listenLine.subscribe, lineBlock, lineBlock);
  return listening ? stopWord(blocks, said, wholeSection, true) : stopWord(blocks, reading);
}
