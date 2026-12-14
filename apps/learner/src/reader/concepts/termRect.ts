import { Platform, type GestureResponderEvent } from 'react-native';

/** Where the term a doctor tapped sits on the screen, in window points: the wide card hangs from it. */
export interface TermRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The apps cannot measure a run inside a text: the line is taken as this tall around the touch. */
const LINE = 28;

type Box = { left: number; top: number; width: number; height: number };
interface WebTarget {
  getClientRects?: () => ArrayLike<Box>;
  getBoundingClientRect?: () => Box;
}

/**
 * The term's rect from the press. On the web the run is an element: of its line boxes (a term can wrap) the one the
 * pointer is in, or the first when the keys opened it. In the apps a nested run has no frame of its own, so the touch
 * stands for it: a sliver at the finger, one line tall.
 */
export function termRect(e: GestureResponderEvent | { currentTarget?: unknown; nativeEvent?: unknown }): TermRect | null {
  const native = (e.nativeEvent ?? {}) as { pageX?: number; pageY?: number; clientX?: number; clientY?: number };
  if (Platform.OS === 'web') {
    const el = e.currentTarget as WebTarget | undefined;
    const boxes = el?.getClientRects ? Array.from(el.getClientRects()) : [];
    const px = native.clientX;
    const py = native.clientY;
    const hit = px !== undefined && py !== undefined ? boxes.find((b) => px >= b.left && px <= b.left + b.width && py >= b.top && py <= b.top + b.height) : undefined;
    const b = hit ?? boxes[0] ?? el?.getBoundingClientRect?.();
    return b ? { x: b.left, y: b.top, width: b.width, height: b.height } : null;
  }
  if (native.pageX === undefined || native.pageY === undefined) return null;
  return { x: native.pageX - 1, y: native.pageY - LINE / 2, width: 2, height: LINE };
}
