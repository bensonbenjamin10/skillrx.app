import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { readerMoveRests, readerMoveStep } from './readerLayout';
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
 *
 * Only while it moves is it the animated value; at rest it is the plain number, drawn by React's own commit (R1-176,
 * Benson's Tab S9: the section list's words and the right of My marks cut off). The likely cause, suspected and not
 * shown: a layout length driven by JS-side `Animated` reaches the native view through `setNativeProps` each frame, and
 * RN 0.88 commits the resting value through React only by a debounced update after the last frame; a desync there could
 * leave the frame on Android's new architecture laid out at an older width. At rest no `Animated` path remains, so that
 * whole class is gone; `SideSlot` logs each slot's measured width once it settles (`READER_SLOT_WIDTH`) to prove or
 * disprove it on the tablet.
 */
export function useReaderMoved(to: number): Animated.Value | number {
  // What the doctor opens, closes, shows or puts away inside the frame: a panel, and the list.
  const panel = `${useContext(ReaderPanelOpen)}|${useContext(ReaderListHidden)}`;
  const cut = useReaderCut();
  const value = useRef(new Animated.Value(to)).current;
  const last = useRef({ to, panel });
  const move = useRef<Animated.CompositeAnimation | null>(null);
  const [moving, setMoving] = useState(false);
  // Decided in the render too: the render in which a movement starts already draws the value, still where it was.
  const step = readerMoveStep(last.current, { to, panel }, cut, !!move.current);
  useLayoutEffect(() => {
    const was = last.current;
    last.current = { to, panel };
    const now = readerMoveStep(was, { to, panel }, cut, !!move.current);
    if (now === 'move') {
      move.current?.stop();
      const next = Animated.timing(value, { toValue: to, duration: READER_MOVE, easing: Easing.out(Easing.cubic), useNativeDriver: false });
      move.current = next;
      setMoving(true);
      next.start(() => {
        if (move.current !== next) return;
        move.current = null;
        setMoving(false);
      });
      return;
    }
    // On its way here, and nothing has overtaken it: it arrives.
    if (now === 'arrive') return;
    move.current?.stop();
    move.current = null;
    value.setValue(to);
    setMoving(false);
  }, [to, panel, cut, value]);
  useEffect(() => () => move.current?.stop(), []);
  return readerMoveRests(step, moving) ? to : value;
}
