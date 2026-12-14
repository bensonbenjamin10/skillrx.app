import { createContext, useContext } from 'react';
import type { Animated } from 'react-native';

/**
 * The background of the words in the block a link opened the note at (`LitBlock`), fading out after a moment; null in
 * every other block. Rich text paints its words with it, like a highlight, and leaves a box's own colour alone.
 */
export const LitTextContext = createContext<Animated.AnimatedInterpolation<string> | null>(null);

export const useLitText = () => useContext(LitTextContext);

/** A theme colour (#RRGGBB) at an opacity, for a fade between it and nothing. */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
