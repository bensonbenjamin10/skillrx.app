import { useReaderLayout } from '@skillrx/ui';
import { useMemo } from 'react';
import { Platform } from 'react-native';
import { useNoteScale } from '../textSize';
import type { InkHere } from './engine';

/**
 * The reader's typography version for ink frames: bumped whenever line metrics change (fonts, sizes, line heights,
 * the column's padding), so ink written before a change shows in a card, not over words that moved. The pen (R1-167)
 * writes it into every frame. 2: the note at 18/28 and 20/32. 3: a phone's words as wide as its gutters leave, and pearls
 * between rules (ADR-0035). 4: one measure of 672 on tablets and the web, and tables without a frame.
 */
export const INK_LAYOUT = 4;

/** Where the note is read now, for the as-written decision. Read inside the reader's screen (the column's width there). */
export function useInkHere(): InkHere {
  const columnWidth = useReaderLayout().contentWidth;
  const scale = useNoteScale();
  return useMemo(() => ({ platform: Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : 'web', layout: INK_LAYOUT, textScale: Math.round(scale * 100) / 100, columnWidth }), [columnWidth, scale]);
}
