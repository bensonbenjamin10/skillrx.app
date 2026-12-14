import { useContext, useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { ReaderPanelOpen } from './useLayout';
import { useReducedMotion } from './useReducedMotion';

/** The reader's one movement when a panel opens or closes (board ReaderLayout, rule 3): the list, the note and the panel move together. */
export const READER_MOVE = 250;

/**
 * A length of the reader's frame (a side slot's width, where the top bar's title starts) that moves to its new value
 * with the frame when a panel opens or closes: every length inside one `ReaderScreen` starts on the same frame and
 * takes {@link READER_MOVE}. Any other change (the window resized or turned) is a cut, as is every change with reduced
 * motion: the frame must not trail the window.
 */
export function useReaderMoved(to: number): Animated.Value {
  const panel = useContext(ReaderPanelOpen);
  const still = useReducedMotion();
  const value = useRef(new Animated.Value(to)).current;
  const last = useRef({ to, panel });
  useEffect(() => {
    const was = last.current;
    last.current = { to, panel };
    if (was.to === to) return;
    if (still || was.panel === panel) return void value.setValue(to);
    const move = Animated.timing(value, { toValue: to, duration: READER_MOVE, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    move.start();
    return () => move.stop();
  }, [to, panel, still, value]);
  return value;
}
