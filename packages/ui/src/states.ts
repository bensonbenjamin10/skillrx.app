import { color } from '@skillrx/tokens';

/**
 * The shared states every screen ships with (board "States"): pure parts of the `Skeleton` and `StatePanel` primitives,
 * kept apart from the components so they can be tested without a renderer.
 */

/** One loading shape: a height, a width (default the whole row) and a corner radius (default 7). */
export interface Bone {
  h: number;
  w?: `${number}%`;
  r?: number;
}

/** Shapes of the real blocks, never a spinner. Screens pick the preset that looks like what is coming. */
export const BONES = {
  /** A note: title, three lines, a figure, two lines (board "States", Loading · note). */
  note: [{ h: 26, w: '70%' }, { h: 14 }, { h: 14 }, { h: 14, w: '60%' }, { h: 80, r: 12 }, { h: 14 }, { h: 14, w: '80%' }],
  /** A form step: heading, a line, two choice cards, a short line. */
  form: [{ h: 22, w: '70%', r: 8 }, { h: 14 }, { h: 64, r: 12 }, { h: 64, r: 12 }, { h: 14, w: '60%' }],
  /** Today: the greeting, the countdown, the session card and the week. */
  today: [{ h: 14, w: '50%' }, { h: 36, w: '40%', r: 8 }, { h: 260, r: 20 }, { h: 90, r: 16 }],
  /** The actions under a screen while it decides which to show (Welcome's footer). */
  actions: [{ h: 52, r: 14 }, { h: 44, w: '60%', r: 14 }],
} as const satisfies Record<string, readonly Bone[]>;

export const boneStyle = (b: Bone, tint: string) => ({ height: b.h, width: b.w ?? ('100%' as const), borderRadius: b.r ?? 7, backgroundColor: tint });

/** The colours a state card draws with: the app's by default, or the reader theme the doctor picked. */
export interface StatePalette {
  surface: string;
  border: string;
  title: string;
  body: string;
  accent: string;
  onAccent: string;
  chip: string;
  quiet: string;
}

export const APP_PALETTE: StatePalette = {
  surface: color.surface,
  border: color.border,
  title: color.ink,
  body: color.muted,
  accent: color.teal,
  onAccent: color.onAccent,
  chip: color.stateChip,
  quiet: color.textSecondary,
};

export const paletteWith = (p?: Partial<StatePalette>): StatePalette => ({ ...APP_PALETTE, ...p });

/**
 * How a state is announced. `alert`: something failed and the doctor must act (role alert, read at once). `status`: a
 * quiet change they may keep working through (offline, a payment checking), read when the reader is idle.
 */
export type Announce = 'alert' | 'status';

export function announceProps(a: Announce): { accessibilityRole: 'alert' | 'summary'; accessibilityLiveRegion: 'assertive' | 'polite' } {
  return a === 'alert'
    ? { accessibilityRole: 'alert', accessibilityLiveRegion: 'assertive' }
    : { accessibilityRole: 'summary', accessibilityLiveRegion: 'polite' };
}
