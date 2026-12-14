import { useEffect, useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { READER_MOVE, useReaderCut, useReaderMoved } from './readerMove';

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

const WEB = Platform.OS === 'web' && typeof document !== 'undefined';

/**
 * A place beside the note for the section list or a panel (`ReaderScreen`). It opens and closes with the reader's one
 * movement: the slot's width moves, and what it holds keeps its full width and slides with the slot's inner edge, so
 * nothing in it is laid out again on the way. While it slides away it takes no touch and no key, and a screen reader
 * skips it; the keyboard goes back to what opened it. Where the frame cuts (`useReaderCut`) it is gone at once.
 */
export function SideSlot({ width, side, children, style }: SideSlotProps) {
  const cut = useReaderCut();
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
    if (open || !before || cut) return void setLeaving(false);
    setLeaving(true);
    const done = setTimeout(() => setLeaving(false), READER_MOVE);
    return () => clearTimeout(done);
  }, [open, cut]);
  const slot = useRef<ComponentRef<typeof View>>(null);
  useLeavingKeyboard(slot, open);
  // The render in which it closes comes before that effect: it is leaving from then on, or it would blink out.
  const shown = open || (!cut && (leaving || was.current));
  if (!shown || !held.current) {
    if (!open) held.current = null;
    return null;
  }
  return (
    <Animated.View ref={slot} style={[styles.slot, side === 'left' ? styles.left : null, { width: moved }]} pointerEvents={open ? 'auto' : 'none'} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} aria-hidden={open ? undefined : true}>
      <View style={[styles.held, style, { width: held.current.width }]}>{held.current.node}</View>
    </Animated.View>
  );
}

/**
 * The web's keyboard while a slot slides away: nothing in it can be reached or pressed (`inert`), and if the keyboard
 * was in it, it goes back to what had it when the slot opened, where that is still on the page (also when the slot is
 * gone at once and took the keyboard with it). Otherwise the keyboard is nowhere: whoever opened the slot gives it a place.
 */
function useLeavingKeyboard(slot: { current: unknown }, open: boolean): void {
  const opener = useRef<Element | null>(null);
  // Whether the keyboard was last in the slot: still known once the slot has left the page and taken it along (a
  // browser may say the keyboard left just before, with nowhere it went to; only a move to another place counts).
  const within = useRef(false);
  useLayoutEffect(() => {
    const el = WEB && open ? (slot.current as HTMLElement | null) : null;
    if (!el) return;
    const into = (): void => void (within.current = true);
    const out = (e: FocusEvent): void => {
      if (e.relatedTarget && !el.contains(e.relatedTarget as Node)) within.current = false;
    };
    within.current = el.contains(document.activeElement);
    el.addEventListener('focusin', into);
    el.addEventListener('focusout', out);
    return () => {
      el.removeEventListener('focusin', into);
      el.removeEventListener('focusout', out);
    };
  }, [slot, open]);
  useLayoutEffect(() => {
    if (!WEB) return;
    const el = slot.current as HTMLElement | null;
    const at = document.activeElement;
    if (open) {
      if (el) el.inert = false;
      if (!el?.contains(at)) opener.current = at;
      return;
    }
    if (el) el.inert = true;
    const had = within.current;
    within.current = false;
    // Sliding away with the keyboard in it, or gone at once (a cut) and the keyboard with it.
    if (!had || !(el ? el.contains(at) : !at || at === document.body)) return;
    if (el && at instanceof HTMLElement) at.blur();
    const from = opener.current;
    if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
  }, [slot, open]);
}

const styles = StyleSheet.create({
  // The held view is as wide as the open slot: it stays against the slot's inner edge and is cut at the outer one.
  slot: { overflow: 'hidden', flexDirection: 'row' },
  left: { justifyContent: 'flex-end' },
  // Never narrower than the slot: when one panel takes another's place and the slot is still the wider one's, it fills it.
  held: { flexShrink: 0, minWidth: '100%' },
});
