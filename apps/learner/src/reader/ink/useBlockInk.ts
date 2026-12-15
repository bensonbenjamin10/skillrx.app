import { useFontScale, useReaderLayout } from '@skillrx/ui';
import { useCallback, useMemo, useState } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import { sortInk, type InkHere, type SortedInk } from './engine';
import { useInk, type InkSettle } from './useNoteInk';

/**
 * The reader's typography version for ink frames: bumped whenever line metrics change (fonts, sizes, line heights,
 * the column's padding), so ink written before a change shows in a card, not over words that moved. The pen (R1-167)
 * writes it into every frame.
 */
export const INK_LAYOUT = 1;

/** Where the note is read now, for the as-written decision. */
export function useInkHere(): InkHere {
  const columnWidth = useReaderLayout().contentWidth;
  const scale = useFontScale();
  return useMemo(() => ({ platform: Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : 'web', layout: INK_LAYOUT, textScale: Math.round(scale * 100) / 100, columnWidth }), [columnWidth, scale]);
}

export interface BlockInk {
  sorted: SortedInk;
  /** The block's drawn size, once measured (`onLayout` of its ink layer). */
  size: { width: number; height: number } | null;
  onLayout: (e: LayoutChangeEvent) => void;
  /** Delete or keep the block's dimmed ink; absent while the list is stale. */
  settle?: (how: InkSettle) => Promise<boolean>;
}

/** One block's ink, sorted into over the block, a card after it, and dimmed. Null where the block has none. */
export function useBlockInk(block: string): BlockInk | null {
  const ink = useInk();
  const here = useInkHere();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s && s.width === width && s.height === height ? s : { width, height }));
  }, []);
  const lines = ink?.byBlock.get(block);
  const stale = ink?.stale ?? false;
  const sorted = useMemo<SortedInk | null>(() => (!lines?.length ? null : stale ? { over: [], card: [...lines], dimmed: [] } : sortInk(lines, here, size?.width)), [lines, stale, here, size?.width]);
  const settleAll = ink?.settle;
  const settle = useMemo(() => (stale || !settleAll || !sorted?.dimmed.length ? undefined : (how: InkSettle) => settleAll(sorted.dimmed.map((l) => l.id), how)), [stale, settleAll, sorted]);
  return sorted ? { sorted, size, onLayout, settle } : null;
}
