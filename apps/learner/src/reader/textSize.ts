import { useFontScale } from '@skillrx/ui';
import { createContext, useCallback, useContext } from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { MIDDLE_STOP } from './textStops';

export interface TextSize {
  stop: number;
  /** What the stop multiplies the note's sizes by. */
  grow: number;
  setStop: (stop: number) => void;
}

/** Provided once by the topic reader; outside it (Search, Saved) the note's words keep their own sizes. */
export const TextSizeContext = createContext<TextSize>({ stop: MIDDLE_STOP, grow: 1, setStop: () => {} });
export const useTextSize = (): TextSize => useContext(TextSizeContext);

/** A text style at the doctor's text size: its size and line height grown together. */
export function grown(style: StyleProp<TextStyle>, by: number): StyleProp<TextStyle> {
  if (by === 1) return style;
  const s = StyleSheet.flatten(style) ?? {};
  return { ...s, ...(s.fontSize ? { fontSize: s.fontSize * by } : null), ...(s.lineHeight ? { lineHeight: s.lineHeight * by } : null) };
}

/** Grows a style for the note's words here. `Rich` grows its own: only a plain `Text` of the note needs it. */
export function useGrown(): (style: StyleProp<TextStyle>) => StyleProp<TextStyle> {
  const { grow } = useTextSize();
  return useCallback((style) => grown(style, grow), [grow]);
}

/** How large the note's words are drawn next to their base sizes: the device's text size times hers. */
export function useNoteScale(): number {
  return useFontScale() * useTextSize().grow;
}
