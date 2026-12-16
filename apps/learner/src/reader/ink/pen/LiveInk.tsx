import type { PenLive } from './live';
import type { PenMode } from './mode';

/** The web draws nothing live (no writer); the apps paint the pen's line with `LiveInk.native.tsx`. */
export function LiveInk(_props: { live: PenLive; mode: PenMode }) {
  return null;
}
