import type { Block } from '@skillrx/contracts';
import { useCallback, useMemo, useRef } from 'react';
import { useNoteInk, type NoteInkSource } from './useNoteInk';
import { useShowInk } from './useShowInk';

/** What of the reading place the ink needs: whether the note is placed, the block she is at, and the reader's hold. */
interface Place {
  placed: boolean;
  current: string | null;
  keepInView: (id: string) => void;
  /** Whether a block is on screen or near it: its ink is drawn first when the window changes (R1-175). */
  nearView?: (id: string) => boolean;
}

/**
 * The reader's ink wiring (R1-166): her ink for the open note, held under her reading place when it comes in after
 * the note is placed, and `shown`: the note may be shown (placed, and the ink list answered or waited for, H2, and
 * "Show my ink" known, R1-170). With "Show my ink" off the source says so (`off`), and turning it on or off holds her
 * reading place, as ink coming in does.
 */
export function useReaderInk(slug: string, version: number, blocks: readonly Block[], every: readonly Block[], pos: Place): { source: NoteInkSource | null; shown: boolean } {
  const hold = () => void (pos.placed && pos.current && pos.keepInView(pos.current));
  const ink = useNoteInk(slug, version, blocks, every, hold);
  const pref = useShowInk();
  const place = useRef(pos);
  place.current = pos;
  const { set } = pref;
  const show = useCallback(
    (on: boolean) => {
      const p = place.current;
      if (p.placed && p.current) p.keepInView(p.current);
      set(on);
    },
    [set],
  );
  const off = pref.shown === false;
  const near = useCallback((id: string) => place.current.nearView?.(id) ?? true, []);
  const source = useMemo(() => (ink.source ? { ...ink.source, off, show, near } : null), [ink.source, off, show, near]);
  return { source, shown: pos.placed && ink.ready && pref.shown !== null };
}
