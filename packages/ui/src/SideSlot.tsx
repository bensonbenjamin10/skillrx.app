import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { READER_MOVE, useReaderMoved } from './readerMove';
import { useReducedMotion } from './useReducedMotion';

export interface SideSlotProps {
  /** The slot's width now, from the layout seam; 0 while what it holds is away. */
  width: number;
  /** Which edge of the reader it stands at: what it holds slides out past that edge and back in from it. */
  side: 'left' | 'right';
  /** What it holds (the section list, a panel). Null with a width of 0; while it slides away the slot keeps the last one. */
  children: ReactNode;
  /** The held view's own style (its line against the note). */
  style?: StyleProp<ViewStyle>;
}

/**
 * A place beside the note for the section list or a panel (`ReaderScreen`). It opens and closes with the reader's one
 * movement: the slot's width moves, and what it holds keeps its full width and slides with the slot's inner edge, so
 * nothing in it is laid out again on the way. While it slides away it takes no touch and a screen reader skips it.
 */
export function SideSlot({ width, side, children, style }: SideSlotProps) {
  const still = useReducedMotion();
  const moved = useReaderMoved(width);
  const held = useRef<{ node: ReactNode; width: number } | null>(null);
  if (width > 0 && children) held.current = { node: children, width };
  const open = width > 0 && !!children;
  // Away, but still sliding: kept for the length of the movement, then let go.
  const [leaving, setLeaving] = useState(false);
  const was = useRef(open);
  useEffect(() => {
    const before = was.current;
    was.current = open;
    if (open || !before || still) return void setLeaving(false);
    setLeaving(true);
    const done = setTimeout(() => setLeaving(false), READER_MOVE);
    return () => clearTimeout(done);
  }, [open, still]);
  // The render in which it closes comes before that effect: it is leaving from then on, or it would blink out.
  const shown = open || leaving || (was.current && !still);
  if (!shown || !held.current) {
    if (!open) held.current = null;
    return null;
  }
  return (
    <Animated.View style={[styles.slot, side === 'left' ? styles.left : null, { width: moved }]} pointerEvents={open ? 'auto' : 'none'} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} aria-hidden={open ? undefined : true}>
      <View style={[styles.held, style, { width: held.current.width }]}>{held.current.node}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // The held view is as wide as the open slot: it stays against the slot's inner edge and is cut at the outer one.
  slot: { overflow: 'hidden', flexDirection: 'row' },
  left: { justifyContent: 'flex-end' },
  held: { flexShrink: 0 },
});
