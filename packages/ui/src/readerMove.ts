import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { ReaderListHidden, ReaderPanelOpen, useWindowShape } from './useLayout';
import { useReducedMotion } from './useReducedMotion';

/** The reader's one movement when a panel opens or closes (board ReaderLayout, rule 3): the list, the note and the panel move together. */
export const READER_MOVE = 250;

/**
 * Whether the reader's frame cuts to its new place in this render and does not move there: the window itself was
 * resized or turned (the frame must not trail the window, and a panel that becomes the sheet there is gone at once),
 * or the doctor has asked her device for less motion.
 */
export function useReaderCut(): boolean {
  const still = useReducedMotion();
  const shape = useWindowShape();
  const drawn = useRef(shape);
  useLayoutEffect(() => {
    drawn.current = shape;
  }, [shape]);
  return still || drawn.current !== shape;
}

/**
 * A length of the reader's frame (a side slot's width, where the top bar's title starts) that moves to its new value
 * with the frame when a panel opens or closes, or the doctor shows the list or puts it away: every length inside one
 * `ReaderScreen` starts on the same frame and takes {@link READER_MOVE}. Any other change is a cut
 * ({@link useReaderCut}), made before the frame is painted.
 */
export function useReaderMoved(to: number): Animated.Value {
  // What the doctor opens, closes, shows or puts away inside the frame: a panel, and the list.
  const panel = `${useContext(ReaderPanelOpen)}|${useContext(ReaderListHidden)}`;
  const cut = useReaderCut();
  const value = useRef(new Animated.Value(to)).current;
  const last = useRef({ to, panel });
  const move = useRef<Animated.CompositeAnimation | null>(null);
  useLayoutEffect(() => {
    const was = last.current;
    last.current = { to, panel };
    if (!cut && was.panel !== panel && was.to !== to) {
      move.current?.stop();
      const next = Animated.timing(value, { toValue: to, duration: READER_MOVE, easing: Easing.out(Easing.cubic), useNativeDriver: false });
      move.current = next;
      next.start(() => {
        if (move.current === next) move.current = null;
      });
      return;
    }
    // On its way here, and nothing has overtaken it: it arrives.
    if (move.current && was.to === to && !cut) return;
    move.current?.stop();
    move.current = null;
    value.setValue(to);
  }, [to, panel, cut, value]);
  useEffect(() => () => move.current?.stop(), []);
  return value;
}
