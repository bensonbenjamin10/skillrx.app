import type { Block } from '@skillrx/contracts';
import { useNoteInk, type NoteInkSource } from './useNoteInk';

/** What of the reading place the ink needs: whether the note is placed, the block she is at, and the reader's hold. */
interface Place {
  placed: boolean;
  current: string | null;
  keepInView: (id: string) => void;
}

/**
 * The reader's ink wiring (R1-166): her ink for the open note, held under her reading place when it comes in after
 * the note is placed, and `shown`: the note may be shown (placed, and the ink list answered or waited for, H2).
 */
export function useReaderInk(slug: string, version: number, blocks: readonly Block[], every: readonly Block[], pos: Place): { source: NoteInkSource | null; shown: boolean } {
  const ink = useNoteInk(slug, version, blocks, every, () => void (pos.placed && pos.current && pos.keepInView(pos.current)));
  return { source: ink.source, shown: pos.placed && ink.ready };
}
