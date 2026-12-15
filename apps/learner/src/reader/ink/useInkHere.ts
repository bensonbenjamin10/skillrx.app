import { useFontScale, useReaderLayout } from '@skillrx/ui';
import { useMemo } from 'react';
import { Platform } from 'react-native';
import type { InkHere } from './engine';

/**
 * The reader's typography version for ink frames: bumped whenever line metrics change (fonts, sizes, line heights,
 * the column's padding), so ink written before a change shows in a card, not over words that moved. The pen (R1-167)
 * writes it into every frame.
 */
export const INK_LAYOUT = 1;

/** Where the note is read now, for the as-written decision. Read inside the reader's screen (the column's width there). */
export function useInkHere(): InkHere {
  const columnWidth = useReaderLayout().contentWidth;
  const scale = useFontScale();
  return useMemo(() => ({ platform: Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : 'web', layout: INK_LAYOUT, textScale: Math.round(scale * 100) / 100, columnWidth }), [columnWidth, scale]);
}
